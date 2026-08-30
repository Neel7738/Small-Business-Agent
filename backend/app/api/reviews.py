from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional, List
import datetime
import uuid

from app.database.database import get_db
from app.database.models import Business, Review, AIAnalysis, Response, Issue
from app.google.reviews import GoogleReviewsClient
from app.agents.analyzer import analyze_review_text
from app.agents.safety_agent import evaluate_safety
from app.agents.response_agent import generate_review_response
from app.agents.insight_agent import aggregate_recurring_issues

router = APIRouter(prefix="/reviews", tags=["Reviews"])

def process_single_review(review: Review, db: Session, biz: Business):
    """
    Executes the 4-Stage AI Pipeline for a review:
    1. Safety Audit (Agent 4)
    2. Sentiment & Issue Analysis (Agent 2)
    3. Personalized Response Generation (Agent 3)
    4. Database Persistence & Automation Mode Routing
    """
    # 1. Safety Audit
    safety_res = evaluate_safety(review.review_text, review.rating)
    
    # 2. Review Analyzer
    analysis_res = analyze_review_text(review.review_text, review.rating)
    
    # Update review record with analysis fields
    review.sentiment = analysis_res["sentiment"]
    review.sentiment_score = analysis_res["sentiment_score"]
    review.category = analysis_res["category"]
    
    if not safety_res["is_safe"]:
        review.urgency = "critical"
        review.status = "flagged_critical"
    else:
        review.urgency = analysis_res["urgency"]
        review.status = "pending_review"

    # Persist AI Analysis Record
    ai_record = db.query(AIAnalysis).filter(AIAnalysis.review_id == review.id).first()
    if not ai_record:
        ai_record = AIAnalysis(
            review_id=review.id,
            sentiment=analysis_res["sentiment"],
            sentiment_score=analysis_res["sentiment_score"],
            issues=analysis_res["issues"],
            urgency=review.urgency,
            category=analysis_res["category"],
            customer_intent=analysis_res["customer_intent"],
            requires_human=safety_res["requires_human_approval"] or analysis_res["requires_human"],
            reasoning=safety_res.get("reason") if not safety_res["is_safe"] else analysis_res["reasoning"],
            model=analysis_res.get("model", "llama3.2:1b")
        )
        db.add(ai_record)

    # 3. Response Generation (Agent 3)
    generated_text = generate_review_response(
        reviewer_name=review.reviewer_name,
        rating=review.rating,
        review_text=review.review_text,
        analysis=analysis_res,
        business_name=biz.business_name,
        industry=biz.industry,
        tone=biz.tone
    )

    resp_record = db.query(Response).filter(Response.review_id == review.id).first()
    if not resp_record:
        resp_record = Response(
            review_id=review.id,
            generated_response=generated_text,
            edited_response=generated_text,
            status="draft"
        )
        db.add(resp_record)

    # 4. Smart Auto Reply Handling
    if biz.automation_mode == "smart_auto" and safety_res["is_safe"] and review.rating >= 4:
        review.status = "published"
        resp_record.status = "published"
        resp_record.approved_by = "Smart Auto-Reply System"
        resp_record.published_at = datetime.datetime.utcnow()
        resp_record.google_reply_id = f"auto_reply_{uuid.uuid4().hex[:6]}"

    db.commit()


@router.post("/sync")
def sync_google_reviews(db: Session = Depends(get_db)):
    """
    Agent 1: Review Monitor
    Fetches Google Reviews and passes new reviews into the AI Agent Pipeline.
    """
    biz = db.query(Business).first()
    if not biz:
        biz = Business(
            business_name="La Bella Italia",
            industry="Italian Restaurant",
            tone="Empathetic, Professional, and Helpful"
        )
        db.add(biz)
        db.commit()
        db.refresh(biz)

    client = GoogleReviewsClient()
    raw_reviews = client.fetch_google_reviews()
    
    synced_count = 0
    for item in raw_reviews:
        g_id = item["reviewId"]
        existing = db.query(Review).filter(Review.google_review_id == g_id).first()
        if not existing:
            stars = 5
            if item["starRating"] == "ONE": stars = 1
            elif item["starRating"] == "TWO": stars = 2
            elif item["starRating"] == "THREE": stars = 3
            elif item["starRating"] == "FOUR": stars = 4
            
            rev = Review(
                business_id=biz.id,
                google_review_id=g_id,
                reviewer_name=item["reviewer"]["displayName"],
                rating=stars,
                review_text=item["comment"],
                review_time=datetime.datetime.utcnow()
            )
            db.add(rev)
            db.commit()
            db.refresh(rev)
            
            # Process review through AI Agent pipeline
            process_single_review(rev, db, biz)
            synced_count += 1

    return {"message": f"Sync completed. Processed {synced_count} new reviews.", "synced": synced_count}


@router.post("/simulate")
def simulate_incoming_review(
    reviewer_name: str,
    rating: int,
    review_text: str,
    db: Session = Depends(get_db)
):
    """
    Simulator endpoint to inject test Google reviews into the system live.
    """
    biz = db.query(Business).first()
    if not biz:
        biz = Business(business_name="La Bella Italia")
        db.add(biz)
        db.commit()
        db.refresh(biz)

    g_id = f"sim_{uuid.uuid4().hex[:8]}"
    rev = Review(
        business_id=biz.id,
        google_review_id=g_id,
        reviewer_name=reviewer_name,
        rating=rating,
        review_text=review_text,
        review_time=datetime.datetime.utcnow()
    )
    db.add(rev)
    db.commit()
    db.refresh(rev)

    process_single_review(rev, db, biz)

    return {
        "message": "Simulated review successfully ingested and processed by AI pipeline.",
        "review_id": rev.id,
        "sentiment": rev.sentiment,
        "urgency": rev.urgency,
        "status": rev.status
    }


@router.get("")
def list_reviews(
    status: Optional[str] = None,
    sentiment: Optional[str] = None,
    urgency: Optional[str] = None,
    rating: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Review)
    if status:
        query = query.filter(Review.status == status)
    if sentiment:
        query = query.filter(Review.sentiment == sentiment)
    if urgency:
        query = query.filter(Review.urgency == urgency)
    if rating:
        query = query.filter(Review.rating == rating)

    reviews = query.order_by(Review.id.desc()).all()
    
    output = []
    for r in reviews:
        analysis_data = None
        if r.analysis:
            analysis_data = {
                "sentiment": r.analysis.sentiment,
                "sentiment_score": r.analysis.sentiment_score,
                "issues": r.analysis.issues or [],
                "urgency": r.analysis.urgency,
                "category": r.analysis.category,
                "customer_intent": r.analysis.customer_intent,
                "requires_human": r.analysis.requires_human,
                "reasoning": r.analysis.reasoning,
                "model": r.analysis.model
            }
        
        response_data = None
        if r.responses:
            latest_resp = r.responses[-1]
            response_data = {
                "id": latest_resp.id,
                "generated_response": latest_resp.generated_response,
                "edited_response": latest_resp.edited_response,
                "status": latest_resp.status,
                "approved_by": latest_resp.approved_by,
                "published_at": latest_resp.published_at.isoformat() if latest_resp.published_at else None
            }

        output.append({
            "id": r.id,
            "google_review_id": r.google_review_id,
            "reviewer_name": r.reviewer_name,
            "rating": r.rating,
            "review_text": r.review_text,
            "review_time": r.review_time.isoformat() if r.review_time else None,
            "sentiment": r.sentiment,
            "sentiment_score": r.sentiment_score,
            "category": r.category,
            "urgency": r.urgency,
            "status": r.status,
            "analysis": analysis_data,
            "response": response_data
        })

    return output
