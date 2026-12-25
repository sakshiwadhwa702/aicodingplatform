# Saturn.ai Operations Runbook

## 1. Local Development Startup

### Backend (FastAPI + SQLite/PostgreSQL)
```bash
pip install -r backend/requirements.txt
python backend/seed_all.py
cd backend && python -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
Health check: `curl http://127.0.0.1:8000/health`

### Frontend (Next.js App Router)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

---

## 2. Docker Compose Startup (PostgreSQL + FastAPI + Next.js)
1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (optional) and `GITHUB_TOKEN` (optional).
2. Build and launch all services:
   ```bash
   docker compose up --build -d
   ```
3. Verify health:
   - Backend: `http://localhost:8000/health`
   - Frontend: `http://localhost:3000`

---

## 3. Environment Variables
| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `DATABASE_URL` | No | `sqlite:///backend/saturn_dsa.db` | PostgreSQL DSN (e.g. `postgresql+psycopg2://saturn:pass@localhost:5432/saturn_ai`) |
| `GEMINI_API_KEY` | No | Deterministic AST fallback | Enables `gemini-2.5-flash` for `/api/mentor/hint` & `/api/badge/scan` |
| `OPENAI_API_KEY` | No | Disabled | Optional OpenAI mentor fallback |
| `GITHUB_TOKEN` | No | Unauthenticated GitHub API | Raises GitHub REST quota from 60 to 5,000 req/hr during repo badge scans |
| `SATURN_FASTAPI_URL` | No | `http://127.0.0.1:8000` | Server-side FastAPI target for Next.js API routes (`http://backend:8000` in Docker) |

---

## 4. Infrastructure as Code (Terraform + Ansible + AWS)
- **Terraform (`infra/terraform/`)**:
  ```bash
  cd infra/terraform
  cp terraform.tfvars.example terraform.tfvars
  terraform init
  terraform plan
  terraform apply
  ```
- **Ansible (`infra/ansible/`)**:
  ```bash
  cd infra/ansible
  cp inventory.ini.example inventory.ini   # Put EC2 public_ip from Terraform output
  ansible-playbook -i inventory.ini deploy.yml
  ```
- **GitHub Actions CI/CD**: `.github/workflows/ci-cd.yml` runs `pytest`, `npm run build`, Terraform validation, Ansible syntax checks, and Docker multi-stage image builds on every push.

---

## 5. Troubleshooting
- **CORS Errors**: `backend/main.py` allows `*` by default for local dev. In strict production, set explicit origins in `CORSMiddleware`.
- **Database Schema / Empty Problem Bank**: Run `python backend/seed_all.py` (or `seed_all(force=True)` if schema changed). In Docker Compose, `Dockerfile.backend` seeds automatically, and PostgreSQL tables auto-create on FastAPI startup via `ensure_db_ready()`.
- **Gemini API Quotas / Missing Key**: If `GEMINI_API_KEY` is unset or rate-limited (`429`), `/api/mentor/hint` and `/api/badge/scan` automatically fall back to deterministic Python AST + rubric grading without crashing.
- **GitHub API 403 Rate Limit**: Set `GITHUB_TOKEN` in `.env` or paste a PAT inside the GitHub Badge modal. Offline/rate-limited scans return a clearly labeled fallback estimate.
