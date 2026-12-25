@echo off
title Saturn.ai - Full Stack Launcher
cd /d "%~dp0"
echo Starting FastAPI Backend on http://127.0.0.1:8000 ...
start "Saturn.ai FastAPI (8000)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --host 127.0.0.1 --port 8000"
echo Starting Next.js App on http://localhost:3000 ...
start "Saturn.ai Next.js (3000)" cmd /k "cd /d "%~dp0" && npm run start"
timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
