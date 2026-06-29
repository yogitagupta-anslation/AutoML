# AutoML Service Product Plan

## Product Promise

Upload a dataset, choose what to predict, and receive a usable ML service: trained model, endpoint, prediction examples, model report, model card, and registry entry.

## Current Production-Oriented Capabilities

- Guided browser workflow: upload, explore, train, deploy
- CSV profiling with charts, missing-value checks, and target exploration
- Auto task detection for tabular classification and regression
- Automatic preprocessing and candidate model comparison
- Local model artifact storage
- Model registry exposed in UI and API
- Prediction endpoint and batch prediction endpoint
- Endpoint guide with input schema and example request body
- Model report endpoint
- Model card endpoint
- Health endpoint
- FastAPI OpenAPI docs
- Automated tests for upload, train, predict, registry, report, model card, examples, and health

## Product Principles

- Minimum required user input: dataset, target column, train action
- Clear outputs before technical depth: model quality, endpoint, example usage
- Every trained model should be discoverable later
- Every endpoint should explain how to call it
- Every model should have a report and model card

## Next Production Milestones

1. Background training jobs
   - Return a job ID immediately
   - Show progress and logs
   - Avoid blocking HTTP requests during training

2. Authentication and API keys
   - Protect training and prediction endpoints
   - Per-model API keys
   - Request limits

3. Model lifecycle management
   - Draft, deployed, archived states
   - Promote model versions
   - Roll back to previous model

4. Monitoring
   - Request count, latency, error rate
   - Prediction logs
   - Data drift checks

5. Explainability
   - Feature importance
   - Per-prediction explanation
   - SHAP charts for supported models

6. Deployment packaging
   - Dockerfile
   - Environment config
   - Artifact storage config
   - Cloud deployment guide

7. Dataset support
   - XLSX
   - Parquet
   - Database connectors
   - Larger file handling

## Current Boundary

This is now a production-style local service, not yet a hosted multi-user platform. The largest missing production pieces are authentication, background jobs, monitoring, and containerized deployment.
