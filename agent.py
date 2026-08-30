import urllib.request
import json

# 1. The fake customer review
customer_review = "The food was great but we waited 45 minutes for a table!"

# 2. Package the instructions for the API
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

# 3. Fire the request directly to your local Ollama server
req = urllib.request.Request(
    "http://localhost:11434/api/chat", 
    data=json.dumps(payload).encode('utf-8'),
    headers={'Content-Type': 'application/json'}
)

print("Drafting response instantly...")

# 4. Read and print the result
try:
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("\n--- AI Response ---")
        print(result['message']['content'])
except Exception as e:
    print("\nConnection Error: Make sure Ollama is running!")
    print(e)