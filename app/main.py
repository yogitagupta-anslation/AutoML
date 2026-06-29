from __future__ import annotations

import json
import shutil
import uuid
import zipfile
from datetime import datetime, timezone
from io import BytesIO
from pathlib import Path
from time import perf_counter
from typing import Any

import pandas as pd
from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import HTMLResponse, JSONResponse, PlainTextResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from starlette.requests import Request

from .automl import (
    fix_dataset,
    list_models,
    load_model_card,
    load_model_summary,
    predict,
    profile_dataset,
    read_dataset,
    rotate_model_api_key,
    train_model,
    update_model_approval,
    update_model_lifecycle,
    update_model_traffic_policy,
)
from .jobs import JobStore


BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = DATA_DIR / "uploads"
MODEL_DIR = DATA_DIR / "models"
JOB_DIR = DATA_DIR / "jobs"
AUDIT_LOG = DATA_DIR / "audit.jsonl"
SAMPLE_DIR = BASE_DIR / "sample_data"
MAX_UPLOAD_BYTES = 25 * 1024 * 1024

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
MODEL_DIR.mkdir(parents=True, exist_ok=True)
JOB_DIR.mkdir(parents=True, exist_ok=True)
JOB_STORE = JobStore(JOB_DIR)

app = FastAPI(
    title="AutoML Service",
    description="Upload tabular data, train a model, inspect model artifacts, and serve predictions through local APIs.",
    version="0.2.0",
)
app.mount("/static", StaticFiles(directory=BASE_DIR / "app" / "static"), name="static")
templates = Jinja2Templates(directory=BASE_DIR / "app" / "templates")


class PredictionRequest(BaseModel):
    records: list[dict[str, Any]]


class LifecycleRequest(BaseModel):
    stage: str | None = None
    notes: str | None = None
    tags: list[str] | None = None


class ApprovalRequest(BaseModel):
    action: str
    reviewer: str | None = None
    notes: str | None = None
    checklist: dict[str, bool] | None = None


class TrafficPolicyRequest(BaseModel):
    rate_limit_per_minute: int | None = None


class DatasetFixRequest(BaseModel):
    target_column: str | None = None
    drop_duplicates: bool = True
    fill_missing: bool = True
    convert_dates: bool = True
    remove_id_columns: bool = False
    normalize_text: bool = True


class RetrainRequest(BaseModel):
    dataset_id: str | None = None
    reason: str | None = None


class PredictionTestCaseRequest(BaseModel):
    name: str
    kind: str = "normal"
    records: list[dict[str, Any]]
    expected_outcome: str = "success"
    expected_prediction: Any | None = None
    notes: str | None = None


class PredictionTestRunRequest(BaseModel):
    case_ids: list[str] | None = None


class JourneyStateRequest(BaseModel):
    dataset_id: str | None = None
    model_id: str | None = None
    visited_screens: list[str] | None = None
    last_screen: str | None = None
    endpoint_tested: bool | None = None
    test_suite_run: bool | None = None


@app.get("/", response_class=HTMLResponse)
def index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "service": "automl-service",
        "version": app.version,
        "datasets": len(list(UPLOAD_DIR.glob("*.csv"))),
        "models": len(list_models(MODEL_DIR)),
        "jobs": len(JOB_STORE.list()),
        "projects": len(_list_projects()),
    }


@app.post("/api/datasets")
def upload_dataset(file: UploadFile = File(...), project: str = Form("Default workspace")):
    suffix = Path(file.filename or "").suffix.lower()
    if suffix != ".csv":
        if suffix in {".xls", ".xlsx"}:
            raise HTTPException(
                status_code=400,
                detail="Excel files are not supported yet. Export the correct sheet as CSV first; merged cells and formulas can break AutoML parsing.",
            )
        raise HTTPException(
            status_code=400,
            detail="Unsupported file extension or data modality. Upload a tabular .csv file; JSON, image, audio, text, and Excel files are not accepted in this workflow.",
        )

    dataset_id = str(uuid.uuid4())
    safe_name = f"{dataset_id}{suffix}"
    destination = UPLOAD_DIR / safe_name
    try:
        with destination.open("wb") as output:
            shutil.copyfileobj(file.file, output)
    except OSError as exc:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Upload could not be saved. Check file permissions and retry.") from exc

    size = destination.stat().st_size if destination.exists() else 0
    if size == 0:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Empty file upload. Choose a CSV with a header row and data rows.")
    if size > MAX_UPLOAD_BYTES:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=413, detail=f"File size limit exceeded. Upload files up to {MAX_UPLOAD_BYTES // (1024 * 1024)} MB.")

    try:
        profile = profile_dataset(destination, dataset_id)
    except Exception as exc:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    _save_dataset_metadata(dataset_id, file.filename or safe_name, project, profile)
    _audit("dataset_uploaded", {"dataset_id": dataset_id, "filename": file.filename, "project": project})
    return profile


@app.get("/api/datasets")
def list_datasets():
    return {"datasets": _list_dataset_metadata()}


@app.get("/api/dataset-lineage")
def get_dataset_lineage():
    return {"lineage": _dataset_lineage()}


@app.post("/api/examples/{example_name}")
def load_example_dataset(example_name: str, project: str = Form("Default workspace")):
    examples = {
        "churn": SAMPLE_DIR / "customer_churn.csv",
        "prices": SAMPLE_DIR / "house_prices.csv",
    }
    source = examples.get(example_name)
    if source is None or not source.exists():
        raise HTTPException(status_code=404, detail="Example dataset was not found.")

    dataset_id = str(uuid.uuid4())
    destination = UPLOAD_DIR / f"{dataset_id}.csv"
    shutil.copyfile(source, destination)
    try:
        profile = profile_dataset(destination, dataset_id)
    except Exception as exc:
        destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    _save_dataset_metadata(dataset_id, source.name, project, profile)
    _audit("example_loaded", {"dataset_id": dataset_id, "example": example_name, "project": project})
    return profile


@app.get("/api/datasets/{dataset_id}")
def get_dataset_profile(dataset_id: str):
    path = _dataset_path(dataset_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Dataset was not found.")
    try:
        return profile_dataset(path, dataset_id)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/datasets/{dataset_id}/fixes")
def apply_dataset_fixes(dataset_id: str, request: DatasetFixRequest):
    source_path = _dataset_path(dataset_id)
    if not source_path.exists():
        raise HTTPException(status_code=404, detail="Dataset was not found.")

    try:
        before_profile = profile_dataset(source_path, dataset_id)
        frame = read_dataset(source_path)
        cleaned, fix_report = fix_dataset(
            frame,
            target_column=request.target_column,
            drop_duplicates=request.drop_duplicates,
            fill_missing=request.fill_missing,
            convert_dates=request.convert_dates,
            remove_id_columns=request.remove_id_columns,
            normalize_text=request.normalize_text,
        )
        cleaned_dataset_id = str(uuid.uuid4())
        destination = UPLOAD_DIR / f"{cleaned_dataset_id}.csv"
        cleaned.to_csv(destination, index=False)
        after_profile = profile_dataset(destination, cleaned_dataset_id)
    except Exception as exc:
        if "destination" in locals():
            destination.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    source_metadata = _read_dataset_metadata(dataset_id)
    source_filename = source_metadata.get("filename") or source_path.name
    project = source_metadata.get("project") or "Default workspace"
    _save_dataset_metadata(
        cleaned_dataset_id,
        f"{Path(source_filename).stem}_cleaned.csv",
        project,
        after_profile,
        {
            "parent_dataset_id": dataset_id,
            "fix_report": fix_report,
            "quality_before": _dataset_quality_score(before_profile),
            "quality_after": _dataset_quality_score(after_profile),
        },
    )
    _audit(
        "dataset_fixed",
        {
            "source_dataset_id": dataset_id,
            "dataset_id": cleaned_dataset_id,
            "actions": fix_report.get("actions", []),
        },
    )
    return {
        "source_dataset_id": dataset_id,
        "dataset_id": cleaned_dataset_id,
        "dataset": after_profile,
        "fixes": fix_report,
        "quality": {
            "before": _dataset_quality_score(before_profile),
            "after": _dataset_quality_score(after_profile),
        },
    }


@app.post("/api/train")
def train(
    dataset_id: str = Form(...),
    target_column: str = Form(...),
    task_type: str = Form("auto"),
    optimization_goal: str = Form("balanced"),
    ignored_columns: str = Form("[]"),
    max_models: int | None = Form(None),
    model_families: str = Form('["linear","ensemble","boosting","neighbors"]'),
):
    path = _dataset_path(dataset_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Dataset was not found.")
    try:
        result = train_model(
            dataset_path=path,
            model_dir=MODEL_DIR,
            target_column=target_column,
            task_type=task_type,
            optimization_goal=optimization_goal,
            dataset_id=dataset_id,
            ignored_columns_override=_parse_json_list(ignored_columns),
            max_models=max_models,
            model_families=_parse_json_list(model_families),
        )
        _update_journey_state(dataset_id=dataset_id, model_id=result.model_id, visited_screens=["train", "evaluate"])
        return result
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/training-jobs")
def create_training_job(
    dataset_id: str = Form(...),
    target_column: str = Form(...),
    task_type: str = Form("auto"),
    optimization_goal: str = Form("balanced"),
    ignored_columns: str = Form("[]"),
    max_models: int | None = Form(None),
    model_families: str = Form('["linear","ensemble","boosting","neighbors"]'),
):
    path = _dataset_path(dataset_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="Dataset was not found.")
    if not target_column:
        raise HTTPException(status_code=400, detail="Target column is required.")

    job = JOB_STORE.create(
        {
            "dataset_id": dataset_id,
            "target_column": target_column,
            "task_type": task_type,
            "optimization_goal": optimization_goal,
            "ignored_columns": _parse_json_list(ignored_columns),
            "max_models": max_models,
            "model_families": _parse_json_list(model_families),
        }
    )
    JOB_STORE.run_async(job["job_id"], _run_training_job)
    _audit("training_job_created", {"job_id": job["job_id"], "dataset_id": dataset_id, "target_column": target_column})
    return job


@app.get("/api/training-jobs")
def get_training_jobs():
    return {"jobs": JOB_STORE.list()}


@app.get("/api/experiments")
def get_experiments():
    return {"experiments": _list_experiments()}


@app.get("/api/audit-logs")
def get_audit_logs():
    return {"events": _read_audit_events()[-100:][::-1]}


@app.get("/api/journey-state")
def get_journey_state(dataset_id: str | None = None, model_id: str | None = None):
    return _journey_state(dataset_id, model_id)


@app.patch("/api/journey-state")
def update_journey_state(request: JourneyStateRequest):
    if not request.dataset_id and not request.model_id:
        raise HTTPException(status_code=400, detail="Provide a dataset_id or model_id.")
    try:
        state = _update_journey_state(
            dataset_id=request.dataset_id,
            model_id=request.model_id,
            visited_screens=request.visited_screens or [],
            last_screen=request.last_screen,
            endpoint_tested=request.endpoint_tested,
            test_suite_run=request.test_suite_run,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    _audit(
        "journey_state_updated",
        {
            "dataset_id": request.dataset_id,
            "model_id": request.model_id,
            "visited_screens": request.visited_screens or [],
            "endpoint_tested": request.endpoint_tested,
            "test_suite_run": request.test_suite_run,
        },
    )
    return state


@app.get("/api/training-jobs/{job_id}")
def get_training_job(job_id: str):
    try:
        return JOB_STORE.get(job_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/models/{model_id}/retrain")
def retrain_model(model_id: str, request: RetrainRequest):
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    metadata = summary["metadata"]
    report = summary.get("report", {})
    training_config = report.get("training_config", {})
    report_summary = report.get("summary", {})
    lineage = metadata.get("lineage", {})
    dataset_id = request.dataset_id or metadata.get("dataset_id") or lineage.get("dataset_id")
    if not dataset_id:
        raise HTTPException(status_code=400, detail="Original dataset id is not available for retraining.")

    dataset_path = _dataset_path(dataset_id)
    if not dataset_path.exists():
        raise HTTPException(status_code=404, detail="Dataset was not found.")

    target_column = metadata.get("target_column") or report_summary.get("target_column")
    if not target_column:
        raise HTTPException(status_code=400, detail="Target column is not available for retraining.")

    job = JOB_STORE.create(
        {
            "dataset_id": dataset_id,
            "target_column": target_column,
            "task_type": metadata.get("task_type") or report_summary.get("task_type") or "auto",
            "optimization_goal": training_config.get("optimization_goal") or lineage.get("optimization_goal") or "balanced",
            "ignored_columns": report_summary.get("ignored_columns", []),
            "max_models": training_config.get("max_models"),
            "model_families": training_config.get("model_families", ["linear", "ensemble", "boosting", "neighbors"]),
            "parent_model_id": model_id,
            "retrain_reason": request.reason or "manual_retrain",
        }
    )
    JOB_STORE.run_async(job["job_id"], _run_training_job)
    _audit(
        "retrain_job_created",
        {
            "job_id": job["job_id"],
            "parent_model_id": model_id,
            "dataset_id": dataset_id,
            "reason": request.reason or "manual_retrain",
        },
    )
    return job


@app.get("/api/models")
def get_models():
    return {"models": _models_with_dataset_context()}


@app.get("/api/projects")
def get_projects():
    return {"projects": _list_projects()}


@app.get("/api/models/compare")
def compare_models(ids: str):
    model_ids = [item.strip() for item in ids.split(",") if item.strip()]
    datasets_by_id = {row.get("dataset_id"): row for row in _list_dataset_metadata() if row.get("dataset_id")}
    rows = []
    for model_id in model_ids[:8]:
        try:
            summary = load_model_summary(MODEL_DIR, model_id)
        except FileNotFoundError:
            continue
        metadata = summary["metadata"]
        report = summary.get("report", {})
        dataset = datasets_by_id.get(metadata.get("dataset_id"), {})
        rows.append(
            {
                "model_id": model_id,
                "version": metadata.get("model_version"),
                "stage": metadata.get("stage", "staging"),
                "approval_status": metadata.get("approval", {}).get("status", "not_requested"),
                "best_model": metadata.get("best_model"),
                "task_type": metadata.get("task_type"),
                "target_column": metadata.get("target_column"),
                "metric_name": metadata.get("metric_name"),
                "metric_value": metadata.get("metric_value"),
                "dataset_id": metadata.get("dataset_id"),
                "dataset_filename": dataset.get("filename") or metadata.get("dataset_filename"),
                "dataset_version": "cleaned" if dataset.get("parent_dataset_id") else "original",
                "dataset_quality": (
                    dataset.get("quality_after") or dataset.get("quality_before") or _metadata_quality_score(dataset)
                    if dataset
                    else None
                ),
                "project": dataset.get("project") or "Default workspace",
                "row_count": report.get("summary", {}).get("row_count"),
                "feature_count": report.get("summary", {}).get("feature_count"),
                "endpoint": metadata.get("endpoint"),
                "created_at": metadata.get("created_at"),
            }
        )
    return {"models": rows}


@app.get("/api/models/{model_id}")
def get_model(model_id: str):
    try:
        return load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/models/{model_id}/predict")
def get_prediction_endpoint_info(model_id: str):
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc

    metadata = summary["metadata"]
    return {
        "message": "This is a prediction endpoint. Send a POST request with input records to get predictions.",
        "method": "POST",
        "endpoint": metadata["endpoint"],
        "batch_endpoint": metadata.get("batch_endpoint"),
        "report_endpoint": metadata.get("report_endpoint"),
        "required_feature_columns": metadata["used_feature_columns"],
        "input_schema": metadata.get("input_schema", []),
        "example_body": {"records": [metadata.get("example_record", {})]},
        "api_key_header": "X-API-Key",
        "curl_example": _curl_example(metadata),
        "python_example": _python_example(metadata),
        "javascript_example": _javascript_example(metadata),
    }


@app.post("/api/models/{model_id}/predict")
def predict_records(model_id: str, request: PredictionRequest, x_api_key: str | None = Header(default=None)):
    start = perf_counter()
    try:
        _require_api_key(model_id, x_api_key)
        result = predict(MODEL_DIR, model_id, request.records)
        _record_prediction_event(
            model_id,
            True,
            perf_counter() - start,
            None,
            len(request.records),
            records=request.records,
            predictions=result.get("predictions"),
        )
        _update_journey_state(model_id=model_id, endpoint_tested=True, visited_screens=["deploy"])
        _audit("prediction_served", {"model_id": model_id, "rows": len(request.records), "mode": "realtime"})
        return result
    except FileNotFoundError as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), len(request.records))
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), len(request.records))
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except Exception as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), len(request.records))
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/api/models/{model_id}/batch-predict")
def batch_predict(model_id: str, file: UploadFile = File(...), x_api_key: str | None = Header(default=None)):
    start = perf_counter()
    suffix = Path(file.filename or "").suffix.lower()
    if suffix != ".csv":
        raise HTTPException(status_code=400, detail="Please upload a CSV file.")
    try:
        _require_api_key(model_id, x_api_key)
        frame = pd.read_csv(file.file)
        records = frame.to_dict(orient="records")
        result = predict(MODEL_DIR, model_id, records)
        output = frame.copy()
        output["prediction"] = result["predictions"]
        csv_text = output.to_csv(index=False)
        _record_prediction_event(
            model_id,
            True,
            perf_counter() - start,
            None,
            len(frame),
            batch=True,
            records=records,
            predictions=result.get("predictions"),
        )
        _update_journey_state(model_id=model_id, endpoint_tested=True, visited_screens=["deploy"])
        _audit("prediction_served", {"model_id": model_id, "rows": len(frame), "mode": "batch"})
        return StreamingResponse(
            iter([csv_text]),
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename={model_id}-predictions.csv"},
        )
    except FileNotFoundError as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), 0, batch=True)
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except PermissionError as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), 0, batch=True)
        raise HTTPException(status_code=401, detail=str(exc)) from exc
    except Exception as exc:
        _record_prediction_event(model_id, False, perf_counter() - start, str(exc), 0, batch=True)
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.get("/api/models/{model_id}/report")
def get_model_report(model_id: str):
    try:
        return load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/models/{model_id}/model-card", response_class=PlainTextResponse)
def get_model_card(model_id: str):
    try:
        return load_model_card(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.get("/api/models/{model_id}/deployment-export")
def get_deployment_export(model_id: str):
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
        archive = _deployment_export_archive(model_id, summary)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    filename = f"flowml-{model_id[:8]}-deployment.zip"
    _audit("deployment_export_downloaded", {"model_id": model_id})
    return StreamingResponse(
        iter([archive.getvalue()]),
        media_type="application/zip",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@app.get("/api/models/{model_id}/monitoring")
def get_model_monitoring(model_id: str):
    try:
        load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return _monitoring_summary(model_id)


@app.get("/api/models/{model_id}/request-logs")
def get_model_request_logs(model_id: str):
    try:
        load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"events": _read_prediction_events(model_id)[-100:][::-1]}


@app.get("/api/models/{model_id}/test-cases")
def get_prediction_test_cases(model_id: str):
    try:
        load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return _read_prediction_test_cases(model_id)


@app.post("/api/models/{model_id}/test-cases")
def save_prediction_test_case(model_id: str, request: PredictionTestCaseRequest):
    try:
        load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    if not request.records:
        raise HTTPException(status_code=400, detail="A test case needs at least one record.")
    payload = _read_prediction_test_cases(model_id)
    case = {
        "case_id": str(uuid.uuid4()),
        "name": (request.name or "Prediction test").strip()[:80],
        "kind": (request.kind or "normal").strip()[:40],
        "records": request.records,
        "expected_outcome": request.expected_outcome if request.expected_outcome in {"success", "error"} else "success",
        "expected_prediction": request.expected_prediction,
        "notes": (request.notes or "").strip()[:400],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "last_run": None,
    }
    payload["cases"].append(case)
    _write_prediction_test_cases(model_id, payload)
    _audit("prediction_test_case_saved", {"model_id": model_id, "case_id": case["case_id"], "kind": case["kind"]})
    return case


@app.post("/api/models/{model_id}/test-cases/run")
def run_prediction_test_cases(model_id: str, request: PredictionTestRunRequest | None = None):
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    payload = _read_prediction_test_cases(model_id)
    selected_ids = set((request.case_ids if request else None) or [])
    cases = [case for case in payload["cases"] if not selected_ids or case["case_id"] in selected_ids]
    if not cases:
        raise HTTPException(status_code=400, detail="No saved test cases were found to run.")
    results = [_run_prediction_test_case(model_id, summary, case) for case in cases]
    result_by_id = {result["case_id"]: result for result in results}
    for case in payload["cases"]:
        if case["case_id"] in result_by_id:
            case["last_run"] = result_by_id[case["case_id"]]
    _write_prediction_test_cases(model_id, payload)
    passed = len([result for result in results if result["passed"]])
    _update_journey_state(model_id=model_id, test_suite_run=True, endpoint_tested=passed > 0, visited_screens=["deploy"])
    _audit("prediction_test_cases_run", {"model_id": model_id, "total": len(results), "passed": passed})
    return {"summary": {"total": len(results), "passed": passed, "failed": len(results) - passed}, "results": results}


@app.delete("/api/models/{model_id}/test-cases/{case_id}")
def delete_prediction_test_case(model_id: str, case_id: str):
    try:
        load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    payload = _read_prediction_test_cases(model_id)
    before = len(payload["cases"])
    payload["cases"] = [case for case in payload["cases"] if case.get("case_id") != case_id]
    if len(payload["cases"]) == before:
        raise HTTPException(status_code=404, detail="Test case was not found.")
    _write_prediction_test_cases(model_id, payload)
    _audit("prediction_test_case_deleted", {"model_id": model_id, "case_id": case_id})
    return {"deleted": case_id}


@app.post("/api/models/{model_id}/api-key/rotate")
def rotate_api_key(model_id: str):
    try:
        metadata = rotate_model_api_key(MODEL_DIR, model_id)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    _audit("api_key_rotated", {"model_id": model_id})
    return {
        "model_id": model_id,
        "api_key": metadata["api_key"],
        "api_key_rotated_at": metadata.get("api_key_rotated_at"),
    }


@app.patch("/api/models/{model_id}/lifecycle")
def update_lifecycle(model_id: str, request: LifecycleRequest):
    try:
        metadata = update_model_lifecycle(MODEL_DIR, model_id, request.stage, request.notes, request.tags)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    _audit("model_lifecycle_updated", {"model_id": model_id, "stage": metadata.get("stage")})
    return metadata


@app.patch("/api/models/{model_id}/approval")
def update_approval(model_id: str, request: ApprovalRequest):
    try:
        metadata = update_model_approval(
            MODEL_DIR,
            model_id,
            request.action,
            request.reviewer,
            request.notes,
            request.checklist,
        )
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    _audit(
        "model_approval_updated",
        {"model_id": model_id, "status": metadata.get("approval", {}).get("status")},
    )
    return metadata


@app.patch("/api/models/{model_id}/traffic-policy")
def update_traffic_policy(model_id: str, request: TrafficPolicyRequest):
    try:
        metadata = update_model_traffic_policy(MODEL_DIR, model_id, request.rate_limit_per_minute)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    _audit("traffic_policy_updated", {"model_id": model_id, "policy": metadata.get("traffic_policy", {})})
    return metadata.get("traffic_policy", {})


@app.exception_handler(ValueError)
def value_error_handler(_: Request, exc: ValueError):
    return JSONResponse(status_code=400, content={"detail": str(exc)})


def _dataset_path(dataset_id: str) -> Path:
    return UPLOAD_DIR / f"{dataset_id}.csv"


def _run_training_job(job: dict[str, Any], progress) -> dict[str, Any]:
    request = job["request"]
    dataset_id = request["dataset_id"]
    dataset_path = _dataset_path(dataset_id)
    if not dataset_path.exists():
        raise FileNotFoundError("Dataset was not found.")

    progress("Profiling dataset", 20)
    profile_dataset(dataset_path, dataset_id)
    progress("Training candidates", 45)
    result = train_model(
        dataset_path=dataset_path,
        model_dir=MODEL_DIR,
        target_column=request["target_column"],
        task_type=request.get("task_type", "auto"),
        optimization_goal=request.get("optimization_goal", "balanced"),
        dataset_id=dataset_id,
        ignored_columns_override=request.get("ignored_columns", []),
        max_models=request.get("max_models"),
        model_families=request.get("model_families", []),
    )
    progress("Packaging endpoint", 85)
    _update_journey_state(dataset_id=dataset_id, model_id=result.model_id, visited_screens=["train", "evaluate"])
    return {
        "model_id": result.model_id,
        "api_key": result.api_key,
        "task_type": result.task_type,
        "target_column": result.target_column,
        "best_model": result.best_model,
        "metric_name": result.metric_name,
        "metric_value": result.metric_value,
        "endpoint": result.endpoint,
        "leaderboard": result.leaderboard,
        "report": result.report,
    }


def _deployment_export_archive(model_id: str, summary: dict[str, Any]) -> BytesIO:
    metadata = summary.get("metadata", {})
    report = summary.get("report", {})
    model_path = MODEL_DIR / model_id / "model.joblib"
    archive_buffer = BytesIO()

    with zipfile.ZipFile(archive_buffer, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("README.md", _deployment_readme(metadata))
        archive.writestr("Dockerfile", _deployment_dockerfile())
        archive.writestr("requirements.txt", _deployment_requirements())
        archive.writestr("serve.py", _deployment_serve_py())
        archive.writestr(".env.example", _deployment_env_example(metadata))
        archive.writestr("sample_request.json", json.dumps({"records": [metadata.get("example_record", {})]}, indent=2))
        archive.writestr("curl.txt", _deployment_curl(metadata))
        archive.writestr("python_client.py", _deployment_python_client(metadata))
        archive.writestr("postman_collection.json", json.dumps(_deployment_postman_collection(metadata), indent=2))
        archive.writestr("model/metadata.json", json.dumps(metadata, indent=2))
        archive.writestr("model/report.json", json.dumps(report, indent=2))
        archive.writestr("model/model_card.md", load_model_card(MODEL_DIR, model_id))
        if model_path.exists():
            archive.write(model_path, "model/model.joblib")

    archive_buffer.seek(0)
    return archive_buffer


def _deployment_readme(metadata: dict[str, Any]) -> str:
    approval = metadata.get("approval", {})
    lines = [
        f"# FlowML Deployment Package: {metadata.get('model_id')}",
        "",
        "This package contains the trained model artifact, metadata, a minimal FastAPI serving app, Docker setup, and sample requests.",
        "",
        "## Model",
        f"- Best model: {metadata.get('best_model')}",
        f"- Task: {metadata.get('task_type')}",
        f"- Target: {metadata.get('target_column')}",
        f"- Metric: {metadata.get('metric_name')} = {metadata.get('metric_value')}",
        f"- Stage: {metadata.get('stage', 'staging')}",
        f"- Approval: {approval.get('status', 'not_requested')}",
        "",
        "## Run Locally",
        "1. Create a virtual environment.",
        "2. Install dependencies with `pip install -r requirements.txt`.",
        "3. Start the service with `uvicorn serve:app --host 0.0.0.0 --port 8000`.",
        "4. Send a POST request to `http://127.0.0.1:8000/predict`.",
        "",
        "## Run With Docker",
        "1. Build with `docker build -t flowml-model .`.",
        "2. Run with `docker run --env-file .env.example -p 8000:8000 flowml-model`.",
        "",
        "## Included Files",
        "- `serve.py`: minimal prediction API",
        "- `model/model.joblib`: trained model artifact",
        "- `model/metadata.json`: feature schema, endpoint metadata, API key, approval state",
        "- `sample_request.json`: valid request body",
        "- `curl.txt`, `python_client.py`, `postman_collection.json`: API examples",
    ]
    return "\n".join(lines) + "\n"


def _deployment_dockerfile() -> str:
    return "\n".join(
        [
            "FROM python:3.11-slim",
            "WORKDIR /app",
            "COPY requirements.txt .",
            "RUN pip install --no-cache-dir -r requirements.txt",
            "COPY . .",
            "EXPOSE 8000",
            'CMD ["uvicorn", "serve:app", "--host", "0.0.0.0", "--port", "8000"]',
        ]
    ) + "\n"


def _deployment_requirements() -> str:
    return "\n".join(["fastapi", "uvicorn", "pandas", "scikit-learn", "joblib", "pydantic"]) + "\n"


def _deployment_env_example(metadata: dict[str, Any]) -> str:
    return "\n".join(
        [
            f"FLOWML_API_KEY={metadata.get('api_key', 'replace_me')}",
            "FLOWML_PORT=8000",
        ]
    ) + "\n"


def _deployment_serve_py() -> str:
    return '''from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import joblib
import pandas as pd
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parent
MODEL_DIR = BASE_DIR / "model"
metadata = json.loads((MODEL_DIR / "metadata.json").read_text(encoding="utf-8"))
model = joblib.load(MODEL_DIR / "model.joblib")
API_KEY = os.getenv("FLOWML_API_KEY", metadata.get("api_key", ""))

app = FastAPI(title="FlowML Model Endpoint", version="1.0.0")


class PredictionRequest(BaseModel):
    records: list[dict[str, Any]]


@app.get("/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "model_id": metadata.get("model_id"),
        "stage": metadata.get("stage", "staging"),
    }


@app.post("/predict")
def predict(request: PredictionRequest, x_api_key: str | None = Header(default=None)) -> dict[str, Any]:
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key.")
    if not request.records:
        raise HTTPException(status_code=400, detail="Provide at least one record.")

    frame = pd.DataFrame(request.records)
    required = metadata.get("used_feature_columns") or metadata.get("feature_columns") or []
    missing = [column for column in required if column not in frame.columns]
    if missing:
        raise HTTPException(status_code=400, detail=f"Missing required columns: {', '.join(missing)}")

    prediction_frame = frame[required] if required else frame
    predictions = model.predict(prediction_frame)
    return {
        "model_id": metadata.get("model_id"),
        "predictions": [_jsonable(value) for value in predictions],
    }


def _jsonable(value: Any) -> Any:
    if hasattr(value, "item"):
        return value.item()
    return value
'''


def _deployment_curl(metadata: dict[str, Any]) -> str:
    example = {"records": [metadata.get("example_record", {})]}
    api_key = metadata.get("api_key", "YOUR_API_KEY")
    return (
        "curl -X POST http://127.0.0.1:8000/predict "
        '-H "Content-Type: application/json" '
        f'-H "X-API-Key: {api_key}" '
        f"-d '{json.dumps(example)}'\n"
    )


def _deployment_python_client(metadata: dict[str, Any]) -> str:
    example = {"records": [metadata.get("example_record", {})]}
    api_key = metadata.get("api_key", "YOUR_API_KEY")
    return "\n".join(
        [
            "import requests",
            "",
            'url = "http://127.0.0.1:8000/predict"',
            f'headers = {{"Content-Type": "application/json", "X-API-Key": "{api_key}"}}',
            f"payload = {json.dumps(example, indent=2)}",
            "",
            "response = requests.post(url, json=payload, headers=headers, timeout=30)",
            "response.raise_for_status()",
            "print(response.json())",
        ]
    ) + "\n"


def _deployment_postman_collection(metadata: dict[str, Any]) -> dict[str, Any]:
    return {
        "info": {
            "name": f"FlowML {metadata.get('model_id')} Prediction API",
            "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        },
        "item": [
            {
                "name": "Predict",
                "request": {
                    "method": "POST",
                    "header": [
                        {"key": "Content-Type", "value": "application/json"},
                        {"key": "X-API-Key", "value": metadata.get("api_key", "YOUR_API_KEY")},
                    ],
                    "url": {
                        "raw": "http://127.0.0.1:8000/predict",
                        "protocol": "http",
                        "host": ["127", "0", "0", "1"],
                        "port": "8000",
                        "path": ["predict"],
                    },
                    "body": {
                        "mode": "raw",
                        "raw": json.dumps({"records": [metadata.get("example_record", {})]}, indent=2),
                    },
                },
            }
        ],
    }


def _curl_example(metadata: dict[str, Any]) -> str:
    endpoint = metadata.get("endpoint", "")
    example = {"records": [metadata.get("example_record", {})]}
    api_key = metadata.get("api_key", "YOUR_API_KEY")
    return f"curl -X POST http://127.0.0.1:8000{endpoint} -H \"Content-Type: application/json\" -H \"X-API-Key: {api_key}\" -d '{json.dumps(example)}'"


def _python_example(metadata: dict[str, Any]) -> str:
    endpoint = metadata.get("endpoint", "")
    example = {"records": [metadata.get("example_record", {})]}
    api_key = metadata.get("api_key", "YOUR_API_KEY")
    return "\n".join(
        [
            "import requests",
            f"url = 'http://127.0.0.1:8000{endpoint}'",
            f"headers = {{'X-API-Key': '{api_key}'}}",
            f"payload = {json.dumps(example, indent=2)}",
            "response = requests.post(url, json=payload, headers=headers)",
            "print(response.json())",
        ]
    )


def _javascript_example(metadata: dict[str, Any]) -> str:
    endpoint = metadata.get("endpoint", "")
    example = {"records": [metadata.get("example_record", {})]}
    api_key = metadata.get("api_key", "YOUR_API_KEY")
    return "\n".join(
        [
            f"const response = await fetch('http://127.0.0.1:8000{endpoint}', {{",
            "  method: 'POST',",
            "  headers: {",
            "    'Content-Type': 'application/json',",
            f"    'X-API-Key': '{api_key}',",
            "  },",
            f"  body: JSON.stringify({json.dumps(example)}),",
            "});",
            "console.log(await response.json());",
        ]
    )


def _parse_json_list(value: str) -> list[str]:
    try:
        parsed = json.loads(value)
    except Exception:
        return []
    if not isinstance(parsed, list):
        return []
    return [str(item) for item in parsed]


def _require_api_key(model_id: str, provided_key: str | None) -> None:
    summary = load_model_summary(MODEL_DIR, model_id)
    stage = summary["metadata"].get("stage", "staging")
    if stage in {"paused", "archived"}:
        raise PermissionError(f"Model is {stage} and cannot serve predictions.")
    expected_key = summary["metadata"].get("api_key")
    if not expected_key:
        return
    if provided_key != expected_key:
        raise PermissionError("Invalid or missing API key.")
    policy = summary["metadata"].get("traffic_policy", {})
    limit = int(policy.get("rate_limit_per_minute") or 0)
    if limit > 0:
        recent = [
            event
            for event in _read_prediction_events(model_id)
            if (datetime.now(timezone.utc) - datetime.fromisoformat(event["timestamp"])).total_seconds() <= 60
        ]
        if len(recent) >= limit:
            raise PermissionError("Rate limit exceeded for this model.")


def _record_prediction_event(
    model_id: str,
    ok: bool,
    elapsed_seconds: float,
    error: str | None,
    rows: int,
    batch: bool = False,
    records: list[dict[str, Any]] | None = None,
    predictions: list[Any] | None = None,
    mode: str | None = None,
    test_case_id: str | None = None,
    test_case_name: str | None = None,
) -> None:
    model_path = MODEL_DIR / model_id
    if not model_path.exists():
        return
    event = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "ok": ok,
        "latency_ms": round(elapsed_seconds * 1000, 3),
        "error": error,
        "rows": rows,
        "mode": mode or ("batch" if batch else "realtime"),
    }
    if test_case_id:
        event["test_case_id"] = test_case_id
    if test_case_name:
        event["test_case_name"] = test_case_name
    if ok and records:
        sample = records[:5]
        frame = pd.DataFrame.from_records(sample)
        numeric = frame.select_dtypes(include="number")
        event["input_sample"] = sample
        event["numeric_means"] = {column: float(numeric[column].mean()) for column in numeric.columns}
    if ok and predictions is not None:
        sample_predictions = list(predictions)[:20]
        event["prediction_sample"] = sample_predictions
        counts: dict[str, int] = {}
        for prediction in predictions:
            key = str(prediction)
            counts[key] = counts.get(key, 0) + 1
        event["prediction_counts"] = counts
    with (model_path / "prediction_events.jsonl").open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(event) + "\n")


def _prediction_test_cases_path(model_id: str) -> Path:
    return MODEL_DIR / model_id / "prediction_test_cases.json"


def _read_prediction_test_cases(model_id: str) -> dict[str, Any]:
    path = _prediction_test_cases_path(model_id)
    if not path.exists():
        return {"model_id": model_id, "cases": []}
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        payload = {"model_id": model_id, "cases": []}
    payload.setdefault("model_id", model_id)
    payload.setdefault("cases", [])
    return payload


def _write_prediction_test_cases(model_id: str, payload: dict[str, Any]) -> None:
    path = _prediction_test_cases_path(model_id)
    path.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def _run_prediction_test_case(model_id: str, summary: dict[str, Any], case: dict[str, Any]) -> dict[str, Any]:
    start = perf_counter()
    expected_outcome = case.get("expected_outcome") or "success"
    expected_prediction = case.get("expected_prediction")
    records = case.get("records") or []
    try:
        api_key = summary.get("metadata", {}).get("api_key")
        _require_api_key(model_id, api_key)
        result = predict(MODEL_DIR, model_id, records)
        predictions = result.get("predictions", [])
        prediction_matches = expected_prediction is None or expected_prediction == ""
        if not prediction_matches:
            prediction_matches = any(str(prediction) == str(expected_prediction) for prediction in predictions)
        passed = expected_outcome == "success" and prediction_matches
        message = "Passed" if passed else "Prediction did not match expected output."
        _record_prediction_event(
            model_id,
            True,
            perf_counter() - start,
            None,
            len(records),
            records=records,
            predictions=predictions,
            mode="test",
            test_case_id=case.get("case_id"),
            test_case_name=case.get("name"),
        )
        return {
            "case_id": case.get("case_id"),
            "name": case.get("name"),
            "kind": case.get("kind"),
            "passed": passed,
            "expected_outcome": expected_outcome,
            "actual_outcome": "success",
            "message": message,
            "predictions": predictions[:5],
            "latency_ms": round((perf_counter() - start) * 1000, 3),
            "ran_at": datetime.now(timezone.utc).isoformat(),
        }
    except Exception as exc:
        passed = expected_outcome == "error"
        _record_prediction_event(
            model_id,
            False,
            perf_counter() - start,
            str(exc),
            len(records),
            records=records,
            mode="test",
            test_case_id=case.get("case_id"),
            test_case_name=case.get("name"),
        )
        return {
            "case_id": case.get("case_id"),
            "name": case.get("name"),
            "kind": case.get("kind"),
            "passed": passed,
            "expected_outcome": expected_outcome,
            "actual_outcome": "error",
            "message": str(exc),
            "predictions": [],
            "latency_ms": round((perf_counter() - start) * 1000, 3),
            "ran_at": datetime.now(timezone.utc).isoformat(),
        }


def _monitoring_summary(model_id: str) -> dict[str, Any]:
    events = _read_prediction_events(model_id)
    request_count = len(events)
    error_count = len([event for event in events if not event.get("ok")])
    total_rows = sum(int(event.get("rows") or 0) for event in events if event.get("ok"))
    latencies = [float(event.get("latency_ms") or 0) for event in events]
    avg_latency = round(sum(latencies) / len(latencies), 3) if latencies else 0
    sorted_latencies = sorted(latencies)
    p95_latency = sorted_latencies[min(len(sorted_latencies) - 1, int(len(sorted_latencies) * 0.95))] if sorted_latencies else 0
    error_rate = round((error_count / request_count) * 100, 2) if request_count else 0
    modes = {mode: len([event for event in events if event.get("mode") == mode]) for mode in {"realtime", "batch", "test"}}
    drift = _drift_summary(model_id, events)
    prediction_distribution = _prediction_distribution(events)
    test_events = [event for event in events if event.get("mode") == "test"]
    failed_events = [event for event in events if not event.get("ok")]
    summary = {
        "model_id": model_id,
        "request_count": request_count,
        "error_count": error_count,
        "error_rate_percent": error_rate,
        "success_count": request_count - error_count,
        "total_rows_predicted": total_rows,
        "avg_latency_ms": avg_latency,
        "p95_latency_ms": round(p95_latency, 3),
        "last_request_at": events[-1]["timestamp"] if events else None,
        "traffic_mix": modes,
        "latency_buckets": _latency_buckets(latencies),
        "prediction_distribution": prediction_distribution,
        "failed_request_count": len(failed_events),
        "failed_requests": failed_events[-8:][::-1],
        "test_run_count": len(test_events),
        "last_test_run_at": test_events[-1]["timestamp"] if test_events else None,
        "drift_signal": drift["signal"],
        "drift": drift,
        "recent_events": events[-20:][::-1],
    }
    summary["modelops"] = _modelops_readiness(model_id, summary)
    return summary


def _modelops_readiness(model_id: str, monitoring: dict[str, Any]) -> dict[str, Any]:
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError:
        return {
            "readiness_score": 0,
            "level": "blocked",
            "label": "Model not found",
            "recommended_action": "Open a trained model before checking production readiness.",
            "gates": [],
            "baseline": {},
        }

    metadata = summary.get("metadata", {})
    report = summary.get("report", {})
    approval = metadata.get("approval", {})
    stage = metadata.get("stage", "staging")
    request_count = int(monitoring.get("request_count") or 0)
    test_runs = int(monitoring.get("test_run_count") or 0)
    error_rate = float(monitoring.get("error_rate_percent") or 0)
    p95_latency = float(monitoring.get("p95_latency_ms") or 0)
    drift_signal = str(monitoring.get("drift_signal") or "needs traffic")
    feature_importance = report.get("explainability", {}).get("feature_importance", [])
    reference_numeric = report.get("data_quality", {}).get("reference_stats", {}).get("numeric", {})
    metric_name = metadata.get("metric_name") or "Metric"
    metric_value = metadata.get("metric_value")
    gates: list[dict[str, Any]] = []

    def add_gate(key: str, label: str, status: str, weight: int, evidence: str, action: str) -> None:
        gates.append(
            {
                "key": key,
                "label": label,
                "status": status,
                "weight": weight,
                "evidence": evidence,
                "action": action,
            }
        )

    add_gate(
        "registry",
        "Registry",
        "pass" if metadata.get("model_id") and metadata.get("model_version") and metadata.get("endpoint") else "block",
        12,
        f"Version {metadata.get('model_version') or '-'} is linked to {metadata.get('endpoint') or 'no endpoint'}.",
        "Train or open a registered model so version, endpoint, and artifacts are connected.",
    )

    add_gate(
        "evaluation",
        "Evaluation",
        "pass" if metric_value is not None else "block",
        16,
        f"{metric_name} = {metric_value if metric_value is not None else 'not available'}",
        "Train the model and review the winning metric before release.",
    )

    add_gate(
        "explainability",
        "Explainability",
        "pass" if feature_importance else "watch",
        12,
        f"{len(feature_importance)} feature driver{'s' if len(feature_importance) != 1 else ''} available.",
        "Review feature drivers so users know why predictions are made.",
    )

    if request_count and test_runs and error_rate < 10:
        endpoint_status = "pass"
        endpoint_evidence = f"{request_count} requests, {test_runs} test run(s), {error_rate}% errors."
        endpoint_action = "Keep the saved test suite green before promotion."
    elif request_count:
        endpoint_status = "watch"
        endpoint_evidence = f"{request_count} requests, {test_runs} test run(s), {error_rate}% errors."
        endpoint_action = "Save and run endpoint tests from Deploy, especially for edge cases."
    else:
        endpoint_status = "block"
        endpoint_evidence = "No endpoint traffic has been recorded."
        endpoint_action = "Run a prediction from Deploy to prove the endpoint works."
    add_gate("endpoint_test", "Endpoint test", endpoint_status, 14, endpoint_evidence, endpoint_action)

    if reference_numeric and request_count >= 3:
        baseline_status = "pass"
        baseline_evidence = f"{len(reference_numeric)} numeric baseline column(s), {request_count} requests observed."
        baseline_action = "Refresh monitoring after every larger batch or production release."
    elif reference_numeric:
        baseline_status = "watch"
        baseline_evidence = f"{len(reference_numeric)} baseline column(s), but only {request_count} request(s)."
        baseline_action = "Send at least three realistic prediction requests to make drift useful."
    else:
        baseline_status = "watch"
        baseline_evidence = "No numeric baseline columns were available for drift checks."
        baseline_action = "Use numeric business features or rely on endpoint tests and data-quality review."
    add_gate("monitoring_baseline", "Monitoring baseline", baseline_status, 16, baseline_evidence, baseline_action)

    drift_status = "pass" if drift_signal == "stable" else "block" if drift_signal == "watch" else "watch"
    add_gate(
        "drift",
        "Drift",
        drift_status,
        14,
        f"Current drift signal: {drift_signal}.",
        "Review shifted columns and retrain if live inputs no longer match training data."
        if drift_status == "block"
        else "Collect more traffic until drift has enough signal."
        if drift_status == "watch"
        else "Keep collecting traffic to confirm stability.",
    )

    approval_status = approval.get("status", "not_requested")
    add_gate(
        "approval",
        "Approval",
        "pass" if approval_status == "approved" else "watch" if approval_status == "pending" else "block",
        8,
        f"Approval status: {approval_status}.",
        "Request or complete approval with data, metric, test, and monitoring checks.",
    )

    add_gate(
        "lifecycle",
        "Lifecycle",
        "pass" if stage == "production" else "watch" if stage == "staging" else "block",
        8,
        f"Current stage: {stage}.",
        "Promote to production after approval, or unpause the model before serving users.",
    )

    score = 0.0
    for gate in gates:
        if gate["status"] == "pass":
            score += gate["weight"]
        elif gate["status"] == "watch":
            score += gate["weight"] * 0.45
    readiness_score = int(round(score))
    blocked = [gate for gate in gates if gate["status"] == "block"]
    watch = [gate for gate in gates if gate["status"] == "watch"]
    level = "blocked" if blocked else "watch" if watch or readiness_score < 85 else "ready"
    label = "Ready" if level == "ready" else "Needs attention" if level == "watch" else "Blocked"
    next_gate = blocked[0] if blocked else watch[0] if watch else None
    recommended_action = next_gate["action"] if next_gate else "Ready for production monitoring. Keep watching drift and failure rates."

    return {
        "readiness_score": readiness_score,
        "level": level,
        "label": label,
        "recommended_action": recommended_action,
        "gates": gates,
        "baseline": {
            "numeric_reference_columns": len(reference_numeric),
            "request_count": request_count,
            "test_run_count": test_runs,
            "error_rate_percent": error_rate,
            "p95_latency_ms": p95_latency,
            "drift_signal": drift_signal,
        },
        "patterns": [
            "Registry lifecycle",
            "Endpoint validation",
            "Baseline monitoring",
            "Drift watch",
            "Explainability",
        ],
    }


def _prediction_distribution(events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    counts: dict[str, int] = {}
    for event in events:
        for label, count in (event.get("prediction_counts") or {}).items():
            counts[str(label)] = counts.get(str(label), 0) + int(count or 0)
    total = sum(counts.values()) or 1
    return [
        {"label": label, "count": count, "percent": round((count / total) * 100, 2)}
        for label, count in sorted(counts.items(), key=lambda item: item[1], reverse=True)[:12]
    ]


def _latency_buckets(latencies: list[float]) -> list[dict[str, Any]]:
    buckets = [
        ("<50ms", lambda value: value < 50),
        ("50-100ms", lambda value: 50 <= value < 100),
        ("100-250ms", lambda value: 100 <= value < 250),
        ("250ms+", lambda value: value >= 250),
    ]
    return [{"label": label, "count": len([value for value in latencies if check(value)])} for label, check in buckets]


def _read_prediction_events(model_id: str) -> list[dict[str, Any]]:
    event_path = MODEL_DIR / model_id / "prediction_events.jsonl"
    events: list[dict[str, Any]] = []
    if event_path.exists():
        for line in event_path.read_text(encoding="utf-8").splitlines():
            try:
                events.append(json.loads(line))
            except Exception:
                continue
    return events


def _drift_summary(model_id: str, events: list[dict[str, Any]]) -> dict[str, Any]:
    try:
        summary = load_model_summary(MODEL_DIR, model_id)
    except FileNotFoundError:
        return {"signal": "unknown", "columns": []}
    reference = summary.get("report", {}).get("data_quality", {}).get("reference_stats", {}).get("numeric", {})
    numeric_events = [event.get("numeric_means", {}) for event in events if event.get("numeric_means")]
    if len(numeric_events) < 3 or not reference:
        return {"signal": "needs traffic", "columns": []}
    columns = []
    for column, stats in reference.items():
        live_values = [row[column] for row in numeric_events if column in row]
        if not live_values:
            continue
        live_mean = sum(live_values) / len(live_values)
        ref_mean = float(stats.get("mean") or 0)
        ref_std = float(stats.get("std") or 0) or 1
        z_score = abs(live_mean - ref_mean) / ref_std
        columns.append(
            {
                "column": column,
                "training_mean": round(ref_mean, 4),
                "live_mean": round(live_mean, 4),
                "shift_score": round(z_score, 4),
                "status": "watch" if z_score > 1.5 else "stable",
            }
        )
    signal = "watch" if any(row["status"] == "watch" for row in columns) else "stable"
    return {"signal": signal, "columns": sorted(columns, key=lambda row: row["shift_score"], reverse=True)[:8]}


def _list_experiments() -> list[dict[str, Any]]:
    models_by_id = {model["model_id"]: model for model in list_models(MODEL_DIR)}
    datasets_by_id = {row["dataset_id"]: row for row in _list_dataset_metadata() if row.get("dataset_id")}
    experiments = []
    for job in JOB_STORE.list():
        result = job.get("result") or {}
        request = job.get("request", {})
        dataset_id = request.get("dataset_id")
        dataset = datasets_by_id.get(dataset_id, {})
        model_id = result.get("model_id")
        model = models_by_id.get(model_id, {})
        experiments.append(
            {
                "experiment_id": job.get("job_id"),
                "status": job.get("status"),
                "stage": job.get("stage"),
                "created_at": job.get("created_at"),
                "completed_at": job.get("completed_at"),
                "request": request,
                "dataset_id": dataset_id,
                "dataset_filename": dataset.get("filename"),
                "dataset_parent_id": dataset.get("parent_dataset_id"),
                "dataset_version": "cleaned" if dataset.get("parent_dataset_id") else "original",
                "dataset_quality": dataset.get("quality_after") or dataset.get("quality_before"),
                "dataset_rows": dataset.get("row_count"),
                "dataset_columns": dataset.get("column_count"),
                "dataset_fix_actions": dataset.get("fix_report", {}).get("actions", []),
                "model_id": model_id,
                "best_model": result.get("best_model") or model.get("best_model"),
                "metric_name": result.get("metric_name") or model.get("metric_name"),
                "metric_value": result.get("metric_value") or model.get("metric_value"),
                "model_version": model.get("model_version"),
                "model_stage": model.get("stage"),
                "approval_status": model.get("approval_status"),
                "endpoint": model.get("endpoint"),
            }
        )
    _mark_recommended_experiments(experiments)
    return experiments


def _save_dataset_metadata(dataset_id: str, filename: str, project: str, profile, extra: dict[str, Any] | None = None) -> None:
    payload = {
        "dataset_id": dataset_id,
        "filename": filename,
        "stored_filename": f"{dataset_id}.csv",
        "project": project.strip() or "Default workspace",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "row_count": profile.row_count,
        "column_count": profile.column_count,
        "warnings": profile.warnings,
        "journey": {
            "visited_screens": ["data"],
            "last_screen": "data",
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
    }
    if extra:
        payload.update(extra)
    _dataset_metadata_path(dataset_id).write_text(json.dumps(payload, indent=2), encoding="utf-8")


def _dataset_metadata_path(dataset_id: str) -> Path:
    return UPLOAD_DIR / f"{dataset_id}.json"


def _read_dataset_metadata(dataset_id: str) -> dict[str, Any]:
    metadata_path = _dataset_metadata_path(dataset_id)
    if not metadata_path.exists():
        return {}
    try:
        return json.loads(metadata_path.read_text(encoding="utf-8"))
    except Exception:
        return {}


DATASET_JOURNEY_SCREENS = {"data", "profile", "prepare", "explore", "train"}
MODEL_JOURNEY_SCREENS = {"evaluate", "deploy", "monitor", "governance"}


def _journey_state(dataset_id: str | None = None, model_id: str | None = None) -> dict[str, Any]:
    dataset_journey: dict[str, Any] = {}
    model_journey: dict[str, Any] = {}
    metadata: dict[str, Any] = {}
    if dataset_id:
        dataset = _read_dataset_metadata(dataset_id)
        if not dataset and not _dataset_path(dataset_id).exists():
            raise HTTPException(status_code=404, detail="Dataset was not found.")
        dataset_journey = dataset.get("journey", {})
    if model_id:
        metadata = _read_model_metadata(model_id)
        model_journey = metadata.get("journey", {})

    events = _read_prediction_events(model_id) if model_id else []
    endpoint_tested = bool(model_journey.get("endpoint_tested")) or any(
        event.get("ok") and event.get("mode") in {"realtime", "batch", "test"} for event in events
    )
    test_suite_run = bool(model_journey.get("test_suite_run")) or any(event.get("mode") == "test" for event in events)
    visited = sorted(
        set(_clean_screens(dataset_journey.get("visited_screens", []), DATASET_JOURNEY_SCREENS))
        | set(_clean_screens(model_journey.get("visited_screens", []), MODEL_JOURNEY_SCREENS))
    )
    return {
        "dataset_id": dataset_id,
        "model_id": model_id,
        "visited_screens": visited,
        "last_screen": model_journey.get("last_screen") or dataset_journey.get("last_screen"),
        "endpoint_tested": endpoint_tested,
        "test_suite_run": test_suite_run,
        "stage": metadata.get("stage"),
        "approval_status": metadata.get("approval", {}).get("status") if metadata else None,
        "updated_at": model_journey.get("updated_at") or dataset_journey.get("updated_at"),
        "dataset_journey": dataset_journey,
        "model_journey": model_journey,
    }


def _update_journey_state(
    dataset_id: str | None = None,
    model_id: str | None = None,
    visited_screens: list[str] | None = None,
    last_screen: str | None = None,
    endpoint_tested: bool | None = None,
    test_suite_run: bool | None = None,
) -> dict[str, Any]:
    visited_screens = visited_screens or []
    now = datetime.now(timezone.utc).isoformat()
    if dataset_id:
        metadata_path = _dataset_metadata_path(dataset_id)
        if not metadata_path.exists():
            raise FileNotFoundError("Dataset was not found.")
        dataset = _read_dataset_metadata(dataset_id)
        journey = dataset.setdefault("journey", {})
        current = set(_clean_screens(journey.get("visited_screens", []), DATASET_JOURNEY_SCREENS))
        current.update(_clean_screens(visited_screens, DATASET_JOURNEY_SCREENS))
        if not current:
            current.add("data")
        journey["visited_screens"] = sorted(current)
        if last_screen in DATASET_JOURNEY_SCREENS:
            journey["last_screen"] = last_screen
        journey["updated_at"] = now
        metadata_path.write_text(json.dumps(dataset, indent=2), encoding="utf-8")

    if model_id:
        metadata_path = _model_metadata_path(model_id)
        if not metadata_path.exists():
            raise FileNotFoundError("Model was not found.")
        metadata = _read_model_metadata(model_id)
        journey = metadata.setdefault("journey", {})
        current = set(_clean_screens(journey.get("visited_screens", []), MODEL_JOURNEY_SCREENS))
        current.update(_clean_screens(visited_screens, MODEL_JOURNEY_SCREENS))
        if current:
            journey["visited_screens"] = sorted(current)
        if last_screen in MODEL_JOURNEY_SCREENS:
            journey["last_screen"] = last_screen
        if endpoint_tested is not None:
            journey["endpoint_tested"] = bool(endpoint_tested)
            if endpoint_tested:
                current.add("deploy")
                journey["visited_screens"] = sorted(current)
        if test_suite_run is not None:
            journey["test_suite_run"] = bool(test_suite_run)
            if test_suite_run:
                current.add("deploy")
                journey["visited_screens"] = sorted(current)
        journey["updated_at"] = now
        metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    return _journey_state(dataset_id, model_id)


def _clean_screens(screens: list[str] | tuple[str, ...] | set[str], allowed: set[str]) -> list[str]:
    return sorted({str(screen) for screen in screens if str(screen) in allowed})


def _model_metadata_path(model_id: str) -> Path:
    return MODEL_DIR / model_id / "metadata.json"


def _read_model_metadata(model_id: str) -> dict[str, Any]:
    metadata_path = _model_metadata_path(model_id)
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")
    try:
        return json.loads(metadata_path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def _dataset_quality_score(profile) -> int:
    warning_penalty = len(profile.warnings or []) * 8
    missing_avg = (
        sum(float(column.get("missing_percent") or 0) for column in profile.columns) / len(profile.columns)
        if profile.columns
        else 0
    )
    row_penalty = 12 if profile.row_count < 30 else 6 if profile.row_count < 100 else 0
    return max(35, round(100 - warning_penalty - missing_avg - row_penalty))


def _list_dataset_metadata() -> list[dict[str, Any]]:
    rows = []
    for metadata_path in UPLOAD_DIR.glob("*.json"):
        try:
            rows.append(json.loads(metadata_path.read_text(encoding="utf-8")))
        except Exception:
            continue
    return sorted(rows, key=lambda row: row.get("created_at") or "", reverse=True)


def _dataset_lineage() -> list[dict[str, Any]]:
    datasets = _list_dataset_metadata()
    by_parent: dict[str, list[dict[str, Any]]] = {}
    roots: list[dict[str, Any]] = []
    for dataset in datasets:
        parent = dataset.get("parent_dataset_id")
        if parent:
            by_parent.setdefault(parent, []).append(dataset)
        else:
            roots.append(dataset)

    roots.sort(key=lambda row: row.get("created_at") or "", reverse=True)
    lineage = []
    for root in roots:
        children = sorted(by_parent.get(root.get("dataset_id"), []), key=lambda row: row.get("created_at") or "", reverse=True)
        lineage.append(
            {
                "dataset_id": root.get("dataset_id"),
                "filename": root.get("filename"),
                "project": root.get("project") or "Default workspace",
                "created_at": root.get("created_at"),
                "row_count": root.get("row_count"),
                "column_count": root.get("column_count"),
                "quality": root.get("quality_after") or root.get("quality_before") or _metadata_quality_score(root),
                "warnings": root.get("warnings", []),
                "versions": [_dataset_timeline_item(root, "original")]
                + [_dataset_timeline_item(child, "cleaned") for child in children],
            }
        )
    return lineage


def _dataset_timeline_item(dataset: dict[str, Any], version_type: str) -> dict[str, Any]:
    fix_report = dataset.get("fix_report", {})
    return {
        "dataset_id": dataset.get("dataset_id"),
        "filename": dataset.get("filename"),
        "project": dataset.get("project") or "Default workspace",
        "version_type": version_type,
        "parent_dataset_id": dataset.get("parent_dataset_id"),
        "created_at": dataset.get("created_at"),
        "row_count": dataset.get("row_count"),
        "column_count": dataset.get("column_count"),
        "quality_before": dataset.get("quality_before"),
        "quality_after": dataset.get("quality_after"),
        "quality": dataset.get("quality_after") or dataset.get("quality_before") or _metadata_quality_score(dataset),
        "actions": fix_report.get("actions", []),
        "duplicate_rows_removed": fix_report.get("duplicate_rows_removed", 0),
        "removed_id_columns": fix_report.get("removed_id_columns", []),
        "converted_date_columns": fix_report.get("converted_date_columns", []),
        "filled_missing_columns": fix_report.get("filled_missing_columns", []),
        "warnings": dataset.get("warnings", []),
    }


def _metadata_quality_score(dataset: dict[str, Any]) -> int:
    warnings = dataset.get("warnings", [])
    return max(35, round(100 - len(warnings) * 8))


def _mark_recommended_experiments(experiments: list[dict[str, Any]]) -> None:
    groups: dict[tuple[str, str, str], list[dict[str, Any]]] = {}
    for experiment in experiments:
        if experiment.get("status") != "completed" or experiment.get("metric_value") is None:
            continue
        request = experiment.get("request", {})
        key = (
            str(request.get("target_column") or ""),
            str(request.get("task_type") or ""),
            str(experiment.get("metric_name") or ""),
        )
        groups.setdefault(key, []).append(experiment)

    for group in groups.values():
        best = sorted(group, key=lambda row: _metric_rank_value(row.get("metric_name"), row.get("metric_value")), reverse=True)[0]
        best["is_recommended"] = True
        for experiment in group:
            experiment.setdefault("is_recommended", False)


def _metric_rank_value(metric_name: str | None, value: Any) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return float("-inf")
    name = str(metric_name or "").lower()
    if any(token in name for token in ("rmse", "mae", "mse", "error", "loss")):
        return -number
    return number


def _models_with_dataset_context() -> list[dict[str, Any]]:
    datasets_by_id = {row.get("dataset_id"): row for row in _list_dataset_metadata() if row.get("dataset_id")}
    models: list[dict[str, Any]] = []
    for model in list_models(MODEL_DIR):
        dataset = datasets_by_id.get(model.get("dataset_id"), {})
        project = dataset.get("project") or "Default workspace"
        model = {
            **model,
            "project": project,
            "dataset_project": project,
            "dataset_filename": dataset.get("filename"),
            "dataset_version": "cleaned" if dataset.get("parent_dataset_id") else "original",
            "dataset_quality": (
                dataset.get("quality_after") or dataset.get("quality_before") or _metadata_quality_score(dataset)
                if dataset
                else None
            ),
            "parent_dataset_id": dataset.get("parent_dataset_id"),
        }
        models.append(model)
    return sorted(models, key=lambda item: item.get("created_at") or "", reverse=True)


def _list_projects() -> list[dict[str, Any]]:
    datasets = _list_dataset_metadata()
    models = _models_with_dataset_context()
    names = sorted(
        {row.get("project") or "Default workspace" for row in datasets}
        | {row.get("project") or "Default workspace" for row in models}
        | {"Default workspace"}
    )
    projects = []
    for name in names:
        project_datasets = [row for row in datasets if (row.get("project") or "Default workspace") == name]
        project_models = [row for row in models if (row.get("project") or "Default workspace") == name]
        latest_dataset = max(project_datasets, key=lambda row: row.get("created_at") or "", default={})
        latest_model = max(project_models, key=lambda row: row.get("created_at") or "", default={})
        production_models = [row for row in project_models if row.get("stage") == "production"]
        cleaned_versions = [row for row in project_datasets if row.get("parent_dataset_id")]
        last_activity = max([row.get("created_at") or "" for row in project_datasets + project_models] or [""])
        projects.append(
            {
                "name": name,
                "dataset_count": len(project_datasets),
                "dataset_version_count": len(project_datasets),
                "cleaned_version_count": len(cleaned_versions),
                "model_count": len(project_models),
                "production_model_count": len(production_models),
                "latest_dataset": latest_dataset.get("filename"),
                "latest_dataset_id": latest_dataset.get("dataset_id"),
                "latest_model": latest_model.get("best_model"),
                "latest_model_id": latest_model.get("model_id"),
                "latest_stage": latest_model.get("stage"),
                "last_activity": last_activity or None,
            }
        )
    return sorted(projects, key=lambda row: row.get("last_activity") or "", reverse=True)


def _audit(action: str, payload: dict[str, Any]) -> None:
    event = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "action": action,
        "payload": payload,
    }
    with AUDIT_LOG.open("a", encoding="utf-8") as handle:
        handle.write(json.dumps(event) + "\n")


def _read_audit_events() -> list[dict[str, Any]]:
    if not AUDIT_LOG.exists():
        return []
    events = []
    for line in AUDIT_LOG.read_text(encoding="utf-8").splitlines():
        try:
            events.append(json.loads(line))
        except Exception:
            continue
    return events
