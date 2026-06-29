from pathlib import Path

from app.automl import infer_task_type, predict, profile_dataset, train_model


ROOT = Path(__file__).resolve().parents[1]


def test_profile_dataset_returns_columns_and_charts():
    dataset = ROOT / "sample_data" / "customer_churn.csv"

    profile = profile_dataset(dataset, "sample")

    assert profile.row_count == 40
    assert profile.column_count == 8
    assert any(column["name"] == "churn" for column in profile.columns)
    assert "age" in profile.charts["columns"]
    assert profile.preview_rows
    assert "correlations" in profile.charts
    assert any(row["label"] == "age" for row in profile.charts["boxplots"])


def test_profile_flags_sensitive_columns(tmp_path):
    dataset = tmp_path / "pii.csv"
    dataset.write_text(
        "email,age,target\n"
        "a@example.com,22,yes\n"
        "b@example.com,35,no\n"
        "c@example.com,45,yes\n"
        "d@example.com,52,no\n"
        "e@example.com,31,yes\n"
        "f@example.com,27,no\n"
        "g@example.com,42,yes\n"
        "h@example.com,39,no\n"
        "i@example.com,29,yes\n"
        "j@example.com,48,no\n",
        encoding="utf-8",
    )

    profile = profile_dataset(dataset, "pii")

    email_column = next(column for column in profile.columns if column["name"] == "email")
    assert "email_pattern" in email_column["risk_flags"]
    assert any("sensitive data" in warning for warning in profile.warnings)


def test_infer_task_type_classification_and_regression():
    churn = profile_dataset(ROOT / "sample_data" / "customer_churn.csv", "sample")
    house = profile_dataset(ROOT / "sample_data" / "house_prices.csv", "sample")

    churn_target = next(column for column in churn.columns if column["name"] == "churn")
    price_target = next(column for column in house.columns if column["name"] == "price")

    assert churn_target["unique"] == 2
    assert price_target["unique"] == 20


def test_train_classification_and_predict(tmp_path):
    dataset = ROOT / "sample_data" / "customer_churn.csv"

    result = train_model(dataset, tmp_path, target_column="churn", task_type="auto", max_models=2)
    response = predict(
        tmp_path,
        result.model_id,
        [
            {
                "age": 24,
                "tenure_months": 4,
                "monthly_spend": 31.0,
                "contract_type": "monthly",
                "support_tickets": 4,
                "region": "west",
            }
        ],
    )

    assert result.task_type == "classification"
    assert result.endpoint == f"/api/models/{result.model_id}/predict"
    assert response["predictions"][0] in {"yes", "no"}


def test_balanced_training_runs_expanded_model_set(tmp_path):
    dataset = ROOT / "sample_data" / "customer_churn.csv"

    result = train_model(dataset, tmp_path, target_column="churn", task_type="auto")

    trained_models = {row["model"] for row in result.leaderboard}
    assert "Extra Trees" in trained_models
    assert "Histogram Gradient Boosting" in trained_models
    assert len(result.leaderboard) >= 6


def test_train_uses_ignored_columns(tmp_path):
    dataset = ROOT / "sample_data" / "customer_churn.csv"

    result = train_model(
        dataset,
        tmp_path,
        target_column="churn",
        task_type="auto",
        max_models=1,
        ignored_columns_override=["region", "support_tickets"],
    )

    assert "region" in result.report["summary"]["ignored_columns"]
    assert "support_tickets" in result.report["summary"]["ignored_columns"]


def test_train_regression_and_predict(tmp_path):
    dataset = ROOT / "sample_data" / "house_prices.csv"

    result = train_model(dataset, tmp_path, target_column="price", task_type="auto", max_models=2)
    response = predict(
        tmp_path,
        result.model_id,
        [
            {
                "size_sqft": 1500,
                "bedrooms": 3,
                "bathrooms": 2,
                "age_years": 18,
                "neighborhood": "standard",
                "garage": "yes",
            }
        ],
    )

    assert result.task_type == "regression"
    assert isinstance(response["predictions"][0], float)
