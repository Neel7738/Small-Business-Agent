import json
import urllib.request
from app.config import settings

def generate_review_response(
    reviewer_name: str,
    rating: int,
    review_text: str,
    analysis: dict,
    business_name: str = None,
    industry: str = None,
    tone: str = None
) -> str:
    """
    Agent 3: Response Agent
    Generates a personalized, concise, and professional reply conditioned on business context and tone.
    Uses local Ollama endpoint (`llama3.2:1b`).
    """
    biz_name = business_name or settings.DEFAULT_BUSINESS_NAME
    biz_ind = industry or settings.DEFAULT_INDUSTRY
    biz_tone = tone or settings.DEFAULT_TONE
    
    issues_str = ", ".join(analysis.get("issues", [])) or "general experience"
    sentiment = analysis.get("sentiment", "neutral")
    intent = analysis.get("customer_intent", "feedback")

    prompt = f"""You are the official Customer Experience Manager for {biz_name} ({biz_ind}).
Write a personalized reply to this customer review:

Customer Name: {reviewer_name}
Rating: {rating}/5 Stars
Review: "{review_text}"
Detected Sentiment: {sentiment}
Customer Intent: {intent}
Specific Issues: {issues_str}
Requested Tone: {biz_tone}

Instructions:
1. Address {reviewer_name} by name.
2. Adopt the requested tone: {biz_tone}.
3. Keep the reply concise (2-4 sentences max).
4. Do NOT include place-holders or extra preamble like 'Here is a response:'. Start directly with the greeting to {reviewer_name}.
"""

    payload = {
        "model": settings.OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": f"You are a review response generator. Always maintain tone: {biz_tone}. Output ONLY the reply text."},
            {"role": "user", "content": prompt}
        ],
        "stream": False,
        "options": {"temperature": 0.6, "num_predict": 256}
    }

    try:
        req = urllib.request.Request(
            f"{settings.OLLAMA_URL}/api/chat",
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"}
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            reply = data.get("message", {}).get("content", "").strip()
            if reply:
                # Strip unwanted preamble or surrounding quotes if generated
                if reply.lower().startswith("here is a response:") or reply.lower().startswith("here is a reply:"):
                    reply = reply.split(":", 1)[1].strip()
                if reply.startswith('"') and reply.endswith('"'):
                    reply = reply[1:-1].strip()
                print(f"[OLLAMA RESPONSE GENERATED SUCCESS] Model: {settings.OLLAMA_MODEL}")
                return reply
    except Exception as e:
        print(f"[Ollama Response Agent Warning] Unreachable or error ({e}). Using tone-aware fallback generator.")

    # Fallback Generator with explicit Tone support
    return fallback_response_generator(reviewer_name, rating, review_text, analysis, biz_name, biz_tone)


def fallback_response_generator(
    reviewer_name: str,
    rating: int,
    review_text: str,
    analysis: dict,
    business_name: str,
    tone: str = None
) -> str:
    issues = analysis.get("issues", [])
    t_lower = (tone or "").lower()

    if rating >= 4:
        if "formal" in t_lower or "direct" in t_lower:
            return f"Dear {reviewer_name}, thank you for taking the time to share your feedback. We are pleased to learn that your experience at {business_name} met your expectations. Sincerely, The {business_name} Team."
        elif "warm" in t_lower or "friendly" in t_lower:
            return f"Hi {reviewer_name}! 😊 Thank you so much for the wonderful {rating}-star review! Our team at {business_name} is thrilled that you enjoyed your visit. Can't wait to see you again soon!"
        else:
            return f"Hi {reviewer_name}, thank you for your fantastic {rating}-star review! We're delighted to hear you had such a great experience at {business_name}. We look forward to welcoming you back again soon!"

    if rating == 3:
        if "formal" in t_lower or "direct" in t_lower:
            return f"Dear {reviewer_name}, thank you for taking the time to review {business_name}. We appreciate your constructive feedback and are committed to refining our operations. Best regards, Management."
        elif "warm" in t_lower or "friendly" in t_lower:
            return f"Hi {reviewer_name}, thanks for stopping by {business_name} and sharing your thoughts! We're happy you enjoyed parts of your visit and we're working hard to make your next visit 5-star!"
        else:
            return f"Hello {reviewer_name}, thank you for sharing your feedback. We appreciate your review and are glad you enjoyed parts of your visit to {business_name}. We are taking your notes into account for continuous improvement."

    # Negative ratings (1 or 2 stars)
    if "formal" in t_lower or "direct" in t_lower:
        return f"Dear {reviewer_name}, we acknowledge your feedback regarding your recent visit to {business_name}. We deeply regret that our standards fell short during your stay. We request that you contact our executive management directly at support@{business_name.lower().replace(' ', '')}.com so we may investigate this matter thoroughly."
    elif "warm" in t_lower or "friendly" in t_lower:
        return f"Hi {reviewer_name}, we are so sorry to hear that your experience wasn't up to par! Your happiness means everything to us at {business_name}. Please drop us a line directly so we can make this right for you personally!"
    else: # Empathetic & Professional
        if "slow_service" in issues and "food_quality" in issues:
            return f"Hi {reviewer_name}, thank you for bringing this to our attention. We are truly sorry about the long wait time and for not meeting your standards on food quality. This is not the standard we strive for at {business_name}. Please contact us directly at management@{business_name.lower().replace(' ', '')}.com so we can make this right."
        elif "slow_service" in issues:
            return f"Hi {reviewer_name}, thank you for your feedback. We're glad you visited {business_name}, but we sincerely apologize for the delay in service. We are actively optimizing our kitchen and service workflow to ensure faster service going forward."
        elif "staff_behavior" in issues:
            return f"Hi {reviewer_name}, thank you for reaching out. We deeply apologize for the disappointing interaction with our team. Sincere hospitality is our top priority, and we are addressing this directly with our staff. Please reach out to us so we can personally follow up."
        else:
            return f"Hi {reviewer_name}, thank you for sharing your feedback. We are deeply sorry that your visit to {business_name} fell short of your expectations. We take all feedback seriously and are actively working with our team to address these concerns."
