import time
import json
import urllib.request
import urllib.error
from fastapi import APIRouter
from app.config import settings

router = APIRouter(tags=["Local LLM"])

@router.get("/llm/status")
def get_llm_status():
    """
    Checks real-time operational status of local Ollama LLM server.
    Returns connection health, latency, configured model, and list of installed local models.
    """
    url = settings.OLLAMA_URL
    configured_model = settings.OLLAMA_MODEL
    start_time = time.time()
    
    try:
        req = urllib.request.Request(
            f"{url}/api/tags",
            headers={"User-Agent": "ReviewPilot-HealthCheck/1.0"}
        )
        with urllib.request.urlopen(req, timeout=2.5) as resp:
            latency_ms = round((time.time() - start_time) * 1000)
            if resp.status == 200:
                raw_data = resp.read().decode("utf-8")
                data = json.loads(raw_data)
                
                raw_models = data.get("models", [])
                installed_models = [m.get("name", "") for m in raw_models if isinstance(m, dict)]
                
                # Check if configured model is available
                is_configured_installed = any(
                    configured_model in name or name.startswith(configured_model.split(":")[0])
                    for name in installed_models
                )
                
                return {
                    "status": "online",
                    "mode": "ollama",
                    "url": url,
                    "configured_model": configured_model,
                    "installed_models": installed_models,
                    "is_configured_model_installed": is_configured_installed,
                    "latency_ms": latency_ms,
                    "message": f"Local Ollama LLM active at {url} ({latency_ms}ms)."
                }
    except Exception as e:
        latency_ms = round((time.time() - start_time) * 1000)
        return {
            "status": "offline",
            "mode": "heuristic_fallback",
            "url": url,
            "configured_model": configured_model,
            "installed_models": [],
            "is_configured_model_installed": False,
            "latency_ms": latency_ms,
            "error": str(e),
            "message": f"Ollama unreachable at {url}. System active in intelligent heuristic fallback mode."
        }
