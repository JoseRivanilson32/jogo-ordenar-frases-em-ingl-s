const sentences = [
  { en: "I want to ride a bicycle", pt: "Eu quero andar de bicicleta" },
  { en: "She is reading a book", pt: "Ela está lendo um livro" },
  {
    en: "We will go to the park tomorrow",
    pt: "Nós iremos ao parque amanhã",
  },
  {
    en: "They eat breakfast every morning",
    pt: "Eles tomam café da manhã todos os dias",
  },
  { en: "He finished his homework", pt: "Ele terminou a lição de casa" },
  { en: "I am learning English", pt: "Eu estou aprendendo inglês" },
];

let index = 0;
let score = 0;
let tries = 0;
let wins = 0;
let timerInterval = null;
let timeLeft = 60;

const bank = document.getElementById("bank");
const slots = document.getElementById("slots");
const checkBtn = document.getElementById("check");
const shuffleBtn = document.getElementById("shuffle");
const clearBtn = document.getElementById("clear");
const nextBtn = document.getElementById("next");
const prevBtn = document.getElementById("prev");
const feedback = document.getElementById("feedback");
const original = document.getElementById("original");
const scoreEl = document.getElementById("score");
const triesEl = document.getElementById("tries");
const winsEl = document.getElementById("wins");
const timerEl = document.getElementById("timer");
const hintEl = document.getElementById("hint");

function clearTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timeLeft = 60;
  timerEl.textContent = formatTime(timeLeft);
}

function formatTime(s) {
  const mm = Math.floor(s / 60)
    .toString()
    .padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `${mm}:${ss}`;
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createWordEl(word) {
  const el = document.createElement("div");
  el.className = "word";
  el.draggable = true;
  el.textContent = word;
  el.setAttribute("data-word", word);
  el.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", word);
    requestAnimationFrame(() => el.classList.add("dragging"));
  });
  el.addEventListener("dragend", (e) => {
    el.classList.remove("dragging");
  });
  el.addEventListener("click", () => {
    const empty = Array.from(slots.children).find((s) => !s.dataset.word);
    if (empty) {
      placeWordInSlot(word, empty);
      el.remove();
    }
  });
  return el;
}

function createSlot(index) {
  const s = document.createElement("div");
  s.className = "slot";
  s.setAttribute("data-index", index);
  s.addEventListener("dragover", (e) => e.preventDefault());
  s.addEventListener("drop", (e) => {
    e.preventDefault();
    const word = e.dataTransfer.getData("text/plain");
    if (!word) return;
    if (s.dataset.word) {
      createAndAppendWord(s.dataset.word);
    }
    placeWordInSlot(word, s);
    const bankWord = Array.from(bank.children).find(
      (w) => w.dataset.word === word
    );
    if (bankWord) bankWord.remove();
  });
  return s;
}

function placeWordInSlot(word, slotEl) {
  slotEl.textContent = word;
  slotEl.dataset.word = word;
  slotEl.classList.add("filled");
}

function createAndAppendWord(word) {
  const el = createWordEl(word);
  bank.appendChild(el);
}

function clearSlots() {
  Array.from(slots.children).forEach((s) => {
    if (s.dataset.word) {
      createAndAppendWord(s.dataset.word);
    }
    s.textContent = "";
    delete s.dataset.word;
    s.classList.remove("filled");
  });
}

function populateBank(words) {
  bank.innerHTML = "";
  words.forEach((w) => createAndAppendWord(w));
}

function updateScore() {
  scoreEl.textContent = score;
  triesEl.textContent = tries;
  winsEl.textContent = wins;
}

function showOriginalText(text) {
  original.textContent = text;
}

function loadSentenceIndex(i) {
  index = (i + sentences.length) % sentences.length;
  const text = sentences[index].en;
  showOriginalText("");
  feedback.textContent = "";
  hintEl.textContent = "";
  const words = text.split(" ");
  slots.innerHTML = "";
  words.forEach((w, idx) => slots.appendChild(createSlot(idx)));
  const shuffled = shuffleArray([...words]);
  populateBank(shuffled);
  clearTimer();
  startTimer();
}

function startTimer() {
  timeLeft = 30;
  timerEl.textContent = formatTime(timeLeft);
  timerInterval = setInterval(() => {
    timeLeft--;
    timerEl.textContent = formatTime(timeLeft);
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      onTimeUp();
    }
  }, 1000);
}

function onTimeUp() {
  tries++;
  feedback.textContent = "⏰ Tempo esgotado! Veja a frase original.";
  showOriginalText(sentences[index].en);
  hintEl.textContent = "Tradução: " + sentences[index].pt;
  updateScore();
}

function getPlayerSentence() {
  return Array.from(slots.children)
    .map((s) => s.dataset.word || "")
    .join(" ")
    .trim();
}

function playAudio(text) {
  if ("speechSynthesis" in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    speechSynthesis.speak(utterance);
  }
}

function checkAnswer() {
  const player = getPlayerSentence();
  if (!player) {
    feedback.textContent = "Você não colocou palavras.";
    return;
  }
  tries++;
  if (player === sentences[index].en) {
    feedback.textContent = "✅ Correto!";
    hintEl.textContent = "Tradução: " + sentences[index].pt;
    score += Math.max(10, timeLeft);
    wins++;
    clearInterval(timerInterval);
    updateScore();
    showOriginalText(sentences[index].en);
    playAudio(sentences[index].en);
  } else {
    feedback.textContent = '❌ Errado. Tente novamente ou clique em "Próxima".';
    const first = sentences[index].en.split(" ")[0];
    hintEl.textContent = 'Dica: a primeira palavra é "' + first + '".';
    updateScore();
  }
}

checkBtn.addEventListener("click", checkAnswer);
shuffleBtn.addEventListener("click", () => {
  const words = Array.from(bank.children).map((w) => w.dataset.word);
  shuffleArray(words);
  populateBank(words);
});
clearBtn.addEventListener("click", () => {
  clearSlots();
});
nextBtn.addEventListener("click", () => {
  loadSentenceIndex((index + 1) % sentences.length);
});
prevBtn.addEventListener("click", () => {
  loadSentenceIndex((index - 1 + sentences.length) % sentences.length);
});

loadSentenceIndex(0);
updateScore();

slots.addEventListener("dblclick", (e) => {
  const s = e.target.closest(".slot");
  if (s && s.dataset.word) {
    createAndAppendWord(s.dataset.word);
    s.textContent = "";
    delete s.dataset.word;
    s.classList.remove("filled");
  }
});
