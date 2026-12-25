# Beginner Guide: Deploying Saturn.ai to AWS Cloud

Note: Cloud hosting requires your own AWS account credentials. All Dockerfiles, health checks, and CI/CD pipelines are already prepared in this repository.

## Option 1: Easiest Beginner Path — AWS App Runner (No Server Management)
1. Push this project to your GitHub repository.
2. In the **AWS Console**, open **AWS RDS** and create a free-tier PostgreSQL database. Copy the connection string:
   `postgresql+psycopg2://<user>:<password>@<rds-endpoint>:5432/saturn_ai`
3. Open **AWS App Runner** -> **Create service** -> **Container registry (ECR)** or **Source code repository**:
   - **Backend Service** (`Dockerfile.backend` or `aws-deploy/apprunner.yaml`, port `8000`, health check `/health`)
   - **Frontend Service** (`Dockerfile.frontend`, port `3000`, set `SATURN_FASTAPI_URL` to your Backend App Runner HTTPS URL)
4. Add environment variables in AWS App Runner:
   - `DATABASE_URL` = your RDS PostgreSQL URL
   - `GEMINI_API_KEY` = optional Gemini API key (`AIza...`)
   - `GITHUB_TOKEN` = optional GitHub Personal Access Token (`ghp_...`)

## Option 2: Automated Error Catching via GitHub Actions
Every push to `main` triggers `.github/workflows/ci-cd.yml`:
1. Runs `python -m pytest backend/tests -v`
2. Runs `npm run build`
3. Validates `docker compose config` and builds both Docker images (`Dockerfile.backend` & `Dockerfile.frontend`).
