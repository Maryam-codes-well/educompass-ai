"""
app.py
-------
EduCompass AI - Flask backend.
"""

from flask import Flask, request, jsonify, session, redirect, url_for, render_template
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
import os
from ai_service import generate_recommendations

app = Flask(__name__)
app.secret_key = "educompass-dev-secret-change-me"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(BASE_DIR, "students.db")


def get_db():
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    return connection


def login_required_redirect():
    if "user_id" not in session:
        return redirect(url_for("login"))
    return None


def get_safe_user(user_row):
    if user_row is None:
        return None
    return {
        "user_id": user_row["user_id"],
        "full_name": user_row["full_name"],
        "email": user_row["email"]
    }


def get_ai_recommendation(profile_row):
    if profile_row is None:
        return {"error": "Student profile not found."}

    student_data = {
        "education_level": profile_row["education_level"],
        "cgpa": profile_row["cgpa"],
        "interests": profile_row["interests"],
        "skills": profile_row["skills"],
        "preferred_country": profile_row["preferred_country"],
        "budget": profile_row["budget"],
        "career_goal": profile_row["career_goal"]
    }

    try:
        result = generate_recommendations(student_data)
    except Exception as e:
        print("AI recommendation error:", e)
        return {"error": f"AI service failed: {e}"}

    return result


NO_CACHE_PATHS = ("/dashboard", "/profile", "/settings")


@app.after_request
def add_no_cache_headers(response):
    if request.path in NO_CACHE_PATHS:
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
    return response


@app.route("/")
def home():
    return render_template("index.html", logged_in=("user_id" in session))


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "GET":
        return render_template("signup.html")

    full_name = request.form.get("full_name")
    email = request.form.get("email")
    password = request.form.get("password")

    hashed_password = generate_password_hash(password)
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute("""
        INSERT INTO users (full_name, email, password)
        VALUES (?, ?, ?)
        """, (full_name, email, hashed_password))
        connection.commit()
        new_user_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        connection.close()
        return "<h3>That email is already registered.</h3><a href='/signup'>Try again</a>"

    connection.close()
    session["user_id"] = new_user_id
    session["full_name"] = full_name
    return redirect(url_for("profile"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        return render_template("login.html")

    email = request.form.get("email")
    password = request.form.get("password")

    connection = get_db()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = cursor.fetchone()
    connection.close()

    if user is None or not check_password_hash(user["password"], password):
        return "<h3>Invalid email or password.</h3><a href='/login'>Try again</a>"

    session["user_id"] = user["user_id"]
    session["full_name"] = user["full_name"]
    return redirect(url_for("dashboard"))


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("home"))


# ---------------------------------------------------------------------------
# STUDENT PROFILE
# ---------------------------------------------------------------------------
@app.route("/profile", methods=["GET", "POST"])
def profile():

    redirect_response = login_required_redirect()
    if redirect_response:
        return redirect_response

    user_id = session["user_id"]

    if request.method == "GET":
        # ---- THE FIX ----
        # Previously this branch was just:
        #     return render_template("profile.html")
        # with no database lookup at all, so the page had no way to know
        # a profile already existed — it always rendered the blank
        # "Let's get to know you" onboarding form.
        #
        # Now we fetch both the user row and the student_profile row (if
        # any) and pass them into the template. profile.html uses
        # `profile` to decide what to show:
        #   - profile is None   -> onboarding form (first-time user)
        #   - profile is a dict -> read-only profile view, with an
        #                          "Edit Profile" button that reveals
        #                          the same form pre-filled with this data
        connection = get_db()
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
        user_row = cursor.fetchone()
        cursor.execute("SELECT * FROM student_profile WHERE user_id = ?", (user_id,))
        profile_row = cursor.fetchone()
        connection.close()

        return render_template(
            "profile.html",
            user=get_safe_user(user_row),
            profile=dict(profile_row) if profile_row else None
        )

    # ---- POST: save / update the profile ----
    education_level = request.form.get("education_level")
    cgpa = request.form.get("cgpa")
    interests = request.form.get("interests")
    skills = request.form.get("skills")
    preferred_country = request.form.get("preferred_country")
    budget = request.form.get("budget")
    career_goal = request.form.get("career_goal")

    # NOTE: the form also has a `current_country` field, but the
    # student_profile table (education_level, cgpa, interests, skills,
    # preferred_country, budget, career_goal) has no column for it, so it
    # isn't read or saved here. If you want "Current country" persisted
    # and pre-filled on return visits too, that needs a migration to add
    # a current_country column to student_profile, plus one more
    # request.form.get("current_country") line here.

    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("SELECT profile_id FROM student_profile WHERE user_id = ?", (user_id,))
    existing = cursor.fetchone()

    if existing:
        cursor.execute("""
        UPDATE student_profile
        SET education_level = ?, cgpa = ?, interests = ?, skills = ?,
            preferred_country = ?, budget = ?, career_goal = ?
        WHERE user_id = ?
        """, (education_level, cgpa, interests, skills,
              preferred_country, budget, career_goal, user_id))
    else:
        cursor.execute("""
        INSERT INTO student_profile
        (user_id, education_level, cgpa, interests, skills,
         preferred_country, budget, career_goal)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (user_id, education_level, cgpa, interests, skills,
              preferred_country, budget, career_goal))

    connection.commit()
    connection.close()

    # First-time save -> onboarding is "done", go see the dashboard.
    # Editing an existing profile -> go back to /profile so the updated
    # values are immediately visible in the read-only view, proving the
    # database actually updated.
    if existing:
        return redirect(url_for("profile"))
    return redirect(url_for("dashboard"))


@app.route("/dashboard")
def dashboard():
    redirect_response = login_required_redirect()
    if redirect_response:
        return redirect_response

    user_id = session["user_id"]
    connection = get_db()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
    user = cursor.fetchone()
    cursor.execute("SELECT * FROM student_profile WHERE user_id = ?", (user_id,))
    profile_row = cursor.fetchone()
    connection.close()

    if profile_row is None:
        return redirect(url_for("profile"))

    return render_template(
        "dashboard.html",
        user=get_safe_user(user),
        profile=dict(profile_row)
    )


@app.route("/settings")
def settings():
    redirect_response = login_required_redirect()
    if redirect_response:
        return redirect_response

    user_id = session["user_id"]
    connection = get_db()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
    user = cursor.fetchone()
    connection.close()

    return render_template("settings.html", user=get_safe_user(user))


@app.route("/student-profile/<int:user_id>")
def student_profile_api(user_id):
    connection = get_db()
    cursor = connection.cursor()
    cursor.execute("SELECT * FROM users WHERE user_id = ?", (user_id,))
    user = cursor.fetchone()
    cursor.execute("SELECT * FROM student_profile WHERE user_id = ?", (user_id,))
    profile_row = cursor.fetchone()
    connection.close()

    if user is None:
        return jsonify({"message": "Student not found"}), 404

    return jsonify({
        "user_id": user["user_id"],
        "full_name": user["full_name"],
        "email": user["email"],
        "profile": dict(profile_row) if profile_row else None
    })


@app.route("/recommendation")
def recommendation():
    profile_row = None
    if "user_id" in session:
        connection = get_db()
        cursor = connection.cursor()
        cursor.execute("SELECT * FROM student_profile WHERE user_id = ?", (session["user_id"],))
        profile_row = cursor.fetchone()
        connection.close()

    return jsonify(get_ai_recommendation(profile_row))


if __name__ == "__main__":
    app.run(debug=True)
