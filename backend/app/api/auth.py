from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.database.database import get_db
from app.database.models import Business
from app.google.oauth import get_google_auth_url, handle_oauth_callback

router = APIRouter(prefix="/auth", tags=["Authentication"])

class BusinessUpdate(BaseModel):
    business_name: Optional[str] = None
    industry: Optional[str] = None
    tone: Optional[str] = None
    automation_mode: Optional[str] = None

@router.get("/google/url")
def get_auth_url():
    return get_google_auth_url()

@router.get("/google/callback")
def oauth_callback(code: str, db: Session = Depends(get_db)):
    result = handle_oauth_callback(code)
    
    # Ensure default business exists or update credentials
    biz = db.query(Business).first()
    if not biz:
        biz = Business(
            google_account_id=result.get("google_account_id", "accounts/10987654321"),
            google_location_id=result.get("google_location_id", "locations/5544332211"),
            business_name="La Bella Italia",
            industry="Italian Restaurant",
            tone="Empathetic, Professional, and Helpful",
            automation_mode="manual"
        )
        db.add(biz)
        db.commit()
        db.refresh(biz)
    else:
        biz.google_account_id = result.get("google_account_id", biz.google_account_id)
        biz.google_location_id = result.get("google_location_id", biz.google_location_id)
        db.commit()

    return RedirectResponse(url="http://localhost:3000?connected=true")

@router.get("/status")
def get_auth_status(db: Session = Depends(get_db)):
    biz = db.query(Business).first()
    if not biz:
        return {"connected": False, "business": None}
    return {
        "connected": True,
        "business": {
            "id": biz.id,
            "business_name": biz.business_name,
            "industry": biz.industry,
            "tone": biz.tone,
            "automation_mode": biz.automation_mode,
            "google_account_id": biz.google_account_id,
            "google_location_id": biz.google_location_id
        }
    }

@router.put("/business")
def update_business_settings(data: BusinessUpdate, db: Session = Depends(get_db)):
    biz = db.query(Business).first()
    if not biz:
        raise HTTPException(status_code=404, detail="Business profile not found")
    
    if data.business_name is not None:
        biz.business_name = data.business_name
    if data.industry is not None:
        biz.industry = data.industry
    if data.tone is not None:
        biz.tone = data.tone
    if data.automation_mode is not None:
        biz.automation_mode = data.automation_mode
        
    db.commit()
    db.refresh(biz)
    
    return {
        "message": "Business settings updated successfully",
        "business": {
            "id": biz.id,
            "business_name": biz.business_name,
            "industry": biz.industry,
            "tone": biz.tone,
            "automation_mode": biz.automation_mode,
            "google_account_id": biz.google_account_id,
            "google_location_id": biz.google_location_id
        }
    }

