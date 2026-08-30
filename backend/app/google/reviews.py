import httpx
import uuid
import datetime

class GoogleReviewsClient:
    """
    Official Google Business Profile Reviews API client helper.
    Endpoint: https://mybusiness.googleapis.com/v4/{name=accounts/*/locations/*}/reviews
    """
    def __init__(self, access_token: str = None):
        self.access_token = access_token or "mock_access_token"

    def fetch_google_reviews(self, location_name: str = "accounts/10987654321/locations/5544332211"):
        """
        Lists customer reviews for a Google Business Profile location.
        """
        if self.access_token == "mock_access_token":
            # Realistic synthetic Google reviews dataset matching problem statement examples
            return [
                {
                    "reviewId": "g_rev_101",
                    "reviewer": {"displayName": "Marcus Vance"},
                    "starRating": "FIVE",
                    "comment": "Outstanding handmade pasta! The truffle tagliatelle was divine and service was warm and welcoming.",
                    "createTime": (datetime.datetime.utcnow() - datetime.timedelta(hours=2)).isoformat() + "Z"
                },
                {
                    "reviewId": "g_rev_102",
                    "reviewer": {"displayName": "Sarah Jenkins"},
                    "starRating": "TWO",
                    "comment": "Food was great but the service was extremely slow. Waited almost 45 minutes for our table and main dishes!",
                    "createTime": (datetime.datetime.utcnow() - datetime.timedelta(hours=5)).isoformat() + "Z"
                },
                {
                    "reviewId": "g_rev_103",
                    "reviewer": {"displayName": "David Miller"},
                    "starRating": "ONE",
                    "comment": "Terrible experience. Staff was extremely rude when we asked about our delay. Overpriced for poor service.",
                    "createTime": (datetime.datetime.utcnow() - datetime.timedelta(days=1)).isoformat() + "Z"
                },
                {
                    "reviewId": "g_rev_104",
                    "reviewer": {"displayName": "Elena Rostova"},
                    "starRating": "ONE",
                    "comment": "WARNING: Severe food poisoning after eating the seafood risotto! Spent the entire night sick in the hospital. Contacting my lawyer!",
                    "createTime": (datetime.datetime.utcnow() - datetime.timedelta(days=2)).isoformat() + "Z"
                },
                {
                    "reviewId": "g_rev_105",
                    "reviewer": {"displayName": "Brian Kowalski"},
                    "starRating": "FOUR",
                    "comment": "Good pizza crust and great wine list, though parking was a nightmare to find near the restaurant.",
                    "createTime": (datetime.datetime.utcnow() - datetime.timedelta(days=3)).isoformat() + "Z"
                }
            ]

        url = f"https://mybusiness.googleapis.com/v4/{location_name}/reviews"
        headers = {"Authorization": f"Bearer {self.access_token}"}
        resp = httpx.get(url, headers=headers)
        return resp.json().get("reviews", [])

    def publish_review_reply(self, review_name: str, reply_text: str):
        """
        Publishes an authorized reply to a specific Google Review.
        PUT https://mybusiness.googleapis.com/v4/{name=accounts/*/locations/*/reviews/*}/reply
        """
        if self.access_token == "mock_access_token":
            return {
                "success": True,
                "replyId": f"google_reply_{uuid.uuid4().hex[:8]}",
                "comment": reply_text,
                "updateTime": datetime.datetime.utcnow().isoformat() + "Z"
            }

        url = f"https://mybusiness.googleapis.com/v4/{review_name}/reply"
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        body = {"comment": reply_text}
        resp = httpx.put(url, json=body, headers=headers)
        return resp.json()
