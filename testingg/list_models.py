from google import genai
from dotenv import load_dotenv
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
paths = [
    os.path.join(BASE_DIR, "key.env"),
    os.path.join(BASE_DIR, "..", "backend", "key.env"),
    os.path.join(BASE_DIR, "backend", "key.env"),
]
for path in paths:
    if os.path.exists(path):
        load_dotenv(path)
        break

api_key = os.getenv("GEMMA_API_KEY")
client = genai.Client(api_key=api_key)

for model in client.models.list():
    print(model.name)