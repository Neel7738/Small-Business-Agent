from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database.database import engine, Base, SessionLocal
from app.database.models import Business, Review
from app.api import auth, reviews, responses, analytics, llm
from app.api.reviews import sync_google_reviews
from app.utils.ollama_launcher import ensure_ollama_running

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="AI Review Management Agent for Small Businesses using Google Business Profile APIs and local LLM/Ollama"
)

# Enable CORS for Next.js / Vite React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router, prefix=settings.API_PREFIX)
app.include_router(reviews.router, prefix=settings.API_PREFIX)
app.include_router(responses.router, prefix=settings.API_PREFIX)
app.include_router(analytics.router, prefix=settings.API_PREFIX)
app.include_router(llm.router, prefix=settings.API_PREFIX)

@app.on_event("startup")
def startup_event():
    """
    On startup:
    1. Ensures local Ollama LLM server is active (launches automatically if stopped).
    2. Ensures default Business record exists.
    3. Auto-syncs seed Google reviews into the system if DB is fresh.
    """
    # Auto-start local Ollama LLM if unreachable
    ensure_ollama_running()

    db = SessionLocal()
    try:
        biz = db.query(Business).first()
        if not biz:
            biz = Business(
                google_account_id="accounts/10987654321",
                google_location_id="locations/5544332211",
                business_name=settings.DEFAULT_BUSINESS_NAME,
                industry=settings.DEFAULT_INDUSTRY,
                tone=settings.DEFAULT_TONE,
                automation_mode="manual"
            )
            db.add(biz)
            db.commit()

        # Seed reviews if table is empty
        review_count = db.query(Review).count()
        if review_count == 0:
            print("[Startup] Seeding initial Google reviews...")
            sync_google_reviews(db=db)
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "status": "online",
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
