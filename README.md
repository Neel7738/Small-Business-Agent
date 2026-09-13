# 🤖 ReviewPilot AI - AI Review Management Agent for Small Businesses

Production-ready architecture using Google Business Profile APIs, multi-agent AI review analysis, automated personalized draft generation, critical safety guardrails, human-in-the-loop approval workflows, and recurring complaint trend analytics.

---

## 🌟 System Architecture & Workflow Overview

```
Google Maps Reviews ──> Agent 1: Review Monitor
                              │
                              ▼
                        Agent 2: Review Analyzer ── (Sentiment, Issue Tags, Urgency)
                              │
                              ▼
                        Agent 4: Safety Agent   ── (Mode 3 Critical Safety Guardrail)
                              │
                              ▼
                        Agent 3: Response Agent ── (Draft Personalized Reply)
                              │
                              ▼
                  Human Approval / Smart Auto Reply
                              │
                              ▼
             Google Review Reply API ──> Published live to Google Maps & Search

 ─────────────────────────────────────────────────────────────────────────────
                        Agent 5: Insight Agent  ── (Recurring Complaint Trends & Recs)
```

---

## 🤖 5 Core AI Agent Components

1. **Agent 1: Review Monitor (`backend/app/google/reviews.py`)**
   - Connects to official Google Business Profile APIs (`mybusiness.googleapis.com`) to ingest incoming reviews.
   - Triggers the automated multi-agent analysis pipeline.

2. **Agent 2: Review Analyzer (`backend/app/agents/analyzer.py`)**
   - Evaluates sentiment rating (Positive, Neutral, Negative, score 0.0 - 1.0).
   - Extracts specific issue tags (`#slow_service`, `#staff_behavior`, `#food_quality`, `#pricing`, `#cleanliness`).
   - Categorizes customer intent (`complaint`, `praise`, `suggestion`, `inquiry`).

3. **Agent 3: Response Agent (`backend/app/agents/response_agent.py`)**
   - Generates personalized, empathetic replies tailored to business context, tone, and specific customer issues.

4. **Agent 4: Safety Agent (`backend/app/agents/safety_agent.py`)**
   - Audits reviews for high-risk triggers (food poisoning/illness, legal threats, discrimination, harassment, physical injury, privacy violations).
   - Enforces **Mode 3 Critical Safety Guard** to lock automatic replies and force human approval.

5. **Agent 5: Insight Agent (`backend/app/agents/insight_agent.py`)**
   - Aggregates historical reviews to detect recurring operational issues.
   - Outputs frequency counters, severity levels, trend summaries, and actionable operational recommendations.

---

## 🛠 Tech Stack

- **Backend**: Python 3.11, FastAPI, SQLAlchemy ORM, Pydantic, HTTPX.
- **Frontend**: React, Vite, Lucide-React icons, Modern Dark Mode CSS Design System.
- **LLM Integration**: Local Ollama server (`http://localhost:11434` running `llama3.2` or `qwen3`) with built-in heuristic transformer fallback.
- **Database**: SQLite / PostgreSQL.
- **APIs**: Official Google OAuth 2.0 & Google Business Profile Review Reply API.

---

## 🚀 Quick Start Guide

### ⚡ Option A: 1-Click Automated Startup (Recommended)

Simply double-click [`run_all.bat`](file:///c:/Users/NIRAJ/Ai_hackathon/run_all.bat) or run from terminal:

```cmd
.\run_all.bat
```

> 🤖 **Automatic Local LLM Launch:** You do **not** need to manually run `ollama run llama3.2:1b`. The system automatically detects and launches the local Ollama LLM in the background!

---

### 🛠️ Option B: Manual Terminal Setup

#### 1. Backend Setup (FastAPI)

```bash
# Navigate to backend
cd backend

# Activate virtual environment
..\.venv\Scripts\activate

# Start FastAPI server (auto-launches Ollama LLM on boot)
uvicorn app.main:app --reload --port 8000
```

> 🌐 **Backend API:** [http://localhost:8000](http://localhost:8000)  
> 📑 **Interactive API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)

---

#### 2. Frontend Setup (React + Vite)

In a second terminal:

```bash
# Navigate to frontend
cd frontend

# Start Vite development server
npm run dev
```

> 💻 **Dashboard Web App:** [http://localhost:3000](http://localhost:3000)

---

## 🔑 Google Business Profile OAuth 2.0 Setup

To connect live Google Maps business reviews:

1. Go to [Google Cloud Console](https://console.cloud.google.com/).
2. Enable the **Google Business Profile Performance API** and **My Business Business Information API**.
3. Under **APIs & Services > Credentials**, create an **OAuth 2.0 Client ID** (Application Type: *Web Application*).
4. Set **Authorized redirect URIs** to:
   - Development: `http://localhost:8000/api/auth/google/callback`
   - Production: `https://your-api-domain.com/api/auth/google/callback`
5. Create a `.env` file inside the `backend/` directory:

```env
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_REDIRECT_URI="http://localhost:8000/api/auth/google/callback"
```

> 🛡️ **Note:** `.env` files are automatically excluded from Git commits via `.gitignore` to keep credentials secure.

---

## 🌐 No-Code Web Experience for Business Owners

End-users (business owners) do **not** need access to the code. All management is done 100% through the website UI:

- **Google OAuth Connection:** Connect/re-authorize Google Business listings with a single click in **Settings**.
- **Business Profile & AI Personality:** Edit Business Name, Industry, and Preferred AI Response Tone directly on the web interface.
- **Automation Modes:**
  - **Mode 1 (Manual Approval):** AI drafts responses; humans review and approve before publishing to Google.
  - **Mode 2 (Smart Auto-Reply):** Auto-publishes safe 4 & 5-star praise; holds negative reviews for review.
  - **Mode 3 (Strict Safety Guard):** Locks auto-reply completely on food poisoning, illness, or legal threat keywords.

---

## 🧪 Testing with the Review Simulator

Click the **Test Review Simulator** button in the top navigation bar to inject test reviews live:
- **Preset #1 (5-Star Praise)**: Tests positive review handling & smart auto-reply.
- **Preset #2 (2-Star Service Delay)**: Tests `#slow_service` issue extraction and personalized apology drafting.
- **Preset #3 (1-Star Critical Safety)**: Tests Agent 4 Safety Guard blocking auto-reply for severe food poisoning or legal threats.

---

## 📊 Database Schema Overview

- `businesses`: `id`, `google_account_id`, `google_location_id`, `business_name`, `industry`, `tone`, `automation_mode`, `created_at`.
- `reviews`: `id`, `business_id`, `google_review_id`, `reviewer_name`, `rating`, `review_text`, `review_time`, `sentiment`, `sentiment_score`, `category`, `urgency`, `status`, `created_at`.
- `ai_analysis`: `id`, `review_id`, `sentiment`, `sentiment_score`, `issues`, `urgency`, `category`, `customer_intent`, `requires_human`, `reasoning`, `model`, `created_at`.
- `responses`: `id`, `review_id`, `generated_response`, `edited_response`, `status`, `approved_by`, `published_at`, `google_reply_id`, `created_at`.
- `issues`: `id`, `business_id`, `issue_name`, `category`, `frequency`, `severity`, `recommendation`, `first_detected`, `last_detected`.
