# AutoML Service

A local production-style AutoML service that lets a user upload a CSV dataset, choose a target column, train candidate models, inspect model artifacts, and call prediction API endpoints.

## What it does

- Upload and profile CSV datasets
- Show data quality warnings, column summaries, and simple chart data
- Auto-detect classification vs regression
- Train multiple scikit-learn model candidates
- Save model artifacts locally
- Return a local REST prediction endpoint
- Support single-record JSON prediction and batch CSV prediction
- Provide a browser batch prediction flow for downloading CSV predictions
- Show model detail views with metrics, input schema, endpoint links, and artifacts
- Provide generated model reports with metrics, leaderboard, and evaluation details
- Maintain a file-backed model registry
- Run training through background jobs with status and progress APIs
- Generate a model card for each trained model
- Expose health, model listing, report, model-card, prediction, and batch-prediction APIs
- Generate a per-model API key for secured prediction calls
- Record basic prediction monitoring: request count, errors, rows predicted, latency, and recent events
- Rotate model API keys without retraining
- Provide FastAPI OpenAPI docs at `/docs`

## Project layout

```text
app/
  automl.py          AutoML profiling, training, reports, prediction
  main.py            FastAPI app and API routes
  static/            Browser UI assets
  templates/         Browser UI
sample_data/         Example classification and regression datasets
tests/               Automated tests
data/                Uploaded datasets and trained model artifacts
```

## Setup

Use Python 3.12 or 3.13 for now. Python 3.14 may try to compile pandas/scikit-learn from source on Windows instead of installing prebuilt wheels.

```powershell
cd C:\YG\learning\AutoML
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

## Run

```powershell
uvicorn app.main:app --reload
```

Then open:

```text
http://127.0.0.1:8000
```

Try `sample_data\customer_churn.csv` with target column `churn`.

## Test

```powershell
pytest
```

## API examples

After training, the UI shows an endpoint like:

```text
http://127.0.0.1:8000/api/models/{model_id}/predict
```

Example request:

```json
{
  "records": [
    {
      "age": 24,
      "tenure_months": 4,
      "monthly_spend": 31.0,
      "contract_type": "monthly",
      "support_tickets": 4,
      "region": "west"
    }
  ]
}
```

Useful service endpoints:

```text
GET  /health
POST /api/training-jobs
GET  /api/training-jobs
GET  /api/training-jobs/{job_id}
GET  /api/models
GET  /api/models/{model_id}
GET  /api/models/{model_id}/predict
POST /api/models/{model_id}/predict
POST /api/models/{model_id}/batch-predict
GET  /api/models/{model_id}/report
GET  /api/models/{model_id}/model-card
GET  /api/models/{model_id}/monitoring
POST /api/models/{model_id}/api-key/rotate
```

Prediction and batch prediction require the model API key:

```text
X-API-Key: fml_...
```

## Current scope

This version is focused on tabular CSV classification and regression with a local file-backed model registry. Good next production steps are background training jobs, auth/API keys, model version promotion, Docker deployment, SHAP explanations, drift monitoring, and cloud storage for artifacts.
