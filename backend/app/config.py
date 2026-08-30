import os
from dotenv import load_dotenv

# Load from .env or google.env in backend folder
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(backend_dir, ".env"))
load_dotenv(os.path.join(backend_dir, "google.env"))

class Settings:
    PROJECT_NAME: str = "AI Review Management Agent"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./ai_reviews.db")
    
    # LLM Settings (Ollama standard endpoint)
    OLLAMA_URL: str = os.getenv("OLLAMA_URL", "http://localhost:11434")
    OLLAMA_MODEL: str = os.getenv("OLLAMA_MODEL", "llama3.2:1b")
    
    # Google OAuth & Business Profile API
    GOOGLE_CLIENT_ID: str = os.getenv("GOOGLE_CLIENT_ID", "mock-google-client-id.apps.googleusercontent.com")
    GOOGLE_CLIENT_SECRET: str = os.getenv("GOOGLE_CLIENT_SECRET", "mock-google-client-secret")
    GOOGLE_REDIRECT_URI: str = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:8000/api/auth/google/callback")
    
    # Default Business Settings
    DEFAULT_BUSINESS_NAME: str = os.getenv("DEFAULT_BUSINESS_NAME", "La Bella Italia Restaurant")
    DEFAULT_INDUSTRY: str = os.getenv("DEFAULT_INDUSTRY", "Hospitality & Restaurant")
    DEFAULT_TONE: str = os.getenv("DEFAULT_TONE", "Empathetic, Professional, and Solution-Oriented")
    
    # Operating Mode: 'manual', 'smart_auto', 'critical'
    AUTOMATION_MODE: str = os.getenv("AUTOMATION_MODE", "manual")

settings = Settings()
