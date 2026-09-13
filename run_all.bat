@echo off
TITLE ReviewPilot AI Agent - Full Stack 1-Click Launcher
CLS

echo =========================================================================
echo  🤖 ReviewPilot AI - Autonomous Small Business Customer Agent
echo =========================================================================
echo.

echo [1/3] Checking Local Ollama LLM Server...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [Ollama] Starting local Ollama server in background...
    start /B ollama serve >nul 2>&1
    timeout /t 3 /nobreak >nul
) else (
    echo [Ollama] ✅ Ollama LLM server already active on http://localhost:11434
)

echo.
echo [2/3] Starting FastAPI Backend Server (Port 8000)...
start "ReviewPilot Backend (FastAPI)" cmd /k "cd /d %~dp0backend && ..\.venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

echo.
echo [3/3] Starting Vite React Frontend App (Port 3000)...
start "ReviewPilot Frontend (Vite React)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo =========================================================================
echo  🚀 All Services Launched Successfully!
echo  💻 Frontend Web App: http://localhost:3000
echo  🌐 Backend API:      http://localhost:8000/docs
echo =========================================================================
echo.
timeout /t 3 /nobreak >nul
start http://localhost:3000
