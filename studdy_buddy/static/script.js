let correctAnswers = [];
let userAnswers = [];
let currentDifficulty = "easy";
let scoreHistory = [];
let learnedCards = [];
let currentFlashcards = [];
let currentQuestions = [];

// STATS
let stats = JSON.parse(localStorage.getItem("studyStats")) || {
    totalSessions: 0,
    totalQuizzes: 0,
    totalScore: 0,
    totalCards: 0,
    lastStudyDate: null,
    streak: 0
};

// Load stats on page load
window.onload = function() {
    updateStreak();
    updateProgressReport();
};

function updateStreak() {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (stats.lastStudyDate === today) {
        // already studied today
    } else if (stats.lastStudyDate === yesterday) {
        stats.streak += 1;
        stats.lastStudyDate = today;
    } else if (stats.lastStudyDate !== today) {
        stats.streak = 1;
        stats.lastStudyDate = today;
    }

    saveStats();
    document.getElementById("streak-count").textContent = stats.streak;
}

function updateProgressReport() {
    document.getElementById("total-sessions").textContent = stats.totalSessions;
    document.getElementById("total-quizzes").textContent = stats.totalQuizzes;
    document.getElementById("total-cards").textContent = stats.totalCards;

    const avg = stats.totalQuizzes > 0
        ? Math.round(stats.totalScore / stats.totalQuizzes) + "%"
        : "0%";
    document.getElementById("avg-score").textContent = avg;
}

function saveStats() {
    localStorage.setItem("studyStats", JSON.stringify(stats));
}

function resetAllStats() {
    if (confirm("Are you sure you want to reset all your stats?")) {
        stats = {
            totalSessions: 0,
            totalQuizzes: 0,
            totalScore: 0,
            totalCards: 0,
            lastStudyDate: null,
            streak: 0
        };
        saveStats();
        updateProgressReport();
        document.getElementById("streak-count").textContent = 0;
        scoreHistory = [];
        document.getElementById("score-list").innerHTML = "";
        document.getElementById("score-history").style.display = "none";
    }
}

function setDifficulty(level) {
    currentDifficulty = level;
    document.querySelectorAll(".diff-btn").forEach(btn => btn.classList.remove("active"));
    document.getElementById(level + "-btn").classList.add("active");
}

function generateFlashcards() {
    const notes = document.getElementById("notes").value.trim();
    if (!notes) { alert("Please paste some notes first!"); return; }

    showLoading(true);
    disableButtons(true);

    fetch("/generate-flashcards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notes })
    })
    .then(res => res.json())
    .then(data => {
        const flashcards = JSON.parse(data.result);
        currentFlashcards = flashcards;
        learnedCards = new Array(flashcards.length).fill(false);

        stats.totalSessions += 1;
        saveStats();
        updateProgressReport();
        updateStreak();

        renderFlashcards(flashcards);
        showLoading(false);
        disableButtons(false);
    })
    .catch(() => {
        alert("Something went wrong. Please try again!");
        showLoading(false);
        disableButtons(false);
    });
}

function generateQuiz() {
    const notes = document.getElementById("notes").value.trim();
    if (!notes) { alert("Please paste some notes first!"); return; }

    showLoading(true);
    disableButtons(true);

    fetch("/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes: notes, difficulty: currentDifficulty })
    })
    .then(res => res.json())
    .then(data => {
        const questions = JSON.parse(data.result);
        currentQuestions = questions;

        stats.totalSessions += 1;
        saveStats();
        updateProgressReport();
        updateStreak();

        renderQuiz(questions);
        showLoading(false);
        disableButtons(false);
    })
    .catch(() => {
        alert("Something went wrong. Please try again!");
        showLoading(false);
        disableButtons(false);
    });
}

function renderFlashcards(flashcards) {
    const container = document.getElementById("flashcards-container");
    const section = document.getElementById("flashcards-section");

    container.innerHTML = "";
    updateProgress();

    flashcards.forEach((card, index) => {
        const div = document.createElement("div");
        div.className = "flashcard";
        div.id = "card-" + index;
        div.innerHTML = `
            <div class="flashcard-top">
                <div class="term">📌 ${card.term}</div>
                <button class="learned-btn" id="learned-${index}"
                    onclick="toggleLearned(event, ${index})">✓ Learned</button>
            </div>
            <div class="definition">${card.definition}</div>
            <div class="flip-hint">👆 Tap to reveal definition</div>
        `;
        div.onclick = (e) => {
            if (e.target.classList.contains("learned-btn")) return;
            div.classList.toggle("flipped");
            const hint = div.querySelector(".flip-hint");
            hint.textContent = div.classList.contains("flipped")
                ? "👆 Tap to hide"
                : "👆 Tap to reveal definition";
        };
        container.appendChild(div);
    });

    section.style.display = "block";
}

function toggleLearned(event, index) {
    event.stopPropagation();
    learnedCards[index] = !learnedCards[index];

    const card = document.getElementById("card-" + index);
    const btn = document.getElementById("learned-" + index);
    card.classList.toggle("learned", learnedCards[index]);
    btn.classList.toggle("active", learnedCards[index]);

    if (learnedCards[index]) {
        stats.totalCards += 1;
    } else {
        stats.totalCards = Math.max(0, stats.totalCards - 1);
    }

    saveStats();
    updateProgressReport();
    updateProgress();
}

function updateProgress() {
    const total = currentFlashcards.length;
    const learned = learnedCards.filter(Boolean).length;
    const percent = total > 0 ? (learned / total) * 100 : 0;
    document.getElementById("progress-text").textContent = `${learned} of ${total} learned`;
    document.getElementById("progress-bar").style.width = percent + "%";
}

function resetProgress() {
    learnedCards = new Array(currentFlashcards.length).fill(false);
    document.querySelectorAll(".flashcard").forEach(card => card.classList.remove("learned"));
    document.querySelectorAll(".learned-btn").forEach(btn => btn.classList.remove("active"));
    updateProgress();
}

function renderQuiz(questions) {
    const container = document.getElementById("quiz-container");
    const section = document.getElementById("quiz-section");
    const scoreDiv = document.getElementById("score");
    const badge = document.getElementById("difficulty-badge");
    const summaryCard = document.getElementById("summary-card");

    container.innerHTML = "";
    scoreDiv.style.display = "none";
    summaryCard.style.display = "none";
    correctAnswers = [];
    userAnswers = new Array(questions.length).fill(null);

    badge.textContent = currentDifficulty.charAt(0).toUpperCase() + currentDifficulty.slice(1);
    badge.className = "badge " + currentDifficulty;

    questions.forEach((q, qIndex) => {
        correctAnswers.push(q.correct);
        const div = document.createElement("div");
        div.className = "quiz-item";
        let optionsHTML = q.options.map((opt, oIndex) => `
            <button class="option" id="opt-${qIndex}-${oIndex}"
                onclick="selectAnswer(${qIndex}, ${oIndex}, ${q.correct})">
                ${opt}
            </button>
        `).join("");
        div.innerHTML = `
            <div class="question">Q${qIndex + 1}. ${q.question}</div>
            ${optionsHTML}
        `;
        container.appendChild(div);
    });

    section.style.display = "block";
}

function selectAnswer(qIndex, selectedIndex, correctIndex) {
    if (userAnswers[qIndex] !== null) return;
    userAnswers[qIndex] = selectedIndex;

    const allOptions = document.querySelectorAll(`[id^="opt-${qIndex}-"]`);
    allOptions.forEach((btn, i) => {
        btn.disabled = true;
        if (i === correctIndex) btn.classList.add("correct");
        else if (i === selectedIndex) btn.classList.add("wrong");
    });

    if (userAnswers.every(a => a !== null)) showScore();
}

function showScore() {
    const scoreDiv = document.getElementById("score");
    const correct = userAnswers.filter((ans, i) => ans === correctAnswers[i]).length;
    const total = userAnswers.length;
    const percent = Math.round((correct / total) * 100);

    let emoji = "😢";
    if (percent >= 80) emoji = "🎉";
    else if (percent >= 60) emoji = "👍";
    else if (percent >= 40) emoji = "😊";

    scoreDiv.textContent = `${emoji} You scored ${correct} out of ${total} (${percent}%)`;
    scoreDiv.style.display = "block";

    // Update stats
    stats.totalQuizzes += 1;
    stats.totalScore += percent;
    saveStats();
    updateProgressReport();

    saveScore(correct, total, percent);
    showSummaryCard(correct, total);
}

function showSummaryCard(correct, total) {
    const summaryCard = document.getElementById("summary-card");
    const summaryContent = document.getElementById("summary-content");

    summaryContent.innerHTML = "";

    currentQuestions.forEach((q, i) => {
        const isCorrect = userAnswers[i] === correctAnswers[i];
        const div = document.createElement("div");
        div.className = `summary-item ${isCorrect ? "strong-topic" : "weak-topic"}`;

        const userAnswerText = q.options[userAnswers[i]] || "Not answered";
        const correctAnswerText = q.options[correctAnswers[i]];

        div.innerHTML = `
            <div class="summary-icon">${isCorrect ? "✅" : "❌"}</div>
            <div class="summary-text">
                <strong>${q.question}</strong>
                ${isCorrect
                    ? `Your answer: ${correctAnswerText}`
                    : `Your answer: ${userAnswerText} — Correct: ${correctAnswerText}`
                }
            </div>
        `;
        summaryContent.appendChild(div);
    });

    summaryCard.style.display = "block";
}

function saveScore(correct, total, percent) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString();

    scoreHistory.push({
        correct, total, percent,
        time: timeStr,
        date: dateStr,
        difficulty: currentDifficulty
    });

    renderScoreHistory();
}

function renderScoreHistory() {
    const historyDiv = document.getElementById("score-history");
    const scoreList = document.getElementById("score-list");

    scoreList.innerHTML = scoreHistory.map((s, i) => `
        <div class="score-item">
            <span>Attempt ${i + 1} — ${s.difficulty} — ${s.date} ${s.time}</span>
            <span class="score-val">${s.correct}/${s.total} (${s.percent}%)</span>
        </div>
    `).join("");

    historyDiv.style.display = "block";
}

function downloadFlashcards() {
    if (currentFlashcards.length === 0) {
        alert("No flashcards to download!");
        return;
    }

    let content = "AI STUDY BUDDY - FLASHCARDS\n";
    content += "=".repeat(40) + "\n\n";

    currentFlashcards.forEach((card, i) => {
        content += `Card ${i + 1}\n`;
        content += `TERM: ${card.term}\n`;
        content += `DEFINITION: ${card.definition}\n`;
        content += "-".repeat(40) + "\n\n";
    });

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "flashcards.txt";
    a.click();
    URL.revokeObjectURL(url);
}

function showLoading(show) {
    document.getElementById("loading").style.display = show ? "block" : "none";
}

function disableButtons(disabled) {
    document.getElementById("flashcard-btn").disabled = disabled;
    document.getElementById("quiz-btn").disabled = disabled;
}

// STUDY TIME TRACKER
let studyStartTime = null;

function startStudyTimer() {
    studyStartTime = Date.now();
}

function stopStudyTimer() {
    if (!studyStartTime) return;
    const minutes = Math.round((Date.now() - studyStartTime) / 60000);
    if (minutes > 0) {
        fetch("/save-study-session", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ minutes: minutes })
        });
    }
    studyStartTime = null;
}

// Start timer when user starts typing notes
document.getElementById("notes").addEventListener("focus", startStudyTimer);

// Stop timer when user leaves the page
window.addEventListener("beforeunload", stopStudyTimer);
