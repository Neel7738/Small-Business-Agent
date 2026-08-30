from collections import Counter
from typing import List
from datetime import datetime, timedelta

def aggregate_recurring_issues(reviews_data: List[dict]) -> dict:
    """
    Agent 5: Insight Agent
    Aggregates historical review data to detect recurring complaints, issue frequency, severity, and actionable recommendations.
    """
    issue_counter = Counter()
    category_counter = Counter()
    total_reviews = len(reviews_data)
    negative_reviews = 0

    for rev in reviews_data:
        rating = rev.get("rating", 5)
        if rating <= 3:
            negative_reviews += 1
            
        analysis = rev.get("analysis") or {}
        issues = analysis.get("issues") or []
        category = rev.get("category") or analysis.get("category") or "general"
        
        category_counter[category] += 1
        for issue in issues:
            issue_counter[issue] += 1

    top_issues = []
    for issue_name, count in issue_counter.most_common(10):
        severity = "low"
        if count > total_reviews * 0.3:
            severity = "high"
        elif count > total_reviews * 0.15:
            severity = "medium"

        recommendation = generate_recommendation_for_issue(issue_name, count)
        top_issues.append({
            "issue_name": issue_name.replace("_", " ").title(),
            "raw_key": issue_name,
            "frequency": count,
            "severity": severity,
            "recommendation": recommendation,
            "trend_summary": f"'{issue_name.replace('_', ' ').title()}' appeared in {count} reviews recently."
        })

    # Summary insight statements
    insights = []
    if issue_counter:
        top_key, top_count = issue_counter.most_common(1)[0]
        insights.append(f"Primary operational bottleneck: '{top_key.replace('_', ' ').title()}' has appeared in {top_count} customer reviews.")
    
    if negative_reviews > 0:
        pct = round((negative_reviews / total_reviews) * 100, 1) if total_reviews else 0
        insights.append(f"{pct}% of incoming reviews express dissatisfaction or require action.")

    return {
        "total_analyzed": total_reviews,
        "negative_count": negative_reviews,
        "top_issues": top_issues,
        "category_distribution": dict(category_counter),
        "insights": insights
    }

def generate_recommendation_for_issue(issue_name: str, count: int) -> str:
    issue_clean = issue_name.lower()
    if "slow_service" in issue_clean or "delay" in issue_clean:
        return "Review kitchen capacity and table-service workflows during peak dining hours. Consider pre-prep for high-order dishes."
    elif "staff_behavior" in issue_clean or "attitude" in issue_clean:
        return "Conduct a hospitality refresher session for front-of-house staff emphasizing customer empathy and active conflict resolution."
    elif "food_quality" in issue_clean or "taste" in issue_clean:
        return "Inspect kitchen line temperature controls and audit recipe consistency across shifts."
    elif "pricing" in issue_clean:
        return "Evaluate portion sizes or communicate item value/quality on menus to address customer price perception."
    elif "cleanliness" in issue_clean:
        return "Increase sanitation schedule frequency for dining area and restrooms with hourly manager sign-offs."
    else:
        return "Schedule an internal team review to monitor customer feedback and optimize service delivery."
