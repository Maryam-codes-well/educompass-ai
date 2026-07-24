from google import genai
from dotenv import load_dotenv
import os
import json

# ======================================================
# Load Environment Variables
# ======================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

env_path = os.path.join(BASE_DIR, "key.env")   

load_dotenv(env_path)

api_key = os.getenv("GEMMA_API_KEY")

if not api_key:
    raise ValueError("GEMMA_API_KEY not found in environment variables.")

client = genai.Client(api_key=api_key)

# ======================================================
# Load Prompt Template
# ======================================================

prompt_path = os.path.join(BASE_DIR, "prompt.txt")

with open(prompt_path, "r", encoding="utf-8") as file:
    PROMPT_TEMPLATE = file.read()


# ======================================================
# Generate AI Recommendations
# ======================================================

def generate_recommendations(student_data):
    """
    Generates personalized career recommendations
    using the Gemma 4 model.

    Parameters:
        student_data (dict): Student profile information.

    Returns:
        dict: AI-generated recommendations in JSON format.
    """

    prompt = PROMPT_TEMPLATE

    # Replace placeholders with student data
    for key, value in student_data.items():
        prompt = prompt.replace(f"{{{key}}}", str(value))

    try:
        response = client.models.generate_content(
            model="gemma-4-26b-a4b-it",
            contents=prompt
        )

        return json.loads(response.text)

    except json.JSONDecodeError:
        return {
            "error": "Gemma returned invalid JSON.",
            "raw_response": response.text
        }

    except Exception as e:
        return {
            "error": str(e)
        }