from ai_service import generate_recommendations

student = {

    "education_level": "BS Computer Science",

    "cgpa": "3.7",

    "interests": "Artificial Intelligence, Programming, Machine Learning",

    "skills": "Python, C++, SQL",

    "preferred_country": "Germany",

    "budget": "Medium",

    "career_goal": "AI Engineer"

}

print("\nSending request to Gemma...\n")

result = generate_recommendations(student)

print("\n===== FINAL RESULT =====\n")

print(result)