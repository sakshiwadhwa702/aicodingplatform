import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE


def build_beginner_aws_ppt(out_paths):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

    BG = RGBColor(248, 250, 252)        # Clean light slate #F8FAFC
    NAVY = RGBColor(15, 23, 42)         # Deep slate #0F172A
    CARD = RGBColor(255, 255, 255)      # Crisp white card
    BORDER = RGBColor(203, 213, 225)    # Slate border
    PURPLE = RGBColor(111, 82, 230)     # Saturn Indigo #6F52E6
    BLUE = RGBColor(37, 99, 235)        # Azure #2563EB
    GREEN = RGBColor(16, 185, 129)      # Emerald #10B981
    AMBER = RGBColor(217, 119, 6)       # Amber #D97706
    TEXT = RGBColor(30, 41, 59)
    MUTED = RGBColor(100, 116, 139)

    blank = prs.slide_layouts[6]

    def add_bg(slide, dark=False):
        bg = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, 0, 0, prs.slide_width, prs.slide_height)
        bg.fill.solid()
        bg.fill.fore_color.rgb = NAVY if dark else BG
        bg.line.fill.background()

    def add_title(slide, tag, title, subtitle, dark=False):
        tb = slide.shapes.add_textbox(Inches(0.75), Inches(0.42), Inches(11.8), Inches(1.25))
        tf = tb.text_frame
        tf.word_wrap = True
        p0 = tf.paragraphs[0]
        p0.text = tag.upper()
        p0.font.size = Pt(11)
        p0.font.bold = True
        p0.font.color.rgb = RGBColor(167, 139, 250) if dark else PURPLE

        p1 = tf.add_paragraph()
        p1.text = title
        p1.font.size = Pt(27)
        p1.font.bold = True
        p1.font.color.rgb = RGBColor(255, 255, 255) if dark else NAVY

        p2 = tf.add_paragraph()
        p2.text = subtitle
        p2.font.size = Pt(13.5)
        p2.font.color.rgb = RGBColor(203, 213, 225) if dark else MUTED

    def add_card(slide, left, top, width, height, heading, bullets, accent=BLUE):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(left), Inches(top), Inches(width), Inches(height))
        shape.fill.solid()
        shape.fill.fore_color.rgb = CARD
        shape.line.color.rgb = BORDER
        shape.line.width = Pt(1.2)

        bar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(left), Inches(top + 0.14), Inches(0.08), Inches(0.38))
        bar.fill.solid()
        bar.fill.fore_color.rgb = accent
        bar.line.fill.background()

        tb = slide.shapes.add_textbox(Inches(left + 0.25), Inches(top + 0.14), Inches(width - 0.45), Inches(height - 0.28))
        tf = tb.text_frame
        tf.word_wrap = True
        p = tf.paragraphs[0]
        p.text = heading
        p.font.size = Pt(15.5)
        p.font.bold = True
        p.font.color.rgb = NAVY

        for b in bullets:
            pb = tf.add_paragraph()
            pb.text = f"• {b}"
            pb.font.size = Pt(12)
            pb.font.color.rgb = TEXT
            pb.space_before = Pt(5.5)

    # Slide 1: Full Platform + DevOps Architecture
    s1 = prs.slides.add_slide(blank)
    add_bg(s1, dark=True)
    add_title(
        s1,
        "Saturn.ai Beginner DevOps & AWS Cloud Guide",
        "Frontend + FastAPI Backend + Docker + Terraform + Ansible + CI/CD",
        "Plain-English guide to running Saturn.ai locally and automating AWS Cloud deployments",
        dark=True,
    )
    add_card(
        s1, 0.75, 2.2, 3.8, 4.4,
        "1. Application (Ports 3000 & 8000)",
        [
            "Next.js UI (:3000): Courses Hub, Monaco Editor, Mock Interview & GitHub Verify Modal.",
            "FastAPI Engine (:8000): Code Sandbox, AST Analyzer, Socratic Hints, Spoken Defense & Badges.",
            "Local DB: SQLite (saturn_dsa.db) — PostgreSQL in AWS.",
        ],
        accent=BLUE,
    )
    add_card(
        s1, 4.75, 2.2, 3.8, 4.4,
        "2. Containers (Docker)",
        [
            "Dockerfile.backend packages Python 3.12 + Node.js + seeded problems.",
            "Dockerfile.frontend builds Next.js production bundle.",
            "docker-compose.yml wires Postgres 16 + Backend + Frontend with /health checks.",
        ],
        accent=PURPLE,
    )
    add_card(
        s1, 8.75, 2.2, 3.8, 4.4,
        "3. Cloud IaC & CI/CD (AWS)",
        [
            "Terraform (infra/terraform/): Creates AWS EC2 Ubuntu VM, firewall rules & optional RDS DB.",
            "Ansible (infra/ansible/): Installs Docker, deploys containers & checks /health.",
            "GitHub Actions: Auto-tests pytest, builds Next.js & validates IaC on every push.",
        ],
        accent=GREEN,
    )

    # Slide 2: Inside backend/
    s2 = prs.slides.add_slide(blank)
    add_bg(s2)
    add_title(
        s2,
        "Inside the backend/ Folder",
        "What Each Python Module & Service Does",
        "Clean separation between API routes, database models, AST checks, code execution & AI",
    )
    add_card(
        s2, 0.75, 1.9, 5.8, 2.35,
        "main.py  —  API Gateway & Validation",
        [
            "Exposes /health, /api/problems, /api/execute, /api/mentor/hint, /api/defense/generate, /api/defense/evaluate, /api/badge/scan, /api/interview/start.",
            "Uses Pydantic v2 strict validation (HTTP 422 on invalid input) + global JSON error handler.",
        ],
        accent=BLUE,
    )
    add_card(
        s2, 6.8, 1.9, 5.8, 2.35,
        "db.py & seed_db.py  —  Database & Seeding",
        [
            "6 tables: problems, company_tags, submissions, defense_sessions, verification_badges, telemetry_events.",
            "Seeds 2,927 problems (DSA + 100-line ML/RAG Debug + AI Agents + System Design).",
        ],
        accent=PURPLE,
    )
    add_card(
        s2, 0.75, 4.5, 5.8, 2.35,
        "services/runner.py & ast_analyzer.py",
        [
            "Runs Python/JS/TS in isolated subprocesses + pytest ML/RAG assertions.",
            "Extracts AST functions, line ranges, loop nesting & computes SLS (0-1000).",
        ],
        accent=GREEN,
    )
    add_card(
        s2, 6.8, 4.5, 5.8, 2.35,
        "services/gemini_service.py & badge_scanner.py",
        [
            "Uses gemini-2.5-flash (when GEMINI_API_KEY set) with automatic offline fallback.",
            "Scans ANY public GitHub repo via REST API or zipball & mints SHA-256 SVG badges.",
        ],
        accent=AMBER,
    )

    # Slide 3: Local Execution
    s3 = prs.slides.add_slide(blank)
    add_bg(s3)
    add_title(
        s3,
        "Running Locally in Seconds",
        "How to Start, Test & Smoke-Check Saturn.ai",
        "Two simple commands or one double-click via start_saturn.bat",
    )
    add_card(
        s3, 0.75, 1.95, 5.8, 4.7,
        "One-Click Launch & Smoke Test",
        [
            "1. Seed DB (already done): python backend/seed_db.py",
            "2. Start Backend: cd backend && python -m uvicorn main:app --port 8000",
            "3. Start Frontend: npm run start (port 3000) — OR run start_saturn.bat!",
            "4. Run live endpoint smoke check: python backend/smoke_test.py",
            "5. Run full test suite: python -m pytest backend/tests -v",
        ],
        accent=GREEN,
    )
    add_card(
        s3, 6.8, 1.95, 5.8, 4.7,
        "Environment Variables (.env)",
        [
            "Copy .env.example to .env.",
            "DATABASE_URL: Leave empty locally (uses SQLite), set postgresql+psycopg2://... in cloud.",
            "GEMINI_API_KEY: Free key from aistudio.google.com enables Gemini 2.5 Flash mentoring & grading.",
            "GITHUB_TOKEN: Optional PAT for private repos or higher GitHub API quota.",
            "Note: Without keys, deterministic AST + rubric fallback keeps all features working!",
        ],
        accent=BLUE,
    )

    # Slide 4: Docker & Docker Compose
    s4 = prs.slides.add_slide(blank)
    add_bg(s4)
    add_title(
        s4,
        "DevOps Pillar 1 — Containerization",
        "Docker & Docker Compose (docker-compose.yml)",
        "Run PostgreSQL + FastAPI + Next.js identically on any laptop or AWS server",
    )
    add_card(
        s4, 0.75, 1.95, 3.8, 4.7,
        "Dockerfile.backend",
        [
            "Multi-stage Python 3.12-slim build.",
            "Installs dependencies cleanly, includes Node.js 20 for JS/TS runner & seeds DB.",
            "Built-in HEALTHCHECK polling /health every 30s.",
        ],
        accent=BLUE,
    )
    add_card(
        s4, 4.75, 1.95, 3.8, 4.7,
        "Dockerfile.frontend",
        [
            "Multi-stage Node 20-alpine build.",
            "Compiles Next.js production bundle (npm run build) cleanly with zero dev bloat.",
            "Exposes port 3000 with automated health check.",
        ],
        accent=PURPLE,
    )
    add_card(
        s4, 8.75, 1.95, 3.8, 4.7,
        "One-Command Stack",
        [
            "Run: docker compose up --build -d",
            "Starts 3 containers: saturn-postgres, saturn-backend (:8000), saturn-frontend (:3000).",
            "Backend waits automatically until Postgres passes pg_isready!",
        ],
        accent=GREEN,
    )

    # Slide 5: Terraform on AWS
    s5 = prs.slides.add_slide(blank)
    add_bg(s5)
    add_title(
        s5,
        "DevOps Pillar 2 — Infrastructure as Code",
        "Terraform (infra/terraform/) — Build Your AWS Cloud With Code",
        "Instead of clicking 20 screens in AWS Console, Terraform creates your server safely in 1 command",
    )
    add_card(
        s5, 0.75, 1.95, 5.8, 4.7,
        "What infra/terraform/main.tf Provisions",
        [
            "AWS Security Group (saturn-ai-sg): Opens ports 22 (SSH), 80, 3000 (Next.js), and 8000 (FastAPI).",
            "AWS EC2 Ubuntu 22.04 Server: Auto-installs Docker & Docker Compose on first boot.",
            "Optional AWS RDS PostgreSQL 16: Set enable_rds = true in terraform.tfvars for managed DB.",
            "Outputs public IPv4, Frontend URL & Backend /health URL automatically.",
        ],
        accent=PURPLE,
    )
    add_card(
        s5, 6.8, 1.95, 5.8, 4.7,
        "Beginner Terraform Commands",
        [
            "1. Install AWS CLI + Terraform and run `aws configure` with your AWS keys.",
            "2. cd infra/terraform",
            "3. Copy terraform.tfvars.example -> terraform.tfvars (set ec2_key_name).",
            "4. terraform init",
            "5. terraform plan  (preview AWS resources)",
            "6. terraform apply (creates AWS server in ~60 seconds!)",
        ],
        accent=BLUE,
    )

    # Slide 6: Ansible Automation
    s6 = prs.slides.add_slide(blank)
    add_bg(s6)
    add_title(
        s6,
        "DevOps Pillar 3 — Configuration & Deployment Automation",
        "Ansible (infra/ansible/deploy.yml)",
        "Terraform creates the AWS server; Ansible logs in over SSH and deploys Saturn.ai automatically",
    )
    add_card(
        s6, 0.75, 1.95, 5.8, 4.7,
        "What deploy.yml Automates Step-by-Step",
        [
            "Step 1: Installs Docker, Docker Compose v2 & Git on Ubuntu.",
            "Step 2: Clones/pulls your GitHub repo into /opt/saturn-ai.",
            "Step 3: Generates .env securely from environment variables.",
            "Step 4: Runs `docker compose up -d --build`.",
            "Step 5: Polls http://127.0.0.1:8000/health and :3000/ until HTTP 200 OK!",
        ],
        accent=GREEN,
    )
    add_card(
        s6, 6.8, 1.95, 5.8, 4.7,
        "How to Run Ansible Deployment",
        [
            "1. Copy infra/ansible/inventory.ini.example -> infra/ansible/inventory.ini.",
            "2. Paste the EC2 public IP printed by `terraform output -raw server_public_ip`.",
            "3. Run: ansible-playbook -i infra/ansible/inventory.ini infra/ansible/deploy.yml",
            "Idempotent: Re-run anytime after pushing updates — zero manual server login needed!",
        ],
        accent=AMBER,
    )

    # Slide 7: GitHub Actions CI/CD
    s7 = prs.slides.add_slide(blank)
    add_bg(s7)
    add_title(
        s7,
        "DevOps Pillar 4 — Continuous Integration & Deployment",
        "GitHub Actions (.github/workflows/ci-cd.yml)",
        "Every push to GitHub tests your code, validates IaC, builds Docker images & can trigger Ansible",
    )
    add_card(
        s7, 0.75, 1.95, 5.8, 4.7,
        "4 Automated Quality Gates",
        [
            "Job 1 (backend-tests): Seeds DB & runs all 13 pytest tests.",
            "Job 2 (frontend-build): Verifies TypeScript types & builds Next.js.",
            "Job 3 (infra-validate): Runs `terraform validate` + `terraform fmt -check` + `ansible-playbook --syntax-check`.",
            "Job 4 (docker-build): Validates `docker-compose.yml` & builds both Docker images.",
        ],
        accent=PURPLE,
    )
    add_card(
        s7, 6.8, 1.95, 5.8, 4.7,
        "Optional Auto-Deploy to AWS",
        [
            "Job 5 (deploy-aws) runs automatically on `main` if you add GitHub Secrets:",
            "  • AWS_HOST_IP (from Terraform output)",
            "  • AWS_SSH_PRIVATE_KEY (your EC2 .pem key)",
            "  • Repository Variable: ENABLE_AWS_DEPLOY=true",
            "Alternately use aws-deploy/apprunner.yaml for serverless AWS App Runner.",
        ],
        accent=BLUE,
    )

    # Slide 8: End-to-End Launch Checklist
    s8 = prs.slides.add_slide(blank)
    add_bg(s8, dark=True)
    add_title(
        s8,
        "Quick Reference Checklist",
        "Your Complete Workflow: GitHub -> CI/CD -> Terraform -> Ansible -> AWS",
        "Everything in the repository is wired and tested — just connect your personal GitHub & AWS accounts",
        dark=True,
    )
    add_card(
        s8, 0.75, 2.0, 11.8, 4.75,
        "5 Commands From Laptop to Live Cloud",
        [
            "1. Push code to your GitHub repo (`git push -u origin main`) -> GitHub Actions tests everything green.",
            "2. Run Terraform (`cd infra/terraform && terraform init && terraform apply`) -> provisions AWS EC2 + Firewall + optional RDS.",
            "3. Run Ansible (`ansible-playbook -i infra/ansible/inventory.ini infra/ansible/deploy.yml`) -> starts Docker stack on EC2.",
            "4. Open http://<EC2_PUBLIC_IP>:3000 for Saturn.ai UI and :8000/health for API monitoring.",
            "5. Optional: Add GEMINI_API_KEY in .env for Gemini 2.5 Flash spoken defense & Socratic mentoring.",
        ],
        accent=GREEN,
    )

    for path in out_paths:
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        prs.save(path)
        print(f"Saved PPTX ({len(prs.slides)} slides): {path}")


if __name__ == "__main__":
    build_beginner_aws_ppt([
        "SaturnAI_Backend_AWS_Guide.pptx",
        os.path.join("public", "SaturnAI_Backend_AWS_Guide.pptx"),
    ])
