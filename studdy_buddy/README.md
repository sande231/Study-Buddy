# 🧠 AI Study Buddy

> Turn your boring notes into flashcards and quizzes in seconds — powered by AI.

I built this project because I was tired of spending hours making flashcards manually.
Now I just paste my notes and let AI do the hard work. It works for any subject —
history, science, coding, languages, anything.

---

## 🎯 What does it do?

You paste your study notes. The app reads them and instantly creates:

- **Flashcards** you can flip through to test your memory
- **Quiz questions** with multiple choice answers and instant scoring
- **A progress report** so you can see how you're improving over time

That's it. Simple, fast, and actually useful.

---

## ✨ Everything that's included

### 📚 Study Tools
- Paste any notes and generate **8 flashcards** instantly
- Flip cards to reveal definitions
- Mark cards as **Learned** and track your progress
- Generate a **5-question quiz** from your notes
- Choose difficulty — **Easy, Medium, or Hard**
- See your score at the end with a full question breakdown

### 🎓 Student Portal
- Create your own **profile** with a custom avatar and bio
- Set a **daily study goal** in minutes
- See **how long you studied today**
- View a **weekly bar chart** of your study time
- Track your **study streak** — how many days in a row you showed up

### 🔐 Accounts
- Sign up with email and password
- Secure login — passwords are hashed, never stored as plain text
- Your data is saved to your account

### 📊 Progress Tracking
- Score history — every quiz attempt is saved
- Summary card after each quiz showing right and wrong answers
- Progress bar showing how many flashcards you've learned

---

## 🛠️ What I built this with

| Layer | Tool |
|-------|------|
| Backend | Python + Flask |
| Frontend | HTML, CSS, JavaScript |
| AI | Groq API — llama-3.3-70b-versatile |
| Auth | Flask Sessions + Werkzeug |
| Storage | JSON file |
| Charts | Chart.js |

I chose this stack because it's beginner friendly, runs locally with no complicated setup, and gets the job done without overengineering anything.

---

## 🚀 Running this on your own machine

You'll need Python 3.8 or higher installed. That's it.

### Step 1 — Get into the project folder
```bash
cd studdy_buddy
```

### Step 2 — Create a virtual environment
```bash
python3 -m venv venv
source venv/bin/activate
```

### Step 3 — Install the dependencies
```bash
pip install flask flask-cors groq werkzeug
```

### Step 4 — Add your Groq API key

Get a free key at [console.groq.com](https://console.groq.com) — takes 2 minutes,
no credit card needed.

Then open `app.py` and find this line:
```python
client = Groq(api_key="your_groq_api_key_here")
```
Replace it with your real key.

### Step 5 — Start the app
```bash
python app.py
```

### Step 6 — Open it in Chrome
```
http://127.0.0.1:8080
```

Create an account and you're ready to go.

---

## 📁 How the project is organized
```
studdy_buddy/
│
├── app.py                  # All the backend logic lives here
├── users.json              # Where user accounts get saved
├── requirements.txt        # List of Python packages needed
│
├── templates/              # All the HTML pages
│   ├── index.html          # The main study dashboard
│   ├── login.html          # Login page
│   ├── signup.html         # Sign up page
│   └── profile.html        # Student profile + weekly chart
│
├── static/                 # CSS and JavaScript
│   ├── style.css           # Styles for the main dashboard
│   ├── auth.css            # Styles for login and signup
│   └── script.js           # All the frontend behaviour
│
└── venv/                   # Your virtual environment (don't touch this)
```

---

## 🙋 Frequently asked questions

**Is this free to use?**
Yes. Groq gives you a generous free tier — more than enough to study with.

**Does it work for any subject?**
Yes. History, biology, coding, law, languages — anything you can write notes about.

**Is my data private?**
Your data is stored locally on your own machine in a `users.json` file.
Nothing is sent to any external server except your notes going to Groq to
generate the flashcards and quiz.

**Can I use this without an account?**
No — you need to sign up so your progress and study data can be saved.

---

## 🗺️ What I want to add next

- [ ] Dark mode
- [ ] Export flashcards as PDF
- [ ] Timer for quiz questions
- [ ] Upload a PDF or image of notes instead of pasting text
- [ ] Deploy online so anyone can use it without installing anything



## 👨‍💻 About

Built by **Sandeep** in March 2026 as a personal project to make studying less painful.
