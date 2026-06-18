const quizData = [
  {
    question: "Which HTML tag is used to create a hyperlink?",
    choices: ["<link>", "<a>", "<href>", "<url>"],
    correctIndex: 1
  },
  {
    question: "Inside which HTML element do we put the JavaScript?",
    choices: ["<js>", "<script>", "<javascript>", "<scripting>"],
    correctIndex: 1
  },
  {
    question: "Which CSS property controls the text size?",
    choices: ["font-style", "font-size", "text-style", "text-size"],
    correctIndex: 1
  },
  {
    question: "Which of these is a valid JavaScript variable declaration?",
    choices: ["variable x;", "var x;", "v x =;", "define x"],
    correctIndex: 1
  }
];

const form = document.getElementById('quizForm');
const questionsEl = document.getElementById('questions');
const resultEl = document.getElementById('result');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');

const nameInput = document.getElementById('name');
const classInput = document.getElementById('className');

let currentIndex = 0;
let selected = new Array(quizData.length).fill(null);

function renderQuestions() {
  questionsEl.innerHTML = '';

  quizData.forEach((q, qi) => {
    const qWrap = document.createElement('div');
    qWrap.className = 'question';
    qWrap.dataset.index = String(qi);

    const title = document.createElement('p');
    title.className = 'q-title';
    title.textContent = `Q${qi + 1}. ${q.question}`;

    const choices = document.createElement('div');
    choices.className = 'choices';

    q.choices.forEach((choiceText, ci) => {
      const label = document.createElement('label');
      label.className = 'choice';

      const input = document.createElement('input');
      input.type = 'radio';
      input.name = `q_${qi}`;
      input.value = String(ci);
      input.checked = selected[qi] === ci;

      input.addEventListener('change', () => {
        selected[qi] = ci;
        updateChoiceStyles();
        updateNavState();
      });

      const span = document.createElement('span');
      span.textContent = choiceText;

      label.appendChild(input);
      label.appendChild(span);

      choices.appendChild(label);
    });

    qWrap.appendChild(title);
    qWrap.appendChild(choices);
    questionsEl.appendChild(qWrap);
  });

  // show only current question for a page-like experience
  setVisibleQuestion(currentIndex);
  updateChoiceStyles();
  updateNavState();
}

function setVisibleQuestion(index) {
  const questionEls = questionsEl.querySelectorAll('.question');
  questionEls.forEach((el, i) => {
    el.style.display = i === index ? 'block' : 'none';
  });

  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === quizData.length - 1;

  // On last question hide Next and show Submit enabled/disabled by answered state
  submitBtn.disabled = !isCurrentAnswered();
}

function isCurrentAnswered() {
  return selected[currentIndex] !== null;
}

function updateNavState() {
  setVisibleQuestion(currentIndex);
  // Ensure submit enabled only when last question and answered
  if (currentIndex !== quizData.length - 1) submitBtn.disabled = true;
}

function updateChoiceStyles() {
  const questionEls = questionsEl.querySelectorAll('.question');

  questionEls.forEach((qEl, qi) => {
    const q = quizData[qi];
    const choiceEls = qEl.querySelectorAll('.choice');

    choiceEls.forEach((choiceEl, ci) => {
      choiceEl.classList.remove('choice--selected', 'choice--correct', 'choice--wrong');

      if (selected[qi] === ci) {
        choiceEl.classList.add('choice--selected');
      }
    });

    // Only apply correct/wrong after submit; handled in showResult()
  });
}

function showResult() {
  const total = quizData.length;
  let correct = 0;

  quizData.forEach((q, qi) => {
    if (selected[qi] === q.correctIndex) correct++;
  });

  // Apply correct/wrong styles
  const questionEls = questionsEl.querySelectorAll('.question');
  questionEls.forEach((qEl, qi) => {
    const q = quizData[qi];
    const choiceEls = qEl.querySelectorAll('.choice');

    choiceEls.forEach((choiceEl, ci) => {
      choiceEl.classList.remove('choice--selected');
      if (ci === q.correctIndex) choiceEl.classList.add('choice--correct');
      if (selected[qi] === ci && ci !== q.correctIndex) choiceEl.classList.add('choice--wrong');
    });
  });

  const name = nameInput.value.trim() || 'Student';
  const cls = classInput.value.trim() ? ` (${classInput.value.trim()})` : '';

  const scorePercent = Math.round((correct / total) * 100);

  form.style.display = 'flex';
  resultEl.hidden = false;
  resultEl.innerHTML = `
    <h3 style="margin:0 0 8px;">Result: ${correct} / ${total} (${scorePercent}%)</h3>
    <p style="margin:0;color:#a9b4d0;">${name}${cls}</p>
    <p style="margin:10px 0 0;color:#e8eefc;">
      Thank you for completing the quiz.
    </p>
  `;

  // Disable navigation and choices after submit
  prevBtn.disabled = true;
  nextBtn.disabled = true;
  submitBtn.disabled = true;

  const inputs = questionsEl.querySelectorAll('input[type="radio"]');
  inputs.forEach(inp => (inp.disabled = true));

  // Show all questions for review
  const questionEls2 = questionsEl.querySelectorAll('.question');
  questionEls2.forEach(el => (el.style.display = 'block'));
}

prevBtn.addEventListener('click', () => {
  currentIndex = Math.max(0, currentIndex - 1);
  setVisibleQuestion(currentIndex);
});

nextBtn.addEventListener('click', () => {
  if (!isCurrentAnswered()) return;
  currentIndex = Math.min(quizData.length - 1, currentIndex + 1);
  setVisibleQuestion(currentIndex);
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (currentIndex !== quizData.length - 1) return;
  if (selected[currentIndex] === null) return;
  showResult();
});

// Init
renderQuestions();

