from flask import Flask, request, jsonify, render_template, redirect, url_for, session
from flask_cors import CORS
from groq import Groq
import json
import os
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)
app.secret_key = os.getenv("SECRET_KEY", "dev_secret_key")

groq_api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=groq_api_key) if groq_api_key else None

USERS_FILE = "users.json"


def load_users():
    if not os.path.exists(USERS_FILE):
        return {}
    with open(USERS_FILE, "r") as f:
        return json.load(f)


def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f, indent=4)


def is_logged_in():
    return "user_email" in session


def get_current_user():
    if not is_logged_in():
        return None
    users = load_users()
    return users.get(session["user_email"])


@app.route("/")
def home():
    if not is_logged_in():
        return redirect(url_for("login"))
    return render_template(
        "index.html",
        email=session["user_email"],
        name=session.get("user_name", "Student")
    )


@app.route("/profile")
def profile():
    if not is_logged_in():
        return redirect(url_for("login"))
    users = load_users()
    user = users.get(session["user_email"], {})
    return render_template("profile.html", user=user, email=session["user_email"])


@app.route("/update-profile", methods=["POST"])
def update_profile():
    if not is_logged_in():
        return jsonify({"success": False, "message": "Not logged in"}), 401

    data = request.get_json()
    users = load_users()
    email = session["user_email"]

    if email not in users:
        return jsonify({"success": False, "message": "User not found"}), 404

    users[email]["bio"] = data.get("bio", "")
    users[email]["avatar"] = data.get("avatar", "🧑‍🎓")
    users[email]["goal"] = data.get("goal", 60)

    save_users(users)
    return jsonify({"success": True})


@app.route("/save-study-session", methods=["POST"])
def save_study_session():
    if not is_logged_in():
        return jsonify({"success": False, "message": "Not logged in"}), 401

    data = request.get_json()
    users = load_users()
    email = session["user_email"]

    if email not in users:
        return jsonify({"success": False, "message": "User not found"}), 404

    today = datetime.now().strftime("%Y-%m-%d")
    day_name = datetime.now().strftime("%a")

    if "study_sessions" not in users[email]:
        users[email]["study_sessions"] = {}

    if today not in users[email]["study_sessions"]:
        users[email]["study_sessions"][today] = {
            "minutes": 0,
            "day": day_name
        }

    users[email]["study_sessions"][today]["minutes"] += data.get("minutes", 0)

    save_users(users)
    return jsonify({"success": True})


@app.route("/get-weekly-data", methods=["GET"])
def get_weekly_data():
    if not is_logged_in():
        return jsonify({"success": False, "message": "Not logged in"}), 401

    users = load_users()
    email = session["user_email"]

    if email not in users:
        return jsonify({"success": False, "message": "User not found"}), 404

    sessions = users[email].get("study_sessions", {})
    weekly = []

    for i in range(6, -1, -1):
        date = (datetime.now() - timedelta(days=i)).strftime("%Y-%m-%d")
        day = (datetime.now() - timedelta(days=i)).strftime("%a")
        minutes = sessions.get(date, {}).get("minutes", 0)
        weekly.append({"day": day, "minutes": minutes})

    return jsonify({"success": True, "data": weekly})


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        data = request.get_json()
        email = data.get("email", "").lower().strip()
        password = data.get("password", "")
        users = load_users()

        if email not in users:
            return jsonify({
                "success": False,
                "message": "Email not found. Please sign up first."
            })

        if not check_password_hash(users[email]["password"], password):
            return jsonify({
                "success": False,
                "message": "Wrong password. Please try again."
            })

        session["user_email"] = email
        session["user_name"] = users[email]["name"]

        return jsonify({"success": True})

    return render_template("login.html")


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        data = request.get_json()
        name = data.get("name", "").strip()
        email = data.get("email", "").lower().strip()
        password = data.get("password", "")

        if not name or not email or not password:
            return jsonify({
                "success": False,
                "message": "Please fill in all fields."
            })

        if len(password) < 6:
            return jsonify({
                "success": False,
                "message": "Password must be at least 6 characters."
            })

        users = load_users()

        if email in users:
            return jsonify({
                "success": False,
                "message": "Email already registered. Please login."
            })

        users[email] = {
            "name": name,
            "password": generate_password_hash(password, method="pbkdf2:sha256"),
            "bio": "",
            "avatar": "🧑‍🎓",
            "goal": 60,
            "study_sessions": {},
            "joined": datetime.now().strftime("%B %Y")
        }

        save_users(users)
        session["user_email"] = email
        session["user_name"] = name

        return jsonify({"success": True})

    return render_template("signup.html")


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


@app.route("/generate-flashcards", methods=["POST"])
def generate_flashcards():
    if not is_logged_in():
        return jsonify({"error": "Not logged in"}), 401

    if client is None:
        return jsonify({"error": "GROQ_API_KEY is not set"}), 500

    data = request.get_json()
    notes = data.get("notes", "").strip()

    if not notes:
        return jsonify({"error": "No notes provided"}), 400

    try:
        message = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{
                "role": "user",
                "content": f"""Read these study notes and create 8 flashcards.
Each flashcard has a TERM and a DEFINITION.
Return ONLY a JSON array, no extra text.
Format: [{{"term":"...","definition":"..."}}]

Notes:
{notes}"""
            }]
        )

        return jsonify({"result": message.choices[0].message.content})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/generate-quiz", methods=["POST"])
def generate_quiz():
    if not is_logged_in():
        return jsonify({"error": "Not logged in"}), 401

    if client is None:
        return jsonify({"error": "GROQ_API_KEY is not set"}), 500

    data = request.get_json()
    notes = data.get("notes", "").strip()
    difficulty = data.get("difficulty", "medium").lower()

    if not notes:
        return jsonify({"error": "No notes provided"}), 400

    if difficulty not in ["easy", "medium", "hard"]:
        difficulty = "medium"

    difficulty_prompt = {
        "easy": "Create SIMPLE questions testing basic facts and definitions.",
        "medium": "Create MODERATE questions testing understanding and concepts.",
        "hard": "Create CHALLENGING questions testing deep understanding and application."
    }

    try:
        message = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{
                "role": "user",
                "content": f"""Read these study notes and create 5 multiple choice quiz questions.
Difficulty level: {difficulty.upper()} - {difficulty_prompt[difficulty]}
Each question has 4 options and one correct answer.
Return ONLY a JSON array, no extra text.
Format: [{{"question":"...","options":["A. ...","B. ...","C. ...","D. ..."],"correct":0}}]
where correct is the index (0,1,2,3) of the right answer.

Notes:
{notes}"""
            }]
        )

        return jsonify({"result": message.choices[0].message.content})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)