# 🪐 Saturn.ai — Autonomous AI Career Engineering Platform

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2.5-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-FaceMesh-00897B?style=for-the-badge&logo=google)](https://developers.google.com/mediapipe)
[![FastAPI](https://img.shields.io/badge/FastAPI-Python_3.12-009688?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **Saturn.ai** is an enterprise-grade AI Career Engineering Platform designed to guide high-performing software engineers from coding practice to verifiable enterprise readiness. By unifying real-time industry intelligence, a dual-mode coding studio, venture incubation, and patent-worthy **biometric eye-gaze project defense**, Saturn.ai eliminates code plagiarism and replaces unverified resumes with **SHA-256 cryptographic proofs of skill**.

---

## 📑 Table of Contents

- [Key Architecture & The 6 Pillars](#-key-architecture--the-6-pillars)
- [Biometric Proctored AI Defense & Red Eye Computer Vision](#-biometric-proctored-ai-defense--red-eye-computer-vision)
- [The 2-Strike Automated Disqualification System](#-the-2-strike-automated-disqualification-system)
- [Datasets & Data Sources](#-datasets--data-sources)
- [Project Directory Structure](#-project-directory-structure)
- [Tech Stack](#-tech-stack)
- [Quick Start & Installation](#-quick-start--installation)
- [API & Route Reference](#-api--route-reference)
- [Presentation Materials](#-presentation-materials)
- [Author & Credits](#-author--credits)

---

## 🏛 Key Architecture & The 6 Pillars

```
                                  ┌──────────────────────────────┐
                                  │   SATURN.AI PLATFORM ENGINE   │
                                  └──────────────┬───────────────┘
                                                 │
         ┌───────────────────┬───────────────────┼───────────────────┬───────────────────┐
         ▼                   ▼                   ▼                   ▼                   ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ 1. Coding Studio│ │2. Live Radar Feed││3. Jobs Readiness│ │ 4. Launchpad    │ │ 5. Biometric    │
│  & Terminal     │ │ & Micro-Drills  │ │ & Gap Analyzer  │ │ Venture Incubator│ │  Proctor Defense│
└─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘
```

### 1. 💻 Developer Studio & Workspace
- **Dual Practice Modes**:
  - **DSA Practice Mode**: Curated algorithmic problems with automated test case execution, time/space complexity analysis, and multi-language support.
  - **Full-Stack Project Mode**: Multi-file repository explorer with directory tree navigation, code editor, and live systems debugging.
- **Embedded Monaco Editor**: Syntax highlighting, autocomplete, line diagnostics, and git integration.
- **Linux-Style Interactive Terminal**: Embedded bash terminal for running local scripts, migrations, and package installation.
- **Context-Aware AI Copilot**: Side console mentor providing hint-driven guidance without leaking direct solutions. Supports voice-driven technical brainstorming via Web Speech recognition.

### 2. 📡 Live Tech Radar & 5-Minute Micro-Challenges
- **Curated Intelligence Feed**: Real-time streams covering:
  - *AI/ML & Agents*: OpenAI Strict Structured Outputs, Gemini Live API updates.
  - *System Design & Infra*: Redis 8.0 Sliding Window Bloom Filters.
  - *Framework Releases*: Next.js 15 React 19 Server Actions security scopes.
  - *GitHub Trending*: High-velocity open source repositories and tools.
- **5-Minute Micro-Challenges**: Instantly converts any breaking tech news into a bite-sized coding challenge loaded directly into the Monaco editor with a 5-minute timer.
- **Market Relevance Index**: Calculates real-time skill alignment percentage (e.g., 92% High Relevance).

### 3. 🎯 Jobs & Readiness Engine
- **Automated Market Alignment Index**: Maps code fluency directly to active senior openings at companies like Stripe, Meta, and OpenAI.
- **Architectural Blind Spot Detector**: Pinpoints exact engineering gaps (e.g., distributed transactions or Redis locking) and prescribes targeted drills.
- **Direct Recruiter Pipeline**: Surfaces candidates in the Top 5% verified engineering pool directly to hiring teams.

### 4. 🚀 Startup Launchpad
- **YC-Style Architectural Blueprints**: Full-stack system designs for high-impact venture ideas using FastAPI, Next.js, Postgres, and Redis.
- **Investor Pitch Criteria**: TAM estimation, unit economics, and security invariants formatted for VC diligence (e.g., Peak XV / Sequoia).
- **48-Hour MVP Scaffolding**: One-click code exports to take an engineering prototype from idea to live deployment in under 48 hours.

### 5. 📊 Intelligence Analytics & Habit Mastery
- **Saturn Level Score (SLS: 885)**: Comprehensive metric synthesizing code complexity, velocity, and defense accuracy.
- **Productivity & Streak Tracker**: Tracks active streaks (12-Day Streak) and platform productivity score (68%).
- **Cosmic UI Theme**: High-end cosmic visual design featuring an interactive rotating 3D Earth, Saturn particle field, and luminous white light-emitting cards.

---

## 👁 Biometric Proctored AI Defense & Red Eye Computer Vision

The crown jewel of Saturn.ai is its browser-native, zero-download computer vision defense engine:

1. **Physical Webcam Integration**: Automatically starts the user's laptop camera (`navigator.mediaDevices.getUserMedia`) immediately upon opening the defense modal.
2. **MediaPipe FaceMesh & Iris Tracking**: Tracks iris centers (**Landmarks 468 & 473**) in real-time via WebAssembly.
3. **Glowing Red Eye Reticles**:
   - Overlays pulsing red pupil laser cores (`#EF4444`), concentric target rings, and corner crosshair brackets.
   - Displays real-time HUD coordinates `[L_PUPIL, R_PUPIL]` and 3D head yaw/pitch.
   - Projects a downward trajectory laser beam into the Monaco code viewer.
4. **Gaze Deflection Detection**:
   - If head turns away (> 22° yaw or > 18° pitch) for more than **3.5 seconds**, reticles pulse sharp crimson (`#FF0033`).
   - Status updates to `⚠ GAZE DEFLECTED` and **pauses the 90-second question timer**.
5. **The 6 Behavioral Restrictions**:
   - 👥 **Multiple Faces**: Flags secondary persons appearing in frame.
   - 👁️ **Gaze Deflection**: Flags looking off-screen for > 3.5s.
   - 🎙️ **Voice Detection**: Web Audio API analyser flags unauthorized speaking or whispers.
   - 🔀 **Tab Switching & Window Blur**: Page Visibility API flags leaving the Saturn.ai tab or opening external windows.
   - 📋 **Clipboard Guard**: Blocks instant paste operations (> 25 characters) to eliminate ChatGPT injection.
   - ⚡ **Robotic Typing**: Flags automated script cadence (< 12ms per keystroke).

---

## 🚫 The 2-Strike Automated Disqualification System

Saturn.ai implements a fair, automated 2-strike integrity protocol:

| Stage | Trigger | Action Taken |
| :--- | :--- | :--- |
| **Strike 1** | First violation (e.g., looking away or switching tabs) | • An amber modal interrupts the screen and freezes the timer.<br>• Warns candidate: *"Next violation will reduce productivity by 2%, terminate session, and lock out for 24 hours."*<br>• Candidate must click **"I Understand & Acknowledge (1 Strike Remaining)"** to resume. |
| **Strike 2** | Second violation | • **Immediate session termination** and candidate removal.<br>• Full-screen red alert: **`🚫 DEFENSE TERMINATED & DEFENSE LOCKED`**.<br>• **Productivity Penalty**: Deducts **-2.0%** from platform score (e.g., 68% ➔ 66%).<br>• **24-Hour Lockout Clock**: Real-time cooldown countdown (`23h : 59m : 59s`).<br>• Sidebar & dashboard buttons turn red: `🔒 Defense Locked (24h Cooldown)`.<br>• Full violation audit log recorded. |

---

## 📁 Datasets & Data Sources

All application datasets are structured in clean, maintainable TypeScript & Python files:

| Dataset | File Location | Description |
| :--- | :--- | :--- |
| **20-Question Defense & Code Anchors** | [`app/api/projects/proctored-scan/route.ts`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/api/projects/proctored-scan/route.ts#L28-L560) | 20 high-complexity questions across 4 Gates (Architecture, Security, DB, Concurrency) with code snippets and line references. |
| **Live Tech Radar Feed** | [`app/api/radar/feed/route.ts`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/api/radar/feed/route.ts) & [`app/components/TechRadarView.tsx`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/components/TechRadarView.tsx) | Curated news from OpenAI, Redis, Next.js, and GitHub Trending + 5-Minute Micro-Challenges. |
| **Job Postings & Salaries** | [`app/components/JobReadinessView.tsx`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/components/JobReadinessView.tsx#L33-L115) | Job listings from Razorpay, Sarvam.ai, Postman, Zepto with salary bands (`₹28L - ₹45L`) and skill match scores. |
| **Candidate Readiness & SLS** | [`app/api/candidates/readiness/[username]/route.ts`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/api/candidates/readiness/%5Busername%5D/route.ts) | Candidate metrics, SLS Score (885), 12-day streak, productivity score (68%), and authenticity score (98.4%). |
| **Startup Blueprints & YC Rubrics** | [`app/components/StartupLaunchpadView.tsx`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/components/StartupLaunchpadView.tsx#L30-L75) | YC review rubrics, VC cold pitch emails (Sequoia / Peak XV), and system architecture templates. |
| **LLM Systems Rubric & Keywords** | [`app/api/projects/proctored-defense/submit/route.ts`](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/app/api/projects/proctored-defense/submit/route.ts#L33-L75) | 26+ architectural keywords (`context manager`, `rollback`, `jwt`, `bcrypt`, `idempotency`, etc.) and scoring penalty matrices. |

---

## 🌳 Project Directory Structure

```text
aicodingplatform/
├── app/
│   ├── api/
│   │   ├── candidates/readiness/[username]/route.ts  # Candidate readiness index API
│   │   ├── projects/defense/next/route.ts           # Question navigation endpoint
│   │   ├── projects/proctored-defense/submit/route.ts# LLM scoring & SHA-256 badge generator
│   │   ├── projects/proctored-scan/route.ts         # 20-Question AST dataset & repo scanner
│   │   ├── projects/scan/route.ts                   # Fast AST analysis endpoint
│   │   └── radar/feed/route.ts                      # Breaking tech radar intelligence API
│   ├── components/
│   │   ├── DotAiProctor.tsx                         # Biometric overlay component
│   │   ├── JobReadinessView.tsx                     # Pillar 3: Jobs & Readiness Engine
│   │   ├── ProctoredDefenseModal.tsx                # Pillar 6: Real Webcam + Red Eye Proctor
│   │   ├── RotatingEarth.tsx                        # 3D Rotating Earth visualizer
│   │   ├── SaturnParticleBackground.tsx             # Cosmic particle field canvas
│   │   ├── StartupLaunchpadView.tsx                 # Pillar 4: Startup Incubator Suite
│   │   └── TechRadarView.tsx                        # Pillar 2: Live Tech Radar & Micro-Challenges
│   ├── presentation/
│   │   └── page.tsx                                 # 14-Slide Interactive Presentation Web App
│   ├── globals.css                                  # Luminous white cards & cosmic styles
│   ├── layout.tsx                                   # Root layout & font definitions
│   └── page.tsx                                     # Main platform chassis & stage controller
├── public/
│   └── downloads/
│       ├── SaturnAI_Full_Platform_Presentation.pdf   # 14-Slide Full Platform PDF
│       └── SaturnAI_Full_Platform_Presentation.pptx  # 14-Slide Full Platform PowerPoint
├── generate_deck.py                                 # PowerPoint deck generator script (python-pptx)
├── generate_pdf.py                                  # PDF deck generator script (ReportLab)
├── package.json                                     # Project dependencies & npm scripts
├── tsconfig.json                                    # TypeScript compiler configuration
└── README.md                                        # Master documentation
```

---

## 🛠 Tech Stack

- **Frontend Core**: Next.js 14.2 (App Router), React 18, TypeScript
- **Styling & UI**: Tailwind CSS, Framer Motion, Lucide React
- **Computer Vision**: `@mediapipe/tasks-vision` (WebAssembly FaceLandmarker & Iris Mesh)
- **Audio Analysis**: Web Audio API (AnalyserNode real-time decibel frequency processing)
- **Code Editor**: Monaco Editor (VS Code core engine)
- **Backend & Evaluation**: Python 3.12, FastAPI, Pydantic, AST Compiler Tree Parser
- **Presentation & Export**: ReportLab (Vector PDF Generation), `python-pptx` (PowerPoint Engine)

---

## 🚀 Quick Start & Installation

### Prerequisites
- **Node.js**: v18.17.0 or higher ([Download](https://nodejs.org/))
- **Python**: v3.10 or higher ([Download](https://www.python.org/))
- **Web Browser**: Google Chrome or Microsoft Edge (with camera permissions allowed)

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/geetawadhwa/saturn-ai.git
cd aicodingplatform

# Install frontend Node dependencies
npm install

# Install optional Python presentation tools
pip install reportlab python-pptx
```

### 2. Run in Development Mode

```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 3. Build & Run for Production

```bash
npm run build
npm start
```

---

## 🌐 API & Route Reference

### Web Pages
| Route | Description |
| :--- | :--- |
| **`/`** | Main Saturn.ai Platform (Dashboard, Coding Studio, Tech Radar, Launchpad, Proctored Defense) |
| **`/presentation`** | 14-Slide Interactive Presentation Deck with speaker notes & one-click download buttons |

### REST APIs
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/projects/proctored-scan` | Initiates AST scan of GitHub repo and returns 20 gate questions |
| `POST` | `/api/projects/proctored-defense/submit` | Evaluates answers, applies telemetry deductions, and generates SHA-256 badge |
| `GET` | `/api/radar/feed` | Returns curated real-time breaking tech developments |
| `GET` | `/api/candidates/readiness/:username` | Returns candidate SLS score, authenticity index, and readiness metrics |

---

## 📊 Presentation Materials

The complete 14-slide presentation covering the full platform is available for immediate download:

- **PDF Slide Deck**: [SaturnAI_Full_Platform_Presentation.pdf](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/SaturnAI_Full_Platform_Presentation.pdf)  
  *(Web Download: [http://localhost:3000/downloads/SaturnAI_Full_Platform_Presentation.pdf](http://localhost:3000/downloads/SaturnAI_Full_Platform_Presentation.pdf))*
- **PowerPoint Presentation (.pptx)**: [SaturnAI_Full_Platform_Presentation.pptx](file:///C:/Users/rrwad/OneDrive/Desktop/aicodingplatform/SaturnAI_Full_Platform_Presentation.pptx)  
  *(Web Download: [http://localhost:3000/downloads/SaturnAI_Full_Platform_Presentation.pptx](http://localhost:3000/downloads/SaturnAI_Full_Platform_Presentation.pptx))*
- **Interactive Presentation Deck**: Open **[http://localhost:3000/presentation](http://localhost:3000/presentation)** in your browser to view slides with word-for-word speaker notes.

---

## 👩‍💻 Author & Credits

- **Presenter & Lead Architect**: **Geeta Wadhwa**
- **Project**: Saturn.ai — AI Career Engineering Platform v2.4
- **License**: MIT License — open for academic defense and enterprise evaluation.
