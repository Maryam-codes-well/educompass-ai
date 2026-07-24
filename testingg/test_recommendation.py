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

print("API Key Loaded:", api_key is not None)

client = genai.Client(api_key=api_key)

# Find prompt.txt in the same folder as this file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
prompt_path = os.path.join(BASE_DIR, "prompt.txt")

# Read prompt
with open(prompt_path, "r", encoding="utf-8") as file:
    prompt = file.read()

# Sample student data
student_data = {
    "education_level": "BS Computer Science",
    "cgpa": "3.7",
    "interests": "Artificial Intelligence, Programming, Machine Learning",
    "skills": "Python, C++, SQL",
    "preferred_country": "Germany",
    "budget": "Medium",
    "career_goal": "AI Engineer"
}

# Replace placeholders
for key, value in student_data.items():
    prompt = prompt.replace(f"{{{key}}}", value)

print("Sending request to Gemma...")

try:
    response = client.models.generate_content(
        model="gemma-4-26b-a4b-it",
        contents=prompt
    )

    print("\n===== GEMMA RESPONSE =====\n")
    print(response.text)

except Exception as e:
    print("\nAn error occurred:")
    print(e)