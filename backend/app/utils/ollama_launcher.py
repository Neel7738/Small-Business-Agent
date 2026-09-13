import os
import sys
import time
import json
import shutil
import subprocess
import urllib.request
from app.config import settings

def is_ollama_reachable(url: str = None) -> bool:
    """Checks if Ollama HTTP API endpoint is responding."""
    target_url = url or settings.OLLAMA_URL
    try:
        req = urllib.request.Request(f"{target_url}/api/tags")
        with urllib.request.urlopen(req, timeout=1.5) as resp:
            return resp.status == 200
    except Exception:
        return False

def find_ollama_executable() -> str:
    """Finds Ollama executable location in PATH or standard installation paths."""
    # Check system PATH
    found = shutil.which("ollama")
    if found:
        return found
    
    # Check standard Windows user install path
    local_app_data = os.environ.get("LOCALAPPDATA", "")
    user_ollama = os.path.join(local_app_data, "Programs", "Ollama", "ollama.exe")
    if os.path.exists(user_ollama):
        return user_ollama

    # Check Program Files
    prog_files = os.environ.get("ProgramFiles", r"C:\Program Files")
    pf_ollama = os.path.join(prog_files, "Ollama", "ollama.exe")
    if os.path.exists(pf_ollama):
        return pf_ollama
        
    return None

def ensure_ollama_running() -> bool:
    """
    Checks if Ollama is running. If not, automatically launches Ollama server in background.
    """
    if is_ollama_reachable():
        print(f"[Ollama Launcher] [OK] Local Ollama LLM server active at {settings.OLLAMA_URL}")
        return True

    print(f"[Ollama Launcher] [INFO] Ollama unreachable at {settings.OLLAMA_URL}. Starting background process...")
    
    ollama_path = find_ollama_executable()
    if not ollama_path:
        print("[Ollama Launcher] [WARN] Ollama executable not found. Defaulting to heuristic fallback.")
        return False

    try:
        # On Windows, use CREATE_NO_WINDOW (0x08000000) to keep process silent in background
        kwargs = {}
        if sys.platform == "win32":
            kwargs["creationflags"] = 0x08000000

        # Start ollama serve in background
        subprocess.Popen(
            [ollama_path, "serve"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            **kwargs
        )
        
        # Poll for up to 6 seconds for Ollama server to initialize
        for _ in range(12):
            time.sleep(0.5)
            if is_ollama_reachable():
                print(f"[Ollama Launcher] [READY] Successfully auto-launched local Ollama LLM ({settings.OLLAMA_MODEL})!")
                return True
                
    except Exception as e:
        print(f"[Ollama Launcher] [ERROR] Failed to auto-launch Ollama process: {e}")

    print("[Ollama Launcher] Ollama startup timeout. System running in heuristic fallback mode.")
    return False
