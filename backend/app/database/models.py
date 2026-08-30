import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from app.database.database import Base

class Business(Base):
    __tablename__ = "businesses"

    id = Column(Integer, primary_key=True, index=True)
    google_account_id = Column(String, nullable=True)
    google_location_id = Column(String, nullable=True)
    business_name = Column(String, nullable=False, default="La Bella Italia")
    industry = Column(String, nullable=False, default="Restaurant")
    tone = Column(String, nullable=False, default="Empathetic, Professional, and Helpful")
    automation_mode = Column(String, nullable=False, default="manual") # manual, smart_auto, critical
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    reviews = relationship("Review", back_populates="business", cascade="all, delete-orphan")
    issues = relationship("Issue", back_populates="business", cascade="all, delete-orphan")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id"), nullable=False)
    google_review_id = Column(String, unique=True, index=True, nullable=False)
    reviewer_name = Column(String, nullable=False)
    rating = Column(Integer, nullable=False)
    review_text = Column(Text, nullable=False)
    review_time = Column(DateTime, default=datetime.datetime.utcnow)
    sentiment = Column(String, nullable=True) # positive, neutral, negative
    sentiment_score = Column(Float, nullable=True) # 0.0 to 1.0
    category = Column(String, nullable=True) # customer_service, food_quality, pricing, etc.
    urgency = Column(String, nullable=True) # low, medium, high, critical
    status = Column(String, default="pending_review") # pending_review, approved, published, rejected, flagged_critical
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="reviews")
    analysis = relationship("AIAnalysis", back_populates="review", uselist=False, cascade="all, delete-orphan")
    responses = relationship("Response", back_populates="review", cascade="all, delete-orphan")

class AIAnalysis(Base):
    __tablename__ = "ai_analysis"

    id = Column(Integer, primary_key=True, index=True)
    review_id = Column(Integer, ForeignKey("reviews.id"), nullable=False, unique=True)
    sentiment = Column(String, nullable=False)
    sentiment_score = Column(Float, default=0.5)
    issues = Column(JSON, nullable=True) # List of extracted issue tags
    urgency = Column(String, nullable=False, default="low") # low, medium, high, critical
    category = Column(String, nullable=True)
    customer_intent = Column(String, nullable=True) # complaint, praise, suggestion, inquiry
    requires_human = Column(Boolean, default=True)
    reasoning = Column(Text, nullable=True)
    model = Column(String, default="llama3.2:1b")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    review = relationship("Review", back_populates="analysis")

class Response(Base):
    __tablename__ = "responses"

    id = Column(Integer, primary_key=True, index=True)
    review_id = Column(Integer, ForeignKey("reviews.id"), nullable=False)
    generated_response = Column(Text, nullable=False)
    edited_response = Column(Text, nullable=True)
    status = Column(String, default="draft") # draft, approved, published, rejected
    approved_by = Column(String, nullable=True)
    published_at = Column(DateTime, nullable=True)
    google_reply_id = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    review = relationship("Review", back_populates="responses")

class Issue(Base):
    __tablename__ = "issues"

    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id"), nullable=False)
    issue_name = Column(String, nullable=False)
    category = Column(String, nullable=True)
    frequency = Column(Integer, default=1)
    severity = Column(String, default="medium") # low, medium, high, critical
    recommendation = Column(Text, nullable=True)
    first_detected = Column(DateTime, default=datetime.datetime.utcnow)
    last_detected = Column(DateTime, default=datetime.datetime.utcnow)

    business = relationship("Business", back_populates="issues")
