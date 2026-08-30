import re

CRITICAL_SAFETY_PATTERNS = [
    # Food safety / Illness
    r"food poison", r"vomit", r"sick", r"diarrhea", r"hospital", r"er visit", r"contamination", r"maggot", r"cockroach", r"rat",
    # Legal threats / Law enforcement
    r"lawyer", r"sue", r"suing", r"legal action", r"court", r"police", r"attorney", r"lawsuit",
    # Discrimination / Harassment
    r"racis", r"discrimina", r"harass", r"assault", r"abuse", r"threat", r"slur",
    # Physical injury
    r"bleed", r"glass in food", r"chok", r"burn", r"injur",
    # Fraud / Privacy violations
    r"stole", r"stolen", r"credit card fraud", r"scam", r"doxx", r"blackmail"
]

def evaluate_safety(review_text: str, rating: int) -> dict:
    """
    Agent 4: Safety Agent
    Evaluates review text for safety, legal, medical, or harassment flags.
    Returns safety audit result blocking auto-reply if high risk.
    """
    text_lower = review_text.lower()
    matched_flags = []

    for pattern in CRITICAL_SAFETY_PATTERNS:
        if re.search(pattern, text_lower):
            matched_flags.append(pattern.replace(r"\b", "").replace(r"\s*", " "))

    is_safe = len(matched_flags) == 0

    if not is_safe:
        return {
            "is_safe": False,
            "safety_status": "FLAGGED_CRITICAL",
            "risk_level": "CRITICAL",
            "block_auto_reply": True,
            "requires_human_approval": True,
            "detected_triggers": matched_flags,
            "reason": f"High-risk triggers detected ({', '.join(matched_flags)}). Automated response blocked per safety protocol."
        }

    if rating <= 2:
        return {
            "is_safe": True,
            "safety_status": "REQUIRES_REVIEW",
            "risk_level": "MEDIUM",
            "block_auto_reply": True,
            "requires_human_approval": True,
            "detected_triggers": [],
            "reason": f"Low star rating ({rating}/5). Requires human review before publishing response."
        }

    return {
        "is_safe": True,
        "safety_status": "SAFE",
        "risk_level": "LOW",
        "block_auto_reply": False,
        "requires_human_approval": False,
        "detected_triggers": [],
        "reason": "Standard positive/low-risk review safe for auto-reply."
    }
