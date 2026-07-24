"""
init_db.py
-----------
Run this file once (or any time you want to reset the database) to create
the SQLite tables used by EduCompass AI.

We now use TWO tables instead of one:
    1. users            -> login/authentication info
    2. student_profile   -> the extra career-guidance info, linked to a user
"""

import sqlite3
import os

# Same pattern as the original project: store the db next to this file.
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
db_path = os.path.join(BASE_DIR, "students.db")

connection = sqlite3.connect(db_path)
cursor = connection.cursor()

# -----------------------------------------------------------------------
# 1. USERS TABLE - holds login information
# -----------------------------------------------------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS users(

    user_id INTEGER PRIMARY KEY AUTOINCREMENT,

    full_name TEXT NOT NULL,

    email TEXT NOT NULL UNIQUE,

    password TEXT NOT NULL

)
""")

# -----------------------------------------------------------------------
# 2. STUDENT_PROFILE TABLE - holds career/profile information
#    user_id is a FOREIGN KEY that links back to users.user_id
# -----------------------------------------------------------------------
cursor.execute("""
CREATE TABLE IF NOT EXISTS student_profile(

    profile_id INTEGER PRIMARY KEY AUTOINCREMENT,

    user_id INTEGER NOT NULL,

    education_level TEXT,

    cgpa REAL,

    interests TEXT,

    skills TEXT,

    preferred_country TEXT,

    budget TEXT,

    career_goal TEXT,

    FOREIGN KEY (user_id) REFERENCES users(user_id)

)
""")

connection.commit()

print("users and student_profile tables created successfully!")

connection.close()
