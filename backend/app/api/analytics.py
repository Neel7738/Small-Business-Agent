from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.database.models import Review, AIAnalysis, Business
from app.agents.insight_agent import aggregate_recurring_issues

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/overview")
def get_analytics_overview(db: Session = Depends(get_db)):
    reviews = db.query(Review).all()
    total_reviews = len(reviews)
    
    if total_reviews == 0:
        return {
            "total_reviews": 0,
            "average_rating": 0.0,
            "unanswered_count": 0,
            "critical_count": 0,
            "published_count": 0,
            "sentiment_distribution": {"positive": 0, "neutral": 0, "negative": 0}
        }

    total_rating = sum(r.rating for r in reviews)
    avg_rating = round(total_rating / total_reviews, 2)
    
    unanswered = sum(1 for r in reviews if r.status in ["pending_review", "flagged_critical"])
    critical = sum(1 for r in reviews if r.urgency == "critical" or r.status == "flagged_critical")
    published = sum(1 for r in reviews if r.status == "published")

    pos_count = sum(1 for r in reviews if r.sentiment == "positive")
    neu_count = sum(1 for r in reviews if r.sentiment == "neutral")
    neg_count = sum(1 for r in reviews if r.sentiment == "negative")

    return {
        "total_reviews": total_reviews,
        "average_rating": avg_rating,
        "unanswered_count": unanswered,
        "critical_count": critical,
        "published_count": published,
        "sentiment_distribution": {
            "positive": pos_count,
            "neutral": neu_count,
            "negative": neg_count
        }
    }

@router.get("/insights")
def get_recurring_insights(db: Session = Depends(get_db)):
    reviews = db.query(Review).all()
    review_list = []
    
    for r in reviews:
        analysis_dict = {}
        if r.analysis:
            analysis_dict = {
                "issues": r.analysis.issues or [],
                "sentiment": r.analysis.sentiment,
                "category": r.analysis.category
            }
        review_list.append({
            "rating": r.rating,
            "category": r.category,
            "analysis": analysis_dict
        })

    insights_data = aggregate_recurring_issues(review_list)
    return insights_data
