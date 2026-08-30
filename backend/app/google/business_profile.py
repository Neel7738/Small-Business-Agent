import httpx
from app.config import settings

class GoogleBusinessProfileClient:
    """
    Official Google Business Profile API client helper.
    Interacts with https://mybusinessaccountmanagement.googleapis.com and Business Information APIs.
    """
    def __init__(self, access_token: str = None):
        self.access_token = access_token or "mock_access_token"

    def get_accounts(self):
        if self.access_token == "mock_access_token":
            return [
                {
                    "name": "accounts/10987654321",
                    "accountName": "La Bella Italia Restaurant Group",
                    "type": "LOCATION_GROUP"
                }
            ]
        headers = {"Authorization": f"Bearer {self.access_token}"}
        # Production endpoint
        resp = httpx.get("https://mybusinessaccountmanagement.googleapis.com/v1/accounts", headers=headers)
        return resp.json().get("accounts", [])

    def get_locations(self, account_id: str):
        if self.access_token == "mock_access_token":
            return [
                {
                    "name": f"{account_id}/locations/5544332211",
                    "locationName": "La Bella Italia - Downtown",
                    "primaryCategory": {"displayName": "Italian Restaurant"},
                    "storefrontAddress": {"addressLines": ["123 Main Street"], "locality": "San Francisco"}
                }
            ]
        headers = {"Authorization": f"Bearer {self.access_token}"}
        resp = httpx.get(f"https://mybusinessbusinessinformation.googleapis.com/v1/{account_id}/locations", headers=headers)
        return resp.json().get("locations", [])
