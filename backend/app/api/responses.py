from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import datetime
import uuid

from app.database.database import get_db
from app.database.models import Review, Response, Business
from app.agents.response_agent import generate_review_response
from app.google.reviews import GoogleReviewsClient

router = APIRouter(prefix="/responses", tags=["Responses"])

class EditResponseRequest(BaseModel):
    edited_text: str

class RegenerateResponseRequest(BaseModel):
    custom_tone: Optional[str] = None
    custom_instruction: Optional[str] = None

@router.put("/{response_id}/edit")
def edit_response(response_id: int, payload: EditResponseRequest, db: Session = Depends(get_db)):
    resp = db.query(Response).filter(Response.id == response_id).first()
    if not resp:
        raise HTTPException(status_code=404, detail="Response record not found")

    resp.edited_response = payload.edited_text
    db.commit()
    return {"message": "Response updated successfully", "edited_response": resp.edited_response}

@router.post("/{response_id}/approve")
def approve_and_publish_response(response_id: int, db: Session = Depends(get_db)):
    """
    Publishes the approved (or edited) reply to Google Review Reply API.
    """
    resp = db.query(Response).filter(Response.id == response_id).first()
    if not resp:
        raise HTTPException(status_code=404, detail="Response record not found")

    review = db.query(Review).filter(Review.id == resp.review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review record not found")

    reply_content = resp.edited_response or resp.generated_response

    # Publish via Google API Client
    client = GoogleReviewsClient()
    publish_res = client.publish_review_reply(review.google_review_id, reply_content)

    resp.status = "published"
    resp.approved_by = "Business Owner"
    resp.published_at = datetime.datetime.utcnow()
    resp.google_reply_id = publish_res.get("replyId", f"g_reply_{uuid.uuid4().hex[:6]}")

    review.status = "published"
    db.commit()

    return {
        "message": "Response successfully approved and published to Google!",
        "status": "published",
        "published_reply": reply_content,
        "google_reply_id": resp.google_reply_id
    }

@router.post("/{response_id}/reject")
def reject_response(response_id: int, db: Session = Depends(get_db)):
    resp = db.query(Response).filter(Response.id == response_id).first()
    if not resp:
        raise HTTPException(status_code=404, detail="Response record not found")

    resp.status = "rejected"
    review = db.query(Review).filter(Review.id == resp.review_id).first()
    if review:
        review.status = "rejected"

    db.commit()
    return {"message": "Response draft rejected."}

@router.post("/review/{review_id}/regenerate")
def regenerate_response(
    review_id: int,
    payload: Optional[RegenerateResponseRequest] = None,
    db: Session = Depends(get_db)
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Review not found")

    biz = db.query(Business).first()
    tone = payload.custom_tone if payload and payload.custom_tone else (biz.tone if biz else "Professional")

    analysis_data = {}
    if review.analysis:
        analysis_data = {
            "issues": review.analysis.issues or [],
            "sentiment": review.analysis.sentiment,
            "customer_intent": review.analysis.customer_intent
        }

    new_reply = generate_review_response(
        reviewer_name=review.reviewer_name,
        rating=review.rating,
        review_text=review.review_text,
        analysis=analysis_data,
        business_name=biz.business_name if biz else "Business",
        industry=biz.industry if biz else "General",
        tone=tone
    )

    resp_record = db.query(Response).filter(Response.review_id == review_id).first()
    if not resp_record:
        resp_record = Response(review_id=review_id, generated_response=new_reply, edited_response=new_reply)
        db.add(resp_record)
    else:
        resp_record.generated_response = new_reply
        resp_record.edited_response = new_reply
        resp_record.status = "draft"

    db.commit()
    return {"message": "New AI response generated successfully", "generated_response": new_reply}
