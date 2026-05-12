# AI Study Buddy

AI Study Buddy is a Flask web application that turns study notes into flashcards, quizzes, and progress tracking tools. It combines a simple student account system with Groq-powered study generation so learners can move from raw notes to active recall practice quickly.

## Features

- Account signup and login with hashed passwords
- AI-generated flashcards from pasted notes
- Multiple-choice quiz generation with difficulty levels
- Quiz scoring and attempt history
- Student profile with avatar, bio, daily study goal, and weekly progress chart
- Study session tracking stored per user
- Responsive HTML, CSS, and JavaScript interface

## Tech Stack

| Area | Tools |
| --- | --- |
| Backend | Python, Flask, Flask-CORS |
| Frontend | HTML, CSS, JavaScript |
| AI | Groq API, llama-3.3-70b-versatile |
| Auth | Flask sessions, Werkzeug password hashing |
| Storage | JSON file storage |
| Charts | Chart.js |
| Deployment | Gunicorn, Procfile |

## Project Structure

```text
Study-Buddy/
├── Procfile
├── README.md
└── studdy_buddy/
    ├── app.py
    ├── requirements.txt
    ├── users.json
    ├── static/
    │   ├── auth.css
    │   ├── script.js
    │   └── style.css
    └── templates/
        ├── index.html
        ├── login.html
        ├── profile.html
        └── signup.html
```

## Getting Started

### 1. Open the App Folder

```bash
cd studdy_buddy
```

### 2. Create a Virtual Environment

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file inside `studdy_buddy/`:

```env
GROQ_API_KEY=your_groq_api_key
SECRET_KEY=choose_a_secure_secret_key
```

### 5. Run Locally

```bash
python app.py
```

Open the app:

```text
http://127.0.0.1:8080
```

## Security Notes

- User passwords are hashed with Werkzeug before being stored.
- API keys and secret values should live in `.env`, not in source code.
- `users.json` is local development storage and should be replaced with a database before production use.

## Roadmap

- Add PDF or image note uploads
- Export flashcards for offline study
- Add dark mode
- Move user data from JSON storage to a database
- Deploy a hosted demo

## Author

Sandeep Shah
