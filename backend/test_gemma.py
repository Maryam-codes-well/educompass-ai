from google import genai
from dotenv import load_dotenv
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
env_path = os.path.join(BASE_DIR, "key.env")
load_dotenv(env_path)

api_key = os.getenv("GEMMA_API_KEY")
client = genai.Client(api_key=api_key)

response = client.models.generate_content(
    model="gemma-3-27b-it",
    contents="Say hello to the EduCompass AI team!"
)

print(response.text)