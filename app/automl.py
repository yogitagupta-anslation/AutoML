from __future__ import annotations

import json
import math
import uuid
import csv
import re
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from time import perf_counter
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import (
    ExtraTreesClassifier,
    ExtraTreesRegressor,
    GradientBoostingClassifier,
    GradientBoostingRegressor,
    HistGradientBoostingClassifier,
    HistGradientBoostingRegressor,
    RandomForestClassifier,
    RandomForestRegressor,
)
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier, KNeighborsRegressor
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


SUPPORTED_EXTENSIONS = {".csv"}
ID_COLUMN_HINTS = {"id", "uuid", "guid", "row_id", "index"}
PII_COLUMN_HINTS = {
    "email",
    "phone",
    "mobile",
    "address",
    "ssn",
    "aadhaar",
    "passport",
    "pan",
    "name",
    "dob",
    "date_of_birth",
}


@dataclass
class DatasetProfile:
    dataset_id: str
    filename: str
    row_count: int
    column_count: int
    columns: list[dict[str, Any]]
    warnings: list[str]
    charts: dict[str, Any]
    preview_rows: list[dict[str, Any]]


@dataclass
class TrainResult:
    model_id: str
    api_key: str
    task_type: str
    target_column: str
    best_model: str
    metric_name: str
    metric_value: float
    leaderboard: list[dict[str, Any]]
    report: dict[str, Any]
    endpoint: str


def read_dataset(path: Path) -> pd.DataFrame:
    if path.suffix.lower() not in SUPPORTED_EXTENSIONS:
        raise ValueError("Only CSV files are supported in this first version.")
    if not path.exists():
        raise ValueError("Dataset file was not found.")
    if path.stat().st_size == 0:
        raise ValueError("The uploaded file is empty. Upload a CSV with a header row and at least one data row.")

    try:
        raw_sample = path.read_bytes()[:16384]
    except OSError as exc:
        raise ValueError("The dataset could not be read. Check file permissions and try again.") from exc
    if b"\x00" in raw_sample:
        raise ValueError("The file appears corrupted or is not a text CSV.")

    decoded_sample = ""
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin1"):
        try:
            decoded_sample = raw_sample.decode(encoding)
            break
        except UnicodeDecodeError:
            continue
    if not decoded_sample.strip():
        raise ValueError("The uploaded CSV is empty or only contains whitespace.")

    delimiter = _detect_delimiter(decoded_sample)
    if delimiter is None:
        raise ValueError("CSV separator could not be detected. Use comma, semicolon, tab, or pipe separated data.")
    if not _looks_like_header(decoded_sample, delimiter):
        raise ValueError("CSV header row is missing or unclear. Add column names as the first row.")

    last_error: Exception | None = None
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin1"):
        try:
            frame = pd.read_csv(path, sep=delimiter, encoding=encoding, engine="python")
            break
        except UnicodeDecodeError as exc:
            last_error = exc
        except (pd.errors.ParserError, pd.errors.EmptyDataError) as exc:
            raise ValueError("The CSV appears corrupted, partially uploaded, or has inconsistent columns.") from exc
    else:
        raise ValueError("CSV encoding is not supported. Save the file as UTF-8 and upload again.") from last_error

    if frame.empty:
        raise ValueError("The dataset has no data rows after the header.")
    if frame.shape[1] < 2:
        raise ValueError("The dataset needs at least two columns: one or more features and one target.")
    if any(str(column).strip() == "" or str(column).lower().startswith("unnamed:") for column in frame.columns):
        raise ValueError("Column names are missing. Give every column a clear header.")
    return frame


def _detect_delimiter(sample: str) -> str | None:
    first_line = next((line for line in sample.splitlines() if line.strip()), "")
    allowed = [",", ";", "\t", "|"]
    try:
        dialect = csv.Sniffer().sniff(sample, delimiters=allowed)
        if dialect.delimiter in allowed:
            return dialect.delimiter
    except csv.Error:
        pass
    counts = {delimiter: first_line.count(delimiter) for delimiter in allowed}
    delimiter, count = max(counts.items(), key=lambda item: item[1])
    return delimiter if count else None


def _looks_like_header(sample: str, delimiter: str) -> bool:
    lines = [line for line in sample.splitlines() if line.strip()]
    if not lines:
        return False
    try:
        if csv.Sniffer().has_header("\n".join(lines[:8])):
            return True
    except csv.Error:
        pass
    headers = [part.strip() for part in lines[0].split(delimiter)]
    if len(headers) < 2 or any(not header for header in headers):
        return False
    numeric_like = 0
    for header in headers:
        try:
            float(header)
            numeric_like += 1
        except ValueError:
            pass
    return numeric_like < len(headers)


def fix_dataset(
    frame: pd.DataFrame,
    target_column: str | None = None,
    drop_duplicates: bool = True,
    fill_missing: bool = True,
    convert_dates: bool = True,
    remove_id_columns: bool = False,
    normalize_text: bool = True,
) -> tuple[pd.DataFrame, dict[str, Any]]:
    cleaned = frame.copy()
    target_column = target_column if target_column in cleaned.columns else None
    actions: list[str] = []

    if drop_duplicates:
        before_rows = len(cleaned)
        cleaned = cleaned.drop_duplicates().reset_index(drop=True)
        removed = before_rows - len(cleaned)
        if removed:
            actions.append(f"Removed {removed} duplicate row{'s' if removed != 1 else ''}.")

    removed_id_columns: list[str] = []
    if remove_id_columns:
        id_columns = [
            column
            for column in cleaned.columns
            if column != target_column and _role_hint(column, cleaned[column]) == "likely_id"
        ]
        if id_columns:
            cleaned = cleaned.drop(columns=id_columns)
            removed_id_columns = id_columns
            actions.append(f"Removed ID-like columns: {', '.join(id_columns)}.")

    converted_dates: list[str] = []
    if convert_dates:
        for column in list(cleaned.columns):
            if column == target_column or column not in cleaned.columns:
                continue
            normalized_name = column.lower()
            if not any(hint in normalized_name for hint in ("date", "time", "created", "updated", "signup")):
                continue
            series = cleaned[column]
            if pd.api.types.is_numeric_dtype(series):
                continue
            parsed = pd.to_datetime(series, errors="coerce")
            if parsed.notna().mean() < 0.65:
                continue
            cleaned[f"{column}_year"] = parsed.dt.year
            cleaned[f"{column}_month"] = parsed.dt.month
            cleaned[f"{column}_day"] = parsed.dt.day
            cleaned = cleaned.drop(columns=[column])
            converted_dates.append(column)
        if converted_dates:
            actions.append(f"Converted date columns into year, month, and day features: {', '.join(converted_dates)}.")

    normalized_columns: list[str] = []
    if normalize_text:
        for column in cleaned.select_dtypes(include=["object", "string"]).columns:
            if column == target_column:
                continue
            original = cleaned[column].copy()
            cleaned[column] = cleaned[column].astype("string").str.strip()
            cleaned[column] = cleaned[column].replace({"": pd.NA, "nan": pd.NA, "None": pd.NA})
            if not cleaned[column].equals(original):
                normalized_columns.append(column)
        if normalized_columns:
            actions.append(f"Normalized text categories: {', '.join(normalized_columns[:8])}.")

    imputed_columns: list[str] = []
    if fill_missing:
        for column in cleaned.columns:
            if column == target_column:
                continue
            if not cleaned[column].isna().any():
                continue
            if pd.api.types.is_numeric_dtype(cleaned[column]):
                value = cleaned[column].median()
                if pd.isna(value):
                    value = 0
            else:
                mode = cleaned[column].mode(dropna=True)
                value = mode.iloc[0] if not mode.empty else "unknown"
            cleaned[column] = cleaned[column].fillna(value)
            imputed_columns.append(column)
        if imputed_columns:
            actions.append(f"Filled missing values in {len(imputed_columns)} column{'s' if len(imputed_columns) != 1 else ''}.")

    if cleaned.empty:
        raise ValueError("The cleaned dataset would be empty.")
    if target_column and target_column not in cleaned.columns:
        raise ValueError("The selected target column was removed by the fix plan.")

    if not actions:
        actions.append("No data changes were needed for the selected fix plan.")

    report = {
        "source_rows": int(frame.shape[0]),
        "source_columns": int(frame.shape[1]),
        "cleaned_rows": int(cleaned.shape[0]),
        "cleaned_columns": int(cleaned.shape[1]),
        "duplicate_rows_removed": int(frame.shape[0] - cleaned.shape[0]) if drop_duplicates else 0,
        "removed_id_columns": removed_id_columns,
        "converted_date_columns": converted_dates,
        "filled_missing_columns": imputed_columns,
        "normalized_text_columns": normalized_columns,
        "actions": actions,
    }
    return cleaned, report


def profile_dataset(path: Path, dataset_id: str) -> DatasetProfile:
    frame = read_dataset(path)
    if frame.empty:
        raise ValueError("The dataset is empty.")

    warnings = _file_level_warnings(path) + _dataset_warnings(frame)
    columns = [_column_profile(frame, column) for column in frame.columns]
    charts = _build_charts(frame)
    preview_rows = _jsonable(frame.head(50).to_dict(orient="records"))

    return DatasetProfile(
        dataset_id=dataset_id,
        filename=path.name,
        row_count=int(frame.shape[0]),
        column_count=int(frame.shape[1]),
        columns=columns,
        warnings=warnings,
        charts=charts,
        preview_rows=preview_rows,
    )


def train_model(
    dataset_path: Path,
    model_dir: Path,
    target_column: str,
    task_type: str = "auto",
    optimization_goal: str = "balanced",
    max_models: int | None = None,
    dataset_id: str | None = None,
    ignored_columns_override: list[str] | None = None,
    model_families: list[str] | None = None,
) -> TrainResult:
    frame = read_dataset(dataset_path)
    _validate_training_frame(frame, target_column)

    task = infer_task_type(frame[target_column]) if task_type == "auto" else task_type
    if task not in {"classification", "regression"}:
        raise ValueError("Task type must be auto, classification, or regression.")

    features = frame.drop(columns=[target_column])
    target = frame[target_column]
    feature_columns = list(features.columns)
    input_schema = _input_schema(features)
    example_record = _example_record(features)
    suggested_ignored = _suggest_ignored_columns(features)
    user_ignored = [column for column in (ignored_columns_override or []) if column in features.columns]
    ignored_columns = sorted(set(suggested_ignored + user_ignored), key=lambda column: feature_columns.index(column))
    if ignored_columns:
        features = features.drop(columns=ignored_columns)
    if features.shape[1] == 0:
        raise ValueError("At least one feature column must remain after ignored columns are removed.")

    x_train, x_test, y_train, y_test = _split_data(features, target, task)
    candidates = _candidate_models(task, optimization_goal, model_families)
    if max_models:
        candidates = candidates[:max_models]

    leaderboard: list[dict[str, Any]] = []
    best: dict[str, Any] | None = None
    start = perf_counter()

    for name, estimator in candidates:
        pipeline = Pipeline(
            steps=[
                ("preprocess", _preprocessor(x_train)),
                ("model", estimator),
            ]
        )
        model_start = perf_counter()
        pipeline.fit(x_train, y_train)
        metrics = _evaluate(task, pipeline, x_test, y_test)
        elapsed = round(perf_counter() - model_start, 3)
        primary_metric = _primary_metric(task, metrics, optimization_goal)

        row = {
            "model": name,
            "primary_metric": primary_metric["name"],
            "score": primary_metric["value"],
            "train_seconds": elapsed,
            "metrics": metrics,
        }
        leaderboard.append(row)

        if best is None or _is_better(task, primary_metric["value"], best["score"]):
            best = {"name": name, "pipeline": pipeline, "score": primary_metric["value"], "metrics": metrics}

    if best is None:
        raise RuntimeError("No model candidates were trained.")

    predictions = best["pipeline"].predict(x_test)
    feature_importance = _feature_importance(task, best["pipeline"], x_test, y_test, list(features.columns))
    model_id = str(uuid.uuid4())
    api_key = f"fml_{uuid.uuid4().hex}"
    output_dir = model_dir / model_id
    output_dir.mkdir(parents=True, exist_ok=True)
    model_path = output_dir / "model.joblib"
    metadata_path = output_dir / "metadata.json"
    report_path = output_dir / "report.json"
    model_card_path = output_dir / "model_card.md"

    report = _build_training_report(
        frame=frame,
        task=task,
        target_column=target_column,
        feature_columns=feature_columns,
        ignored_columns=ignored_columns,
        y_test=y_test,
        predictions=predictions,
        best_name=best["name"],
        best_metrics=best["metrics"],
        feature_importance=feature_importance,
        leaderboard=leaderboard,
        total_seconds=round(perf_counter() - start, 3),
        training_config={
            "optimization_goal": optimization_goal,
            "max_models": max_models,
            "model_families": model_families or ["linear", "ensemble", "boosting", "neighbors"],
        },
    )
    model_version = _next_model_version(model_dir, dataset_id)
    metadata = {
        "model_id": model_id,
        "model_version": model_version,
        "stage": "staging",
        "approval": {
            "status": "not_requested",
            "reviewer": "",
            "notes": "",
            "checklist": {},
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
        "tags": ["automl", task],
        "notes": "",
        "api_key": api_key,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "dataset_id": dataset_id,
        "dataset_filename": dataset_path.name,
        "task_type": task,
        "target_column": target_column,
        "feature_columns": feature_columns,
        "used_feature_columns": list(features.columns),
        "ignored_columns": ignored_columns,
        "best_model": best["name"],
        "metric_name": _default_metric_name(task, optimization_goal),
        "metric_value": best["score"],
        "optimization_goal": optimization_goal,
        "input_schema": input_schema,
        "example_record": example_record,
        "endpoint": f"/api/models/{model_id}/predict",
        "batch_endpoint": f"/api/models/{model_id}/batch-predict",
        "report_endpoint": f"/api/models/{model_id}/report",
        "lineage": {
            "dataset_id": dataset_id,
            "dataset_filename": dataset_path.name,
            "target_column": target_column,
            "ignored_columns": ignored_columns,
            "optimization_goal": optimization_goal,
        },
        "traffic_policy": {
            "rate_limit_per_minute": 120,
            "log_inputs_for_monitoring": True,
        },
    }

    joblib.dump(best["pipeline"], model_path)
    _write_json(metadata_path, metadata)
    _write_json(report_path, report)
    model_card_path.write_text(_model_card(metadata, report), encoding="utf-8")

    return TrainResult(
        model_id=model_id,
        api_key=api_key,
        task_type=task,
        target_column=target_column,
        best_model=best["name"],
        metric_name=metadata["metric_name"],
        metric_value=float(best["score"]),
        leaderboard=leaderboard,
        report=report,
        endpoint=metadata["endpoint"],
    )


def predict(model_dir: Path, model_id: str, records: list[dict[str, Any]]) -> dict[str, Any]:
    if not records:
        raise ValueError("Provide at least one prediction record.")

    bundle_dir = model_dir / model_id
    model_path = bundle_dir / "model.joblib"
    metadata_path = bundle_dir / "metadata.json"
    if not model_path.exists() or not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")

    pipeline = joblib.load(model_path)
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    frame = pd.DataFrame.from_records(records)
    missing = [column for column in metadata["used_feature_columns"] if column not in frame.columns]
    if missing:
        raise ValueError(f"Missing required feature columns: {', '.join(missing)}")

    frame = frame[metadata["used_feature_columns"]]
    raw_predictions = pipeline.predict(frame)
    response: dict[str, Any] = {
        "model_id": model_id,
        "task_type": metadata["task_type"],
        "predictions": _jsonable(raw_predictions.tolist()),
    }

    if metadata["task_type"] == "classification" and hasattr(pipeline, "predict_proba"):
        try:
            probabilities = pipeline.predict_proba(frame)
            classes = pipeline.classes_.tolist()
            response["probabilities"] = [
                {str(label): float(probability) for label, probability in zip(classes, row)}
                for row in probabilities
            ]
        except Exception:
            pass

    report_path = bundle_dir / "report.json"
    if report_path.exists():
        try:
            report = json.loads(report_path.read_text(encoding="utf-8"))
            response["explanations"] = _prediction_explanations(
                records=frame.to_dict(orient="records"),
                feature_importance=report.get("explainability", {}).get("feature_importance", []),
            )
        except Exception:
            pass

    return response


def load_model_summary(model_dir: Path, model_id: str) -> dict[str, Any]:
    metadata_path = model_dir / model_id / "metadata.json"
    report_path = model_dir / model_id / "report.json"
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
    return {"metadata": metadata, "report": report}


def list_models(model_dir: Path) -> list[dict[str, Any]]:
    if not model_dir.exists():
        return []
    models: list[dict[str, Any]] = []
    for metadata_path in model_dir.glob("*/metadata.json"):
        try:
            metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        report_path = metadata_path.parent / "report.json"
        report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
        models.append(
            {
                "model_id": metadata.get("model_id", metadata_path.parent.name),
                "model_version": metadata.get("model_version"),
                "stage": metadata.get("stage", "staging"),
                "approval_status": metadata.get("approval", {}).get("status", "not_requested"),
                "tags": metadata.get("tags", []),
                "dataset_id": metadata.get("dataset_id"),
                "created_at": metadata.get("created_at"),
                "task_type": metadata.get("task_type"),
                "target_column": metadata.get("target_column"),
                "best_model": metadata.get("best_model"),
                "metric_name": metadata.get("metric_name"),
                "metric_value": metadata.get("metric_value"),
                "endpoint": metadata.get("endpoint"),
                "row_count": report.get("summary", {}).get("row_count"),
                "feature_count": report.get("summary", {}).get("feature_count"),
            }
        )
    return sorted(models, key=lambda item: item.get("created_at") or "", reverse=True)


def load_model_card(model_dir: Path, model_id: str) -> str:
    model_card_path = model_dir / model_id / "model_card.md"
    if not model_card_path.exists():
        summary = load_model_summary(model_dir, model_id)
        return _model_card(summary["metadata"], summary["report"])
    return model_card_path.read_text(encoding="utf-8")


def rotate_model_api_key(model_dir: Path, model_id: str) -> dict[str, Any]:
    bundle_dir = model_dir / model_id
    metadata_path = bundle_dir / "metadata.json"
    report_path = bundle_dir / "report.json"
    model_card_path = bundle_dir / "model_card.md"
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")

    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    metadata["api_key"] = f"fml_{uuid.uuid4().hex}"
    metadata["api_key_rotated_at"] = datetime.now(timezone.utc).isoformat()
    report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
    _write_json(metadata_path, metadata)
    model_card_path.write_text(_model_card(metadata, report), encoding="utf-8")
    return metadata


def update_model_lifecycle(
    model_dir: Path,
    model_id: str,
    stage: str | None = None,
    notes: str | None = None,
    tags: list[str] | None = None,
) -> dict[str, Any]:
    allowed = {"staging", "production", "paused", "archived"}
    metadata_path = model_dir / model_id / "metadata.json"
    report_path = model_dir / model_id / "report.json"
    model_card_path = model_dir / model_id / "model_card.md"
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")

    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    if stage is not None:
        if stage not in allowed:
            raise ValueError("Stage must be staging, production, paused, or archived.")
        if stage == "production" and metadata.get("approval", {}).get("status") != "approved":
            raise ValueError("Production promotion requires an approved model review.")
        metadata["stage"] = stage
        metadata["stage_updated_at"] = datetime.now(timezone.utc).isoformat()
    if notes is not None:
        metadata["notes"] = notes[:1000]
    if tags is not None:
        metadata["tags"] = [str(tag)[:40] for tag in tags[:12]]

    report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
    _write_json(metadata_path, metadata)
    model_card_path.write_text(_model_card(metadata, report), encoding="utf-8")
    return metadata


def update_model_approval(
    model_dir: Path,
    model_id: str,
    action: str,
    reviewer: str | None = None,
    notes: str | None = None,
    checklist: dict[str, Any] | None = None,
) -> dict[str, Any]:
    allowed = {"request": "pending", "approve": "approved", "reject": "rejected"}
    if action not in allowed:
        raise ValueError("Approval action must be request, approve, or reject.")

    bundle_dir = model_dir / model_id
    metadata_path = bundle_dir / "metadata.json"
    report_path = bundle_dir / "report.json"
    model_card_path = bundle_dir / "model_card.md"
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")

    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    existing = metadata.get("approval", {})
    normalized_checklist = {
        str(key)[:60]: bool(value)
        for key, value in (checklist or existing.get("checklist") or {}).items()
    }
    if action == "approve":
        required_checks = {"data_reviewed", "metric_accepted", "tests_passed", "monitoring_ready"}
        if not (reviewer or existing.get("reviewer")):
            raise ValueError("Approving a model requires a reviewer.")
        if not all(normalized_checklist.get(check) for check in required_checks):
            raise ValueError("Approving a model requires every approval checklist item.")
    metadata["approval"] = {
        "status": allowed[action],
        "reviewer": (reviewer or existing.get("reviewer") or "")[:80],
        "notes": (notes or existing.get("notes") or "")[:1000],
        "checklist": normalized_checklist,
        "requested_at": existing.get("requested_at"),
        "approved_at": existing.get("approved_at"),
        "rejected_at": existing.get("rejected_at"),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    if action == "request":
        metadata["approval"]["requested_at"] = metadata["approval"]["updated_at"]
    if action == "approve":
        metadata["approval"]["approved_at"] = metadata["approval"]["updated_at"]
    if action == "reject":
        metadata["approval"]["rejected_at"] = metadata["approval"]["updated_at"]

    report = json.loads(report_path.read_text(encoding="utf-8")) if report_path.exists() else {}
    _write_json(metadata_path, metadata)
    model_card_path.write_text(_model_card(metadata, report), encoding="utf-8")
    return metadata


def update_model_traffic_policy(model_dir: Path, model_id: str, rate_limit_per_minute: int | None = None) -> dict[str, Any]:
    metadata_path = model_dir / model_id / "metadata.json"
    if not metadata_path.exists():
        raise FileNotFoundError("Model was not found.")
    metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
    policy = metadata.setdefault("traffic_policy", {})
    if rate_limit_per_minute is not None:
        if rate_limit_per_minute < 1 or rate_limit_per_minute > 10000:
            raise ValueError("Rate limit must be between 1 and 10000 requests per minute.")
        policy["rate_limit_per_minute"] = int(rate_limit_per_minute)
    policy["updated_at"] = datetime.now(timezone.utc).isoformat()
    _write_json(metadata_path, metadata)
    return metadata


def infer_task_type(target: pd.Series) -> str:
    clean = target.dropna()
    if clean.empty:
        raise ValueError("Target column has no usable values.")
    unique_count = clean.nunique()
    numeric = pd.api.types.is_numeric_dtype(clean)
    unique_ratio = unique_count / max(len(clean), 1)
    if numeric and unique_count > 12 and unique_ratio > 0.08:
        return "regression"
    return "classification"


def _validate_training_frame(frame: pd.DataFrame, target_column: str) -> None:
    if target_column not in frame.columns:
        raise ValueError("Target column was not found in the dataset.")
    if frame.shape[0] < 10:
        raise ValueError("At least 10 rows are required for training.")
    if frame[target_column].dropna().nunique() < 2:
        raise ValueError("Target column must contain at least two distinct values.")
    if frame.drop(columns=[target_column]).shape[1] == 0:
        raise ValueError("At least one feature column is required.")


def _split_data(features: pd.DataFrame, target: pd.Series, task: str):
    stratify = None
    if task == "classification":
        counts = target.value_counts(dropna=False)
        if len(counts) > 1 and counts.min() >= 2:
            stratify = target
    return train_test_split(features, target, test_size=0.25, random_state=42, stratify=stratify)


def _preprocessor(features: pd.DataFrame) -> ColumnTransformer:
    numeric_features = [column for column in features.columns if pd.api.types.is_numeric_dtype(features[column])]
    categorical_features = [column for column in features.columns if column not in numeric_features]

    transformers: list[tuple[str, Pipeline, list[str]]] = []
    if numeric_features:
        transformers.append(
            (
                "numeric",
                Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())]),
                numeric_features,
            )
        )
    if categorical_features:
        transformers.append(
            (
                "categorical",
                Pipeline(
                    [
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
                    ]
                ),
                categorical_features,
            )
        )
    return ColumnTransformer(transformers=transformers, remainder="drop")


def _candidate_models(task: str, optimization_goal: str, model_families: list[str] | None = None):
    enabled = set(model_families or ["linear", "ensemble", "boosting", "neighbors"])
    if task == "classification":
        candidates = [
            ("Logistic Regression", "linear", LogisticRegression(max_iter=1000, class_weight="balanced")),
            ("Random Forest", "ensemble", RandomForestClassifier(n_estimators=140, random_state=42, class_weight="balanced")),
            ("Extra Trees", "ensemble", ExtraTreesClassifier(n_estimators=160, random_state=42, class_weight="balanced")),
            ("Gradient Boosting", "boosting", GradientBoostingClassifier(random_state=42)),
            ("Histogram Gradient Boosting", "boosting", HistGradientBoostingClassifier(random_state=42)),
            ("K Neighbors", "neighbors", KNeighborsClassifier(n_neighbors=5)),
        ]
    else:
        candidates = [
            ("Ridge Regression", "linear", Ridge()),
            ("Random Forest", "ensemble", RandomForestRegressor(n_estimators=140, random_state=42)),
            ("Extra Trees", "ensemble", ExtraTreesRegressor(n_estimators=160, random_state=42)),
            ("Gradient Boosting", "boosting", GradientBoostingRegressor(random_state=42)),
            ("Histogram Gradient Boosting", "boosting", HistGradientBoostingRegressor(random_state=42)),
            ("K Neighbors", "neighbors", KNeighborsRegressor(n_neighbors=5)),
        ]
    candidates = [(name, estimator) for name, family, estimator in candidates if family in enabled]
    if not candidates:
        raise ValueError("Select at least one model family.")
    if optimization_goal == "speed":
        return candidates[:2]
    if optimization_goal == "explainability":
        return candidates[:3]
    return candidates


def _evaluate(task: str, pipeline: Pipeline, x_test: pd.DataFrame, y_test: pd.Series) -> dict[str, Any]:
    predictions = pipeline.predict(x_test)
    if task == "classification":
        metrics: dict[str, Any] = {
            "accuracy": float(accuracy_score(y_test, predictions)),
            "f1_weighted": float(f1_score(y_test, predictions, average="weighted", zero_division=0)),
            "precision_weighted": float(precision_score(y_test, predictions, average="weighted", zero_division=0)),
            "recall_weighted": float(recall_score(y_test, predictions, average="weighted", zero_division=0)),
        }
        if y_test.nunique() == 2 and hasattr(pipeline, "predict_proba"):
            try:
                probabilities = pipeline.predict_proba(x_test)[:, 1]
                metrics["roc_auc"] = float(roc_auc_score(y_test, probabilities))
            except Exception:
                pass
        return metrics

    rmse = math.sqrt(mean_squared_error(y_test, predictions))
    return {
        "rmse": float(rmse),
        "mae": float(mean_absolute_error(y_test, predictions)),
        "r2": float(r2_score(y_test, predictions)),
    }


def _primary_metric(task: str, metrics: dict[str, Any], optimization_goal: str) -> dict[str, Any]:
    name = _default_metric_name(task, optimization_goal)
    if name in metrics:
        return {"name": name, "value": float(metrics[name])}
    fallback = "f1_weighted" if task == "classification" else "rmse"
    return {"name": fallback, "value": float(metrics[fallback])}


def _default_metric_name(task: str, optimization_goal: str) -> str:
    if task == "classification":
        if optimization_goal == "accuracy":
            return "accuracy"
        if optimization_goal == "precision":
            return "precision_weighted"
        if optimization_goal == "recall":
            return "recall_weighted"
        return "f1_weighted"
    return "rmse"


def _is_better(task: str, new_score: float, current_score: float) -> bool:
    return new_score < current_score if task == "regression" else new_score > current_score


def _build_training_report(
    frame: pd.DataFrame,
    task: str,
    target_column: str,
    feature_columns: list[str],
    ignored_columns: list[str],
    y_test: pd.Series,
    predictions: np.ndarray,
    best_name: str,
    best_metrics: dict[str, Any],
    feature_importance: list[dict[str, Any]],
    leaderboard: list[dict[str, Any]],
    total_seconds: float,
    training_config: dict[str, Any],
) -> dict[str, Any]:
    report: dict[str, Any] = {
        "summary": {
            "task_type": task,
            "target_column": target_column,
            "row_count": int(frame.shape[0]),
            "feature_count": len(feature_columns),
            "ignored_columns": ignored_columns,
            "best_model": best_name,
            "total_train_seconds": total_seconds,
        },
        "metrics": best_metrics,
        "leaderboard": leaderboard,
        "data_quality": {
            "warnings": _dataset_warnings(frame),
            "missing_values": {column: int(frame[column].isna().sum()) for column in frame.columns},
            "duplicate_rows": int(frame.duplicated().sum()),
            "reference_stats": _reference_stats(frame, target_column),
        },
        "training_config": training_config,
        "explainability": {
            "feature_importance": feature_importance,
            "method": "Permutation importance on holdout data",
        },
    }

    if task == "classification":
        labels = sorted(pd.Series(y_test).dropna().unique().tolist(), key=str)
        report["evaluation"] = {
            "confusion_matrix": confusion_matrix(y_test, predictions, labels=labels).tolist(),
            "labels": _jsonable(labels),
            "classification_report": classification_report(y_test, predictions, zero_division=0, output_dict=True),
        }
    else:
        residuals = pd.Series(y_test.to_numpy() - predictions)
        report["evaluation"] = {
            "residual_summary": {
                "mean": float(residuals.mean()),
                "median": float(residuals.median()),
                "std": float(residuals.std()),
            },
            "residual_samples": [
                {"actual": _safe_float(actual), "predicted": _safe_float(predicted), "residual": _safe_float(actual - predicted)}
                for actual, predicted in zip(y_test.to_numpy()[:30], predictions[:30])
            ],
        }
    return _jsonable(report)


def _feature_importance(task: str, pipeline: Pipeline, x_test: pd.DataFrame, y_test: pd.Series, feature_columns: list[str]) -> list[dict[str, Any]]:
    scoring = "f1_weighted" if task == "classification" else "neg_root_mean_squared_error"
    try:
        result = permutation_importance(
            pipeline,
            x_test,
            y_test,
            n_repeats=5,
            random_state=42,
            scoring=scoring,
        )
    except Exception:
        return []

    rows = [
        {
            "feature": column,
            "importance": _safe_float(score),
            "std": _safe_float(std),
        }
        for column, score, std in zip(feature_columns, result.importances_mean, result.importances_std)
    ]
    rows.sort(key=lambda row: abs(row["importance"] or 0), reverse=True)
    return rows[:15]


def _prediction_explanations(records: list[dict[str, Any]], feature_importance: list[dict[str, Any]]) -> list[dict[str, Any]]:
    top = feature_importance[:5]
    explanations = []
    for record in records:
        explanations.append(
            {
                "method": "Global feature importance matched to this record",
                "top_factors": [
                    {
                        "feature": row.get("feature"),
                        "value": _jsonable(record.get(row.get("feature"))),
                        "importance": row.get("importance"),
                    }
                    for row in top
                ],
            }
        )
    return explanations


def _reference_stats(frame: pd.DataFrame, target_column: str) -> dict[str, Any]:
    features = frame.drop(columns=[target_column], errors="ignore")
    numeric = features.select_dtypes(include=[np.number])
    return {
        "numeric": {
            column: {
                "mean": _safe_float(numeric[column].mean()),
                "std": _safe_float(numeric[column].std()),
                "min": _safe_float(numeric[column].min()),
                "max": _safe_float(numeric[column].max()),
            }
            for column in numeric.columns
        },
        "row_count": int(frame.shape[0]),
    }


def _input_schema(features: pd.DataFrame) -> list[dict[str, Any]]:
    schema: list[dict[str, Any]] = []
    for column in features.columns:
        series = features[column]
        kind = "number" if pd.api.types.is_numeric_dtype(series) else "string"
        schema.append(
            {
                "name": column,
                "type": kind,
                "required": True,
                "role_hint": _role_hint(column, series),
                "example": _jsonable(_example_value(series)),
            }
        )
    return schema


def _example_record(features: pd.DataFrame) -> dict[str, Any]:
    return {column: _jsonable(_example_value(features[column])) for column in features.columns}


def _example_value(series: pd.Series) -> Any:
    clean = series.dropna()
    if clean.empty:
        return 0 if pd.api.types.is_numeric_dtype(series) else ""
    if pd.api.types.is_numeric_dtype(clean):
        return _safe_float(clean.median())
    return str(clean.mode().iloc[0] if not clean.mode().empty else clean.iloc[0])


def _model_card(metadata: dict[str, Any], report: dict[str, Any]) -> str:
    summary = report.get("summary", {})
    metrics = report.get("metrics", {})
    warnings = report.get("data_quality", {}).get("warnings", [])
    leaderboard = report.get("leaderboard", [])
    approval = metadata.get("approval", {})
    lines = [
        f"# Model Card: {metadata.get('model_id')}",
        "",
        "## Overview",
        f"- Version: {metadata.get('model_version')}",
        f"- Stage: {metadata.get('stage', 'staging')}",
        f"- Task: {metadata.get('task_type')}",
        f"- Target column: {metadata.get('target_column')}",
        f"- Best model: {metadata.get('best_model')}",
        f"- Created at: {metadata.get('created_at')}",
        f"- Rows trained on: {summary.get('row_count')}",
        f"- Feature count: {summary.get('feature_count')}",
        "",
        "## Primary Metric",
        f"- {metadata.get('metric_name')}: {metadata.get('metric_value')}",
        "",
        "## Metrics",
    ]
    lines.extend([f"- {key}: {value}" for key, value in metrics.items()])
    lines.extend(["", "## Input Schema"])
    for field in metadata.get("input_schema", []):
        lines.append(f"- {field.get('name')} ({field.get('type')}), example: {field.get('example')}")
    lines.extend(["", "## Leaderboard"])
    for row in leaderboard:
        lines.append(f"- {row.get('model')}: {row.get('primary_metric')}={row.get('score')}")
    lines.extend(["", "## Data Quality Notes"])
    if warnings:
        lines.extend([f"- {warning}" for warning in warnings])
    else:
        lines.append("- No major warnings detected.")
    lines.extend(["", "## Feature Importance"])
    importance = report.get("explainability", {}).get("feature_importance", [])
    if importance:
        lines.extend([f"- {row.get('feature')}: {row.get('importance')}" for row in importance[:10]])
    else:
        lines.append("- Feature importance was not available for this model.")
    lines.extend(["", "## Endpoints", f"- Predict: {metadata.get('endpoint')}", f"- Batch predict: {metadata.get('batch_endpoint')}"])
    lines.extend([
        "",
        "## Approval",
        f"- Status: {approval.get('status', 'not_requested')}",
        f"- Reviewer: {approval.get('reviewer') or 'Not assigned'}",
        f"- Updated at: {approval.get('updated_at') or 'Not reviewed'}",
        f"- Notes: {approval.get('notes') or 'No review notes recorded.'}",
    ])
    return "\n".join(lines) + "\n"


def _next_model_version(model_dir: Path, dataset_id: str | None) -> int:
    if dataset_id is None or not model_dir.exists():
        return 1
    versions = []
    for metadata_path in model_dir.glob("*/metadata.json"):
        try:
            metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        except Exception:
            continue
        if metadata.get("dataset_id") == dataset_id:
            versions.append(int(metadata.get("model_version") or 1))
    return max(versions, default=0) + 1


def _dataset_warnings(frame: pd.DataFrame) -> list[str]:
    warnings: list[str] = []
    normalized_names = [str(column).strip().lower().replace(" ", "_") for column in frame.columns]
    if len(set(normalized_names)) < len(normalized_names):
        warnings.append("Column name inconsistency detected after normalizing spaces and casing.")
    if any(str(column) != str(column).strip() or " " in str(column) for column in frame.columns):
        warnings.append("Column names contain spaces or inconsistent casing. Consider standardizing headers.")
    if any(_has_hidden_characters(str(column)) for column in frame.columns):
        warnings.append("Hidden characters were detected in column names.")
    if any(_has_special_header_characters(str(column)) for column in frame.columns):
        warnings.append("Column names contain special characters that may cause schema mismatch in APIs.")
    if frame.duplicated().sum() > 0:
        warnings.append("Duplicate rows were detected.")
    for column in frame.columns:
        missing_ratio = frame[column].isna().mean()
        if missing_ratio > 0.35:
            warnings.append(f"Column '{column}' has more than 35% missing values.")
        if frame[column].nunique(dropna=True) <= 1:
            warnings.append(f"Column '{column}' has one or fewer distinct values.")
        if _has_extra_value_spaces(frame[column]):
            warnings.append(f"Column '{column}' contains extra spaces in values.")
        if _has_case_inconsistency(frame[column]):
            warnings.append(f"Column '{column}' has case-inconsistent labels.")
        if _has_mixed_data(frame[column]):
            warnings.append(f"Column '{column}' mixes numeric and text values.")
        if _date_parse_issue(column, frame[column]):
            warnings.append(f"Column '{column}' looks like a date/time field but parsing is inconsistent.")
        if _has_outliers(frame[column]):
            warnings.append(f"Column '{column}' contains statistical outliers.")
        if _is_skewed(frame[column]):
            warnings.append(f"Column '{column}' has a skewed distribution.")
        if _is_highly_imbalanced(frame[column]):
            warnings.append(f"Column '{column}' is highly imbalanced.")
        risks = _risk_flags(column, frame[column])
        if risks:
            warnings.append(f"Column '{column}' may contain sensitive data: {', '.join(risks)}.")
    return warnings


def _file_level_warnings(path: Path) -> list[str]:
    warnings: list[str] = []
    try:
        raw = path.read_bytes()
    except OSError:
        return ["Dataset file could not be reread for file-level validation."]
    if not raw:
        return warnings
    text = ""
    selected_encoding = ""
    for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin1"):
        try:
            text = raw.decode(encoding)
            selected_encoding = encoding
            break
        except UnicodeDecodeError:
            continue
    if not text:
        warnings.append("Unicode decoding required a fallback encoding.")
        return warnings
    if selected_encoding in {"cp1252", "latin1"}:
        warnings.append("Unicode decoding required a fallback encoding.")
    lines = text.splitlines()
    if any(not line.strip() for line in lines):
        warnings.append("Blank rows were detected and skipped during parsing.")
    has_crlf = b"\r\n" in raw
    has_lf = b"\n" in raw.replace(b"\r\n", b"")
    has_cr = b"\r" in raw.replace(b"\r\n", b"")
    if sum([has_crlf, has_lf, has_cr]) > 1:
        warnings.append("Mixed line endings were detected.")
    return warnings


def _has_hidden_characters(value: str) -> bool:
    return any(ord(character) < 32 or character in {"\ufeff", "\u200b", "\u200c", "\u200d"} for character in value)


def _has_special_header_characters(value: str) -> bool:
    return bool(re.search(r"[^A-Za-z0-9_ .-]", value))


def _has_extra_value_spaces(series: pd.Series) -> bool:
    if pd.api.types.is_numeric_dtype(series):
        return False
    sample = series.dropna().astype(str)
    if sample.empty:
        return False
    return bool((sample != sample.str.strip()).mean() >= 0.1)


def _has_case_inconsistency(series: pd.Series) -> bool:
    if pd.api.types.is_numeric_dtype(series):
        return False
    clean = series.dropna().astype(str).str.strip()
    if len(clean) < 6:
        return False
    lowered = clean.str.lower()
    return clean.nunique() > lowered.nunique()


def _has_mixed_data(series: pd.Series) -> bool:
    if pd.api.types.is_numeric_dtype(series):
        return False
    sample = series.dropna().astype(str).str.strip()
    if len(sample) < 8:
        return False
    numeric_ratio = pd.to_numeric(sample, errors="coerce").notna().mean()
    return 0.15 <= numeric_ratio <= 0.85


def _date_parse_issue(column: str, series: pd.Series) -> bool:
    normalized = column.strip().lower()
    if not any(token in normalized for token in ("date", "time", "created", "updated", "signup")):
        return False
    if pd.api.types.is_datetime64_any_dtype(series):
        return False
    sample = series.dropna().astype(str)
    if len(sample) < 5:
        return False
    parsed_ratio = pd.to_datetime(sample, errors="coerce").notna().mean()
    return 0.15 <= parsed_ratio < 0.8


def _has_outliers(series: pd.Series) -> bool:
    if not pd.api.types.is_numeric_dtype(series):
        return False
    clean = series.dropna()
    if len(clean) < 20:
        return False
    q1 = clean.quantile(0.25)
    q3 = clean.quantile(0.75)
    iqr = q3 - q1
    if not iqr:
        return False
    outlier_ratio = ((clean < q1 - 1.5 * iqr) | (clean > q3 + 1.5 * iqr)).mean()
    return outlier_ratio >= 0.08


def _is_skewed(series: pd.Series) -> bool:
    if not pd.api.types.is_numeric_dtype(series):
        return False
    clean = series.dropna()
    if len(clean) < 20 or clean.nunique() < 5:
        return False
    return abs(float(clean.skew())) >= 2.5


def _is_highly_imbalanced(series: pd.Series) -> bool:
    clean = series.dropna()
    if len(clean) < 20:
        return False
    unique_count = clean.nunique()
    if unique_count < 2 or unique_count > 20:
        return False
    top_share = clean.value_counts(normalize=True).iloc[0]
    return float(top_share) >= 0.9


def _column_profile(frame: pd.DataFrame, column: str) -> dict[str, Any]:
    series = frame[column]
    is_numeric = pd.api.types.is_numeric_dtype(series)
    role_hint = _role_hint(column, series)
    profile: dict[str, Any] = {
        "name": column,
        "dtype": str(series.dtype),
        "type": "numeric" if is_numeric else "categorical",
        "missing": int(series.isna().sum()),
        "missing_percent": round(float(series.isna().mean() * 100), 2),
        "unique": int(series.nunique(dropna=True)),
        "role_hint": role_hint,
        "risk_flags": _risk_flags(column, series),
    }
    if is_numeric:
        profile["stats"] = {
            "min": _safe_float(series.min()),
            "max": _safe_float(series.max()),
            "mean": _safe_float(series.mean()),
            "median": _safe_float(series.median()),
        }
    else:
        profile["top_values"] = _top_values(series)
    return profile


def _role_hint(column: str, series: pd.Series) -> str:
    normalized = column.strip().lower()
    if normalized in ID_COLUMN_HINTS or normalized.endswith("_id"):
        return "likely_id"
    if pd.api.types.is_datetime64_any_dtype(series):
        return "datetime"
    if pd.api.types.is_numeric_dtype(series):
        return "numeric"
    return "categorical_or_text"


def _risk_flags(column: str, series: pd.Series) -> list[str]:
    normalized = column.strip().lower()
    flags: list[str] = []
    if any(hint in normalized for hint in PII_COLUMN_HINTS):
        flags.append("pii_name_hint")
    if not pd.api.types.is_numeric_dtype(series):
        sample = series.dropna().astype(str).head(100)
        if sample.str.contains(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", regex=True).any():
            flags.append("email_pattern")
        if sample.str.contains(r"\+?\d[\d\s().-]{7,}\d", regex=True).any():
            flags.append("phone_pattern")
    return flags


def _suggest_ignored_columns(features: pd.DataFrame) -> list[str]:
    ignored: list[str] = []
    for column in features.columns:
        normalized = column.strip().lower()
        unique_ratio = features[column].nunique(dropna=True) / max(len(features), 1)
        if normalized in ID_COLUMN_HINTS or normalized.endswith("_id") or unique_ratio > 0.98:
            ignored.append(column)
    return ignored


def _build_charts(frame: pd.DataFrame) -> dict[str, Any]:
    charts: dict[str, Any] = {"columns": {}, "correlations": [], "missingness": [], "boxplots": []}
    for column in frame.columns[:24]:
        series = frame[column]
        if pd.api.types.is_numeric_dtype(series):
            clean = series.dropna()
            counts, bins = np.histogram(clean, bins=min(10, max(3, series.nunique())))
            charts["columns"][column] = {
                "type": "histogram",
                "bins": [_safe_float(value) for value in bins.tolist()],
                "counts": [int(value) for value in counts.tolist()],
            }
            if not clean.empty:
                q1 = float(clean.quantile(0.25))
                q3 = float(clean.quantile(0.75))
                iqr = q3 - q1
                low_fence = q1 - 1.5 * iqr
                high_fence = q3 + 1.5 * iqr
                charts["boxplots"].append(
                    {
                        "label": column,
                        "min": _safe_float(clean.min()),
                        "q1": _safe_float(q1),
                        "median": _safe_float(clean.median()),
                        "q3": _safe_float(q3),
                        "max": _safe_float(clean.max()),
                        "mean": _safe_float(clean.mean()),
                        "outliers": int(((clean < low_fence) | (clean > high_fence)).sum()),
                    }
                )
        else:
            charts["columns"][column] = {"type": "bar", "values": _top_values(series)}
        charts["missingness"].append(
            {
                "label": column,
                "count": int(series.isna().sum()),
                "percent": round(float(series.isna().mean() * 100), 2),
            }
        )
    numeric = frame.select_dtypes(include=[np.number])
    if numeric.shape[1] >= 2:
        corr = numeric.corr(numeric_only=True).fillna(0)
        for left in corr.columns[:12]:
            for right in corr.columns[:12]:
                charts["correlations"].append(
                    {
                        "x": str(left),
                        "y": str(right),
                        "value": round(float(corr.loc[left, right]), 4),
                    }
                )
    return charts


def _top_values(series: pd.Series) -> list[dict[str, Any]]:
    counts = series.fillna("(missing)").astype(str).value_counts().head(10)
    return [{"label": str(label), "count": int(count)} for label, count in counts.items()]


def _safe_float(value: Any) -> float | None:
    if pd.isna(value):
        return None
    return float(value)


def _jsonable(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(key): _jsonable(inner) for key, inner in value.items()}
    if isinstance(value, list):
        return [_jsonable(inner) for inner in value]
    if isinstance(value, tuple):
        return [_jsonable(inner) for inner in value]
    if isinstance(value, np.generic):
        return value.item()
    if isinstance(value, float) and (math.isnan(value) or math.isinf(value)):
        return None
    return value


def _write_json(path: Path, payload: dict[str, Any]) -> None:
    path.write_text(json.dumps(_jsonable(payload), indent=2), encoding="utf-8")
