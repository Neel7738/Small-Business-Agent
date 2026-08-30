import urllib.request
import json

# Test customer review
customer_review = "The food was great but we waited 45 minutes for a table!"

payload = {
    "model": "llama3.2:1b",
    "messages": [
        {
            "role": "system",
            "content": "You are a polite restaurant manager responding to customer reviews. Keep it under 2 sentences."
        },
        {
            "role": "user",
            "content": customer_review
        }
    ],
    "stream": False
}

req = urllib.request.Request(
    "http://localhost:11434/api/chat", 
    data=json.dumps(payload).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)

print("Drafting response instantly...")

try:
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("\n--- AI Response ---")
        print(result['message']['content'])
except Exception as e:
    print("\nConnection Error: Make sure Ollama is running!")
    print(e)
