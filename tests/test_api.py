from io import BytesIO
from pathlib import Path
from time import sleep
import zipfile

from fastapi.testclient import TestClient

from app import main


ROOT = Path(__file__).resolve().parents[1]


def test_upload_train_predict_api(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    job_dir = tmp_path / "jobs"
    job_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)
    monkeypatch.setattr(main, "JOB_STORE", main.JobStore(job_dir))
    monkeypatch.setattr(main, "AUDIT_LOG", tmp_path / "audit.jsonl")

    client = TestClient(main.app)
    dataset = ROOT / "sample_data" / "customer_churn.csv"

    with dataset.open("rb") as file:
        upload_response = client.post("/api/datasets", files={"file": ("customer_churn.csv", file, "text/csv")})

    assert upload_response.status_code == 200
    dataset_id = upload_response.json()["dataset_id"]

    initial_journey_response = client.get(f"/api/journey-state?dataset_id={dataset_id}")
    assert initial_journey_response.status_code == 200
    assert initial_journey_response.json()["visited_screens"] == ["data"]

    profile_journey_response = client.patch(
        "/api/journey-state",
        json={"dataset_id": dataset_id, "visited_screens": ["profile", "prepare"], "last_screen": "prepare"},
    )
    assert profile_journey_response.status_code == 200
    assert "profile" in profile_journey_response.json()["visited_screens"]

    train_response = client.post(
        "/api/train",
        data={
            "dataset_id": dataset_id,
            "target_column": "churn",
            "task_type": "auto",
            "optimization_goal": "speed",
            "max_models": "2",
            "model_families": '["linear","ensemble"]',
        },
    )

    assert train_response.status_code == 200
    model = train_response.json()

    training_journey_response = client.get(f"/api/journey-state?dataset_id={dataset_id}&model_id={model['model_id']}")
    assert training_journey_response.status_code == 200
    assert "train" in training_journey_response.json()["visited_screens"]
    assert "evaluate" in training_journey_response.json()["visited_screens"]

    predict_response = client.post(
        model["endpoint"],
        headers={"X-API-Key": model["api_key"]},
        json={
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ]
        },
    )

    assert predict_response.status_code == 200
    assert len(predict_response.json()["predictions"]) == 1
    assert predict_response.json()["explanations"]

    prediction_journey_response = client.get(f"/api/journey-state?dataset_id={dataset_id}&model_id={model['model_id']}")
    assert prediction_journey_response.status_code == 200
    assert prediction_journey_response.json()["endpoint_tested"] is True

    unauthorized_response = client.post(
        model["endpoint"],
        json={
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ]
        },
    )
    assert unauthorized_response.status_code == 401

    info_response = client.get(model["endpoint"])

    assert info_response.status_code == 200
    assert info_response.json()["method"] == "POST"
    assert "required_feature_columns" in info_response.json()
    assert "input_schema" in info_response.json()
    assert "python_example" in info_response.json()
    assert "javascript_example" in info_response.json()

    test_case_response = client.post(
        f"/api/models/{model['model_id']}/test-cases",
        json={
            "name": "Happy path",
            "kind": "normal",
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ],
            "expected_outcome": "success",
        },
    )
    assert test_case_response.status_code == 200
    case_id = test_case_response.json()["case_id"]

    test_cases_response = client.get(f"/api/models/{model['model_id']}/test-cases")
    assert test_cases_response.status_code == 200
    assert test_cases_response.json()["cases"][0]["case_id"] == case_id

    test_run_response = client.post(f"/api/models/{model['model_id']}/test-cases/run", json={})
    assert test_run_response.status_code == 200
    assert test_run_response.json()["summary"]["passed"] == 1

    tested_journey_response = client.get(f"/api/journey-state?dataset_id={dataset_id}&model_id={model['model_id']}")
    assert tested_journey_response.status_code == 200
    assert tested_journey_response.json()["test_suite_run"] is True

    models_response = client.get("/api/models")
    assert models_response.status_code == 200
    assert len(models_response.json()["models"]) == 1
    assert models_response.json()["models"][0]["stage"] == "staging"
    assert models_response.json()["models"][0]["approval_status"] == "not_requested"
    assert models_response.json()["models"][0]["project"]

    datasets_response = client.get("/api/datasets")
    assert datasets_response.status_code == 200
    assert datasets_response.json()["datasets"][0]["dataset_id"] == dataset_id

    projects_response = client.get("/api/projects")
    assert projects_response.status_code == 200
    assert projects_response.json()["projects"]

    report_response = client.get(f"/api/models/{model['model_id']}/report")
    assert report_response.status_code == 200
    assert report_response.json()["metadata"]["model_id"] == model["model_id"]
    assert report_response.json()["report"]["explainability"]["feature_importance"]
    assert report_response.json()["report"]["training_config"]["model_families"] == ["linear", "ensemble"]

    compare_response = client.get(f"/api/models/compare?ids={model['model_id']}")
    assert compare_response.status_code == 200
    assert compare_response.json()["models"][0]["model_id"] == model["model_id"]
    assert compare_response.json()["models"][0]["approval_status"] == "not_requested"
    assert compare_response.json()["models"][0]["endpoint"] == model["endpoint"]
    assert compare_response.json()["models"][0]["dataset_quality"] is not None
    assert compare_response.json()["models"][0]["project"]

    model_card_response = client.get(f"/api/models/{model['model_id']}/model-card")
    assert model_card_response.status_code == 200
    assert "Model Card" in model_card_response.text

    blocked_production_response = client.patch(
        f"/api/models/{model['model_id']}/lifecycle",
        json={"stage": "production"},
    )
    assert blocked_production_response.status_code == 400
    assert "approved model review" in blocked_production_response.json()["detail"]

    request_approval_response = client.patch(
        f"/api/models/{model['model_id']}/approval",
        json={
            "action": "request",
            "reviewer": "Nora Patel",
            "notes": "Ready for owner review.",
            "checklist": {
                "data_reviewed": True,
                "metric_accepted": True,
                "tests_passed": True,
                "monitoring_ready": True,
            },
        },
    )
    assert request_approval_response.status_code == 200
    assert request_approval_response.json()["approval"]["status"] == "pending"

    approve_response = client.patch(
        f"/api/models/{model['model_id']}/approval",
        json={
            "action": "approve",
            "reviewer": "Nora Patel",
            "notes": "Approved for production promotion.",
            "checklist": {
                "data_reviewed": True,
                "metric_accepted": True,
                "tests_passed": True,
                "monitoring_ready": True,
            },
        },
    )
    assert approve_response.status_code == 200
    assert approve_response.json()["approval"]["status"] == "approved"

    production_response = client.patch(
        f"/api/models/{model['model_id']}/lifecycle",
        json={"stage": "production", "notes": "Approved release"},
    )
    assert production_response.status_code == 200
    assert production_response.json()["stage"] == "production"

    export_response = client.get(f"/api/models/{model['model_id']}/deployment-export")
    assert export_response.status_code == 200
    assert export_response.headers["content-type"] == "application/zip"
    with zipfile.ZipFile(BytesIO(export_response.content)) as archive:
        names = set(archive.namelist())
    assert {
        "README.md",
        "Dockerfile",
        "requirements.txt",
        "serve.py",
        "sample_request.json",
        "curl.txt",
        "python_client.py",
        "postman_collection.json",
        "model/metadata.json",
        "model/model_card.md",
        "model/model.joblib",
    }.issubset(names)

    released_models_response = client.get("/api/models")
    assert released_models_response.status_code == 200
    assert released_models_response.json()["models"][0]["stage"] == "production"
    assert released_models_response.json()["models"][0]["approval_status"] == "approved"

    batch_csv = (
        "age,tenure_months,monthly_spend,contract_type,support_tickets,region\n"
        "24,4,31.0,monthly,4,west\n"
        "48,35,92.6,annual,1,south\n"
    )
    batch_response = client.post(
        f"/api/models/{model['model_id']}/batch-predict",
        headers={"X-API-Key": model["api_key"]},
        files={"file": ("batch.csv", batch_csv.encode("utf-8"), "text/csv")},
    )
    assert batch_response.status_code == 200
    assert "prediction" in batch_response.text

    monitoring_response = client.get(f"/api/models/{model['model_id']}/monitoring")
    assert monitoring_response.status_code == 200
    monitoring = monitoring_response.json()
    assert monitoring["request_count"] >= 3
    assert monitoring["error_count"] >= 1
    assert "drift" in monitoring
    assert monitoring["test_run_count"] >= 1
    assert monitoring["prediction_distribution"]
    assert len(monitoring["latency_buckets"]) == 4
    assert monitoring["modelops"]["readiness_score"] >= 0
    assert monitoring["modelops"]["gates"]
    assert any(gate["key"] == "monitoring_baseline" for gate in monitoring["modelops"]["gates"])
    assert monitoring["modelops"]["baseline"]["request_count"] == monitoring["request_count"]

    logs_response = client.get(f"/api/models/{model['model_id']}/request-logs")
    assert logs_response.status_code == 200
    assert logs_response.json()["events"]
    assert any(event["mode"] == "test" for event in logs_response.json()["events"])

    traffic_response = client.patch(
        f"/api/models/{model['model_id']}/traffic-policy",
        json={"rate_limit_per_minute": 200},
    )
    assert traffic_response.status_code == 200
    assert traffic_response.json()["rate_limit_per_minute"] == 200

    audit_response = client.get("/api/audit-logs")
    assert audit_response.status_code == 200
    actions = {event["action"] for event in audit_response.json()["events"]}
    assert "dataset_uploaded" in actions
    assert "training_job_created" in actions or "prediction_served" in actions

    rotate_response = client.post(f"/api/models/{model['model_id']}/api-key/rotate")
    assert rotate_response.status_code == 200
    new_key = rotate_response.json()["api_key"]
    assert new_key != model["api_key"]

    old_key_response = client.post(
        model["endpoint"],
        headers={"X-API-Key": model["api_key"]},
        json={
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ]
        },
    )
    assert old_key_response.status_code == 401

    new_key_response = client.post(
        model["endpoint"],
        headers={"X-API-Key": new_key},
        json={
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ]
        },
    )
    assert new_key_response.status_code == 200

    lifecycle_response = client.patch(
        f"/api/models/{model['model_id']}/lifecycle",
        json={"stage": "paused", "notes": "Temporarily disabled", "tags": ["test", "paused"]},
    )
    assert lifecycle_response.status_code == 200
    assert lifecycle_response.json()["stage"] == "paused"

    paused_response = client.post(
        model["endpoint"],
        headers={"X-API-Key": new_key},
        json={
            "records": [
                {
                    "age": 24,
                    "tenure_months": 4,
                    "monthly_spend": 31.0,
                    "contract_type": "monthly",
                    "support_tickets": 4,
                    "region": "west",
                }
            ]
        },
    )
    assert paused_response.status_code == 401


def test_upload_dataset_intake_guardrails(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    job_dir = tmp_path / "jobs"
    job_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)
    monkeypatch.setattr(main, "JOB_STORE", main.JobStore(job_dir))
    monkeypatch.setattr(main, "AUDIT_LOG", tmp_path / "audit.jsonl")

    client = TestClient(main.app)

    unsupported = client.post("/api/datasets", files={"file": ("dataset.txt", BytesIO(b"a,b\n1,2\n"), "text/plain")})
    assert unsupported.status_code == 400
    assert "Unsupported file extension" in unsupported.json()["detail"]

    excel = client.post("/api/datasets", files={"file": ("workbook.xlsx", BytesIO(b"not really excel"), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")})
    assert excel.status_code == 400
    assert "Excel files are not supported" in excel.json()["detail"]

    empty = client.post("/api/datasets", files={"file": ("empty.csv", BytesIO(b""), "text/csv")})
    assert empty.status_code == 400
    assert "Empty file upload" in empty.json()["detail"]

    corrupted = client.post("/api/datasets", files={"file": ("corrupted.csv", BytesIO(b"a,b\n1,\x00\n"), "text/csv")})
    assert corrupted.status_code == 400
    assert "corrupted" in corrupted.json()["detail"].lower()

    missing_header = client.post("/api/datasets", files={"file": ("no_header.csv", BytesIO(b"1,2\n3,4\n"), "text/csv")})
    assert missing_header.status_code == 400
    assert "header" in missing_header.json()["detail"].lower()

    semicolon = client.post("/api/datasets", files={"file": ("semicolon.csv", BytesIO(b"age;target\n20;yes\n25;no\n"), "text/csv")})
    assert semicolon.status_code == 200
    assert semicolon.json()["column_count"] == 2

    messy = client.post(
        "/api/datasets",
        files={
            "file": (
                "messy_headers.csv",
                " Name ,label,revenue($),note\u200b\n Alice ,YES,100,a\nalice,yes,105,b\n\n Bob ,NO,110,c\nbob,no,115,d\n Cara ,YES,120,e\ncara,yes,125,f\n".encode("utf-8"),
                "text/csv",
            )
        },
    )
    assert messy.status_code == 200
    warnings = " ".join(messy.json()["warnings"])
    assert "Blank rows" in warnings
    assert "Hidden characters" in warnings
    assert "special characters" in warnings
    assert "extra spaces" in warnings
    assert "case-inconsistent" in warnings

    monkeypatch.setattr(main, "MAX_UPLOAD_BYTES", 8)
    too_large = client.post("/api/datasets", files={"file": ("large.csv", BytesIO(b"age,target\n20,yes\n25,no\n"), "text/csv")})
    assert too_large.status_code == 413
    assert "File size limit exceeded" in too_large.json()["detail"]


def test_rejects_non_csv_upload(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)

    client = TestClient(main.app)
    response = client.post("/api/datasets", files={"file": ("notes.txt", b"hello", "text/plain")})

    assert response.status_code == 400


def test_loads_example_dataset(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)

    client = TestClient(main.app)
    response = client.post("/api/examples/churn")

    assert response.status_code == 200
    payload = response.json()
    assert payload["row_count"] == 40
    assert any(column["name"] == "churn" for column in payload["columns"])


def test_apply_dataset_fixes_creates_clean_version(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)
    monkeypatch.setattr(main, "AUDIT_LOG", tmp_path / "audit.jsonl")

    client = TestClient(main.app)
    csv_text = (
        "customer_id,signup_date,age,plan,target\n"
        "1,2024-01-03,24, monthly ,yes\n"
        "1,2024-01-03,24, monthly ,yes\n"
        "2,2024-02-07,,annual,no\n"
        "3,2024-03-08,41,,yes\n"
    )
    upload_response = client.post(
        "/api/datasets",
        files={"file": ("messy.csv", csv_text.encode("utf-8"), "text/csv")},
    )

    assert upload_response.status_code == 200
    dataset_id = upload_response.json()["dataset_id"]

    fix_response = client.post(
        f"/api/datasets/{dataset_id}/fixes",
        json={
            "target_column": "target",
            "drop_duplicates": True,
            "fill_missing": True,
            "convert_dates": True,
            "remove_id_columns": True,
            "normalize_text": True,
        },
    )

    assert fix_response.status_code == 200
    payload = fix_response.json()
    fixed = payload["dataset"]
    fixed_columns = {column["name"]: column for column in fixed["columns"]}
    assert payload["dataset_id"] != dataset_id
    assert fixed["row_count"] == 3
    assert "customer_id" not in fixed_columns
    assert "signup_date_year" in fixed_columns
    assert fixed_columns["age"]["missing"] == 0
    assert fixed_columns["plan"]["missing"] == 0
    assert payload["quality"]["after"] >= payload["quality"]["before"]
    assert payload["fixes"]["duplicate_rows_removed"] == 1

    lineage_response = client.get("/api/dataset-lineage")
    assert lineage_response.status_code == 200
    lineage = lineage_response.json()["lineage"]
    assert lineage[0]["dataset_id"] == dataset_id
    assert any(version["dataset_id"] == payload["dataset_id"] for version in lineage[0]["versions"])


def test_health_reports_dataset_and_model_counts(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    upload_dir.mkdir()
    model_dir.mkdir()
    job_dir = tmp_path / "jobs"
    job_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)
    monkeypatch.setattr(main, "JOB_STORE", main.JobStore(job_dir))

    client = TestClient(main.app)
    response = client.get("/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["models"] == 0


def test_training_job_completes_and_produces_model(tmp_path, monkeypatch):
    upload_dir = tmp_path / "uploads"
    model_dir = tmp_path / "models"
    job_dir = tmp_path / "jobs"
    upload_dir.mkdir()
    model_dir.mkdir()
    job_dir.mkdir()
    monkeypatch.setattr(main, "UPLOAD_DIR", upload_dir)
    monkeypatch.setattr(main, "MODEL_DIR", model_dir)
    monkeypatch.setattr(main, "JOB_STORE", main.JobStore(job_dir))

    client = TestClient(main.app)
    dataset = ROOT / "sample_data" / "customer_churn.csv"
    with dataset.open("rb") as file:
        upload_response = client.post("/api/datasets", files={"file": ("customer_churn.csv", file, "text/csv")})

    dataset_id = upload_response.json()["dataset_id"]
    job_response = client.post(
        "/api/training-jobs",
        data={
            "dataset_id": dataset_id,
            "target_column": "churn",
            "task_type": "auto",
            "optimization_goal": "speed",
        },
    )

    assert job_response.status_code == 200
    job_id = job_response.json()["job_id"]

    job = None
    for _ in range(30):
        poll_response = client.get(f"/api/training-jobs/{job_id}")
        assert poll_response.status_code == 200
        job = poll_response.json()
        if job["status"] in {"completed", "failed"}:
            break
        sleep(0.2)

    assert job is not None
    assert job["status"] == "completed"
    assert job["result"]["model_id"]
    model_id = job["result"]["model_id"]

    jobs_response = client.get("/api/training-jobs")
    assert jobs_response.status_code == 200
    assert any(item["job_id"] == job_id for item in jobs_response.json()["jobs"])

    experiments_response = client.get("/api/experiments")
    assert experiments_response.status_code == 200
    experiment = experiments_response.json()["experiments"][0]
    assert experiment["dataset_id"] == dataset_id
    assert experiment["dataset_version"] == "original"
    assert experiment["dataset_rows"] == 40
    assert experiment["is_recommended"] is True

    retrain_response = client.post(
        f"/api/models/{model_id}/retrain",
        json={"dataset_id": dataset_id, "reason": "test_retrain"},
    )
    assert retrain_response.status_code == 200
    retrain_job = retrain_response.json()
    assert retrain_job["request"]["parent_model_id"] == model_id
    assert retrain_job["request"]["dataset_id"] == dataset_id
    assert retrain_job["request"]["target_column"] == "churn"
    assert retrain_job["request"]["retrain_reason"] == "test_retrain"
