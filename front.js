let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let selectedCategory = "";
let userAnswers = [];

const categoryBox = document.getElementById("category-box");
const quizBox = document.getElementById("quiz-box");
const categorySelect = document.getElementById("category-select");
const startBtn = document.getElementById("start-btn");

const questionEl = document.getElementById("question");
const optionsEl = document.getElementById("options");
const nextBtn = document.getElementById("next-btn");
const scoreEl = document.getElementById("score");
const welcomeEl = document.getElementById("welcome");

// Show username
const user = localStorage.getItem("smartquizUser") || "Player";
welcomeEl.textContent = `Welcome, ${user}!`;

// Load previous score if exists
const savedScore = localStorage.getItem(`${user}_score`);
if (savedScore) scoreEl.textContent = `Score: ${savedScore}`;

// Start button
startBtn.addEventListener("click", () => {
  selectedCategory = categorySelect.value;
  if (!selectedCategory) {
    alert("Please select a category first!");
    return;
  }
  categoryBox.style.display = "none";
  quizBox.style.display = "block";
  loadQuestions(selectedCategory);
});

async function loadQuestions(category) {
  try {
    const res = await fetch(`https://opentdb.com/api.php?amount=10&category=${category}&type=multiple`);
    const data = await res.json();
    questions = data.results.map(q => {
      const allOptions = [...q.incorrect_answers, q.correct_answer].sort(() => Math.random() - 0.5);
      return {
        question: decodeHTML(q.question),
        options: allOptions.map(o => decodeHTML(o)),
        answer: decodeHTML(q.correct_answer)
      };
    });
    showQuestion();
  } catch (err) {
    questionEl.textContent = "⚠️ Failed to load questions. Check internet connection.";
  }
}

function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

function showQuestion() {
  const current = questions[currentQuestionIndex];
  questionEl.textContent = current.question;
  optionsEl.innerHTML = "";
  nextBtn.disabled = true;

  current.options.forEach(option => {
    const btn = document.createElement("button");
    btn.textContent = option;
    btn.onclick = () => checkAnswer(option, btn);
    optionsEl.appendChild(btn);
  });
}

function checkAnswer(selected, btn) {
  const correct = questions[currentQuestionIndex].answer;
  const allButtons = optionsEl.querySelectorAll("button");
  allButtons.forEach(b => (b.disabled = true));

  if (selected === correct) {
    btn.style.background = "green";
    btn.style.color = "white";
    score++;
    scoreEl.textContent = `Score: ${score}`;
  } else {
    btn.style.background = "red";
    btn.style.color = "white";
    const correctBtn = Array.from(allButtons).find(b => b.textContent === correct);
    if (correctBtn) {
      correctBtn.style.background = "green";
      correctBtn.style.color = "white";
    }
  }

  userAnswers.push({ question: questions[currentQuestionIndex].question, selected, correct });

  // Save score in localStorage
  localStorage.setItem(`${user}_score`, score);

  nextBtn.disabled = false;
}

nextBtn.addEventListener("click", () => {
  nextBtn.disabled = true;
  currentQuestionIndex++;
  if (currentQuestionIndex < questions.length) {
    showQuestion();
  } else {
    showResults();
  }
});

function showResults() {
  questionEl.textContent = "🎯 Quiz Completed!";
  optionsEl.innerHTML = "";
  nextBtn.style.display = "none";

  const resultBox = document.createElement("div");
  resultBox.innerHTML = `<h2>Your Final Score: ${score}/${questions.length}</h2><h3>Review Your Answers:</h3>`;
  resultBox.style.textAlign = "left";
  resultBox.style.marginTop = "20px";

  userAnswers.forEach((item, index) => {
    const div = document.createElement("div");
    div.style.marginBottom = "15px";
    div.innerHTML = `
      <strong>Q${index + 1}:</strong> ${item.question}<br>
      <span style="color:${item.selected === item.correct ? 'green' : 'red'}">
        Your answer: ${item.selected}
      </span><br>
      <span style="color:green">Correct answer: ${item.correct}</span>
    `;
    resultBox.appendChild(div);
  });

  quizBox.appendChild(resultBox);
}