/*
 * Main application logic for Gastro‑Nutrition Trainer.
 * Handles data persistence, spaced repetition, quizzes,
 * sorting game, boss battle, progress and navigation.
 */

// Load or initialize cards with Leitner system metadata
const INTERVALS_MS = [0, 12*60*60*1000, 24*60*60*1000, 3*24*60*60*1000, 7*24*60*60*1000, 14*24*60*60*1000];

function loadCards() {
  const stored = localStorage.getItem('cards');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse stored cards:', e);
    }
  }
  // If no stored cards, clone initialCards
  const cards = initialCards.map(card => ({ ...card, box: 1, lastReviewed: 0 }));
  localStorage.setItem('cards', JSON.stringify(cards));
  return cards;
}

function saveCards(cards) {
  localStorage.setItem('cards', JSON.stringify(cards));
}

function loadMeta() {
  const stored = localStorage.getItem('meta');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse meta:', e);
    }
  }
  const meta = { xp: 0, streak: 0, lastStudyDate: null };
  localStorage.setItem('meta', JSON.stringify(meta));
  return meta;
}

function saveMeta(meta) {
  localStorage.setItem('meta', JSON.stringify(meta));
}

// Utility to get current date string (YYYY-MM-DD) in local timezone
function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Update meta with optional xp increment; manage streak
function updateProgress(correct) {
  const meta = loadMeta();
  if (correct) meta.xp += 10;
  const today = getTodayString();
  if (!meta.lastStudyDate) {
    meta.streak = 1;
  } else if (meta.lastStudyDate === today) {
    // already studied today, streak stays
  } else {
    // difference in days
    const lastDate = new Date(meta.lastStudyDate);
    const currentDate = new Date(today);
    const diff = Math.floor((currentDate - lastDate) / (24*60*60*1000));
    if (diff === 1) meta.streak += 1;
    else meta.streak = 1;
  }
  meta.lastStudyDate = today;
  saveMeta(meta);
}

// Navigation between views
const views = ['flash-view','quiz-view','sort-view','boss-view','progress-view','about-view'];
function showView(id) {
  views.forEach(viewId => {
    const el = document.getElementById(viewId);
    if (el) {
      if (viewId === id) el.classList.remove('hidden');
      else el.classList.add('hidden');
    }
  });
  // update nav button active state
  document.querySelectorAll('nav button').forEach(btn => {
    if (btn.id === `nav-${id.split('-')[0]}`) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// FLASHCARDS IMPLEMENTATION
let cards = [];
let currentDue = [];
let flashIndex = 0;

function prepareFlashcards() {
  cards = loadCards();
  // compute due cards
  const now = Date.now();
  currentDue = cards.filter(c => {
    const dueTime = c.lastReviewed + INTERVALS_MS[c.box];
    return c.lastReviewed === 0 || dueTime <= now;
  });
  flashIndex = 0;
  showNextFlashCard();
}

function showNextFlashCard() {
  const cardContainer = document.getElementById('flash-card');
  const showBtn = document.getElementById('flash-show');
  const actions = document.getElementById('flash-actions');
  const info = document.getElementById('flash-info');
  if (flashIndex >= currentDue.length) {
    cardContainer.textContent = 'Inga fler kort för tillfället. Bra jobbat!';
    showBtn.style.display = 'none';
    actions.classList.add('hidden');
    info.textContent = '';
    return;
  }
  const card = currentDue[flashIndex];
  cardContainer.textContent = card.question;
  cardContainer.dataset.id = card.id;
  showBtn.style.display = '';
  actions.classList.add('hidden');
  info.textContent = `Kort ${flashIndex + 1} av ${currentDue.length}`;
}

function revealFlashAnswer() {
  const cardContainer = document.getElementById('flash-card');
  const showBtn = document.getElementById('flash-show');
  const actions = document.getElementById('flash-actions');
  const cardId = cardContainer.dataset.id;
  const card = cards.find(c => c.id === cardId);
  if (!card) return;
  cardContainer.textContent = `${card.question}\n\n${card.answer}`;
  showBtn.style.display = 'none';
  actions.classList.remove('hidden');
}

function gradeFlashCard(correct) {
  const cardContainer = document.getElementById('flash-card');
  const cardId = cardContainer.dataset.id;
  const idx = cards.findIndex(c => c.id === cardId);
  if (idx < 0) return;
  const card = cards[idx];
  // update Leitner box
  if (correct) card.box = Math.min(card.box + 1, 5);
  else card.box = 1;
  card.lastReviewed = Date.now();
  cards[idx] = card;
  saveCards(cards);
  updateProgress(correct);
  flashIndex++;
  showNextFlashCard();
}

// QUIZ IMPLEMENTATION
let quizCurrent = null;

function prepareQuiz() {
  // Immediately load first question
  quizNext();
}

function quizNext() {
  const questionEl = document.getElementById('quiz-question');
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');
  const nextBtn = document.getElementById('quiz-next');
  // reset
  feedbackEl.textContent = '';
  nextBtn.style.display = 'none';
  optionsEl.innerHTML = '';
  // pick random card
  const pool = loadCards();
  quizCurrent = pool[Math.floor(Math.random() * pool.length)];
  questionEl.textContent = quizCurrent.question;
  // prepare options: correct + 3 random wrong
  const wrongs = [];
  const answersOnly = pool.filter(c => c.id !== quizCurrent.id);
  while (wrongs.length < 3 && answersOnly.length > 0) {
    const idx = Math.floor(Math.random() * answersOnly.length);
    wrongs.push(answersOnly.splice(idx,1)[0].answer);
  }
  const opts = [quizCurrent.answer, ...wrongs];
  // shuffle
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  opts.forEach(text => {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.addEventListener('click', () => handleQuizAnswer(btn));
    optionsEl.appendChild(btn);
  });
}

function handleQuizAnswer(btn) {
  const optionsEl = document.getElementById('quiz-options');
  const feedbackEl = document.getElementById('quiz-feedback');
  const nextBtn = document.getElementById('quiz-next');
  const selected = btn.textContent;
  // disable all buttons
  optionsEl.querySelectorAll('button').forEach(b => b.disabled = true);
  if (selected === quizCurrent.answer) {
    btn.classList.add('correct');
    feedbackEl.textContent = 'Rätt!';
    updateProgress(true);
  } else {
    btn.classList.add('incorrect');
    // highlight correct answer
    optionsEl.querySelectorAll('button').forEach(b => {
      if (b.textContent === quizCurrent.answer) b.classList.add('correct');
    });
    feedbackEl.textContent = 'Fel. Rätt svar: ' + quizCurrent.answer;
    updateProgress(false);
  }
  nextBtn.style.display = '';
}

// SORT IMPLEMENTATION
let sortAssigned = {};

function prepareSort() {
  const zonesEl = document.getElementById('sort-zones');
  const cardsEl = document.getElementById('sort-cards');
  const resultEl = document.getElementById('sort-result');
  resultEl.textContent = '';
  zonesEl.innerHTML = '';
  cardsEl.innerHTML = '';
  sortAssigned = {};
  // build zones
  const categories = [...new Set(initialCards.map(c => c.category))];
  categories.forEach(cat => {
    const zone = document.createElement('div');
    zone.className = 'zone';
    zone.dataset.category = cat;
    const title = document.createElement('h3');
    title.textContent = cat;
    zone.appendChild(title);
    zone.addEventListener('dragover', ev => {
      ev.preventDefault();
    });
    zone.addEventListener('dragenter', ev => {
      ev.preventDefault();
      zone.classList.add('over');
    });
    zone.addEventListener('dragleave', () => {
      zone.classList.remove('over');
    });
    zone.addEventListener('drop', ev => {
      ev.preventDefault();
      zone.classList.remove('over');
      const id = ev.dataTransfer.getData('text/plain');
      // append card to zone
      const cardEl = document.querySelector(`.draggable[data-id='${id}']`);
      if (cardEl) {
        zone.appendChild(cardEl);
        sortAssigned[id] = zone.dataset.category;
      }
    });
    zonesEl.appendChild(zone);
  });
  // build draggable cards
  initialCards.forEach(card => {
    const el = document.createElement('div');
    el.className = 'draggable';
    el.draggable = true;
    el.dataset.id = card.id;
    el.dataset.category = card.category;
    el.textContent = card.question;
    el.addEventListener('dragstart', ev => {
      ev.dataTransfer.setData('text/plain', card.id);
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('dragging');
    });
    cardsEl.appendChild(el);
  });
}

function checkSort() {
  const resultEl = document.getElementById('sort-result');
  let correctCount = 0;
  initialCards.forEach(card => {
    if (sortAssigned[card.id] === card.category) correctCount++;
  });
  resultEl.textContent = `Du placerade ${correctCount} av ${initialCards.length} kort rätt.`;
  // award xp: 5 xp per correct
  const meta = loadMeta();
  meta.xp += correctCount * 5;
  saveMeta(meta);
  // update streak: considered as study session
  updateProgress(correctCount > 0);
}

// BOSS BATTLE IMPLEMENTATION
let bossTimer = null;
let bossScore = 0;
let bossTimeLeft = 0;
let bossCurrent = null;

function prepareBoss() {
  const timerEl = document.getElementById('boss-timer');
  const scoreEl = document.getElementById('boss-score');
  const questionEl = document.getElementById('boss-question');
  const optionsEl = document.getElementById('boss-options');
  const startBtn = document.getElementById('boss-start');
  timerEl.textContent = '60';
  scoreEl.textContent = 'Poäng: 0';
  questionEl.textContent = '';
  optionsEl.innerHTML = '';
  startBtn.disabled = false;
}

function startBoss() {
  const timerEl = document.getElementById('boss-timer');
  const scoreEl = document.getElementById('boss-score');
  const startBtn = document.getElementById('boss-start');
  startBtn.disabled = true;
  bossScore = 0;
  bossTimeLeft = 60;
  scoreEl.textContent = 'Poäng: 0';
  // start countdown
  if (bossTimer) clearInterval(bossTimer);
  bossTimer = setInterval(() => {
    bossTimeLeft--;
    timerEl.textContent = bossTimeLeft;
    if (bossTimeLeft <= 0) {
      clearInterval(bossTimer);
      endBoss();
    }
  }, 1000);
  bossNext();
}

function bossNext() {
  const questionEl = document.getElementById('boss-question');
  const optionsEl = document.getElementById('boss-options');
  // choose random card
  const pool = loadCards();
  bossCurrent = pool[Math.floor(Math.random() * pool.length)];
  questionEl.textContent = bossCurrent.question;
  optionsEl.innerHTML = '';
  // prepare options
  const wrongs = [];
  const others = pool.filter(c => c.id !== bossCurrent.id);
  while (wrongs.length < 3 && others.length) {
    const idx = Math.floor(Math.random() * others.length);
    wrongs.push(others.splice(idx,1)[0].answer);
  }
  const opts = [bossCurrent.answer, ...wrongs];
  // shuffle
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  opts.forEach(text => {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.addEventListener('click', () => handleBossAnswer(btn));
    optionsEl.appendChild(btn);
  });
}

function handleBossAnswer(btn) {
  const optionsEl = document.getElementById('boss-options');
  // disable
  optionsEl.querySelectorAll('button').forEach(b => b.disabled = true);
  if (btn.textContent === bossCurrent.answer) {
    bossScore++;
    updateProgress(true);
  } else {
    // penalty: lose 5 seconds
    bossTimeLeft = Math.max(bossTimeLeft - 5, 0);
    updateProgress(false);
  }
  document.getElementById('boss-score').textContent = 'Poäng: ' + bossScore;
  if (bossTimeLeft > 0) {
    // next question after small delay
    setTimeout(() => bossNext(), 500);
  }
}

function endBoss() {
  const startBtn = document.getElementById('boss-start');
  const questionEl = document.getElementById('boss-question');
  const optionsEl = document.getElementById('boss-options');
  questionEl.textContent = `Tiden är slut! Du fick ${bossScore} poäng.`;
  optionsEl.innerHTML = '';
  startBtn.disabled = false;
}

// PROGRESS IMPLEMENTATION
function renderProgress() {
  const statsEl = document.getElementById('progress-stats');
  const meta = loadMeta();
  const allCards = loadCards();
  const boxCounts = [0,0,0,0,0,0]; // ignore index 0
  allCards.forEach(c => {
    boxCounts[c.box]++;
  });
  // build display
  let html = '';
  html += `<p>XP: ${meta.xp}</p>`;
  html += `<p>Streak: ${meta.streak} dagar</p>`;
  html += '<h3>Kort per Leitner‑låda</h3>';
  html += '<ul>';
  for (let i = 1; i <= 5; i++) {
    html += `<li>Låda ${i}: ${boxCounts[i]} kort</li>`;
  }
  html += '</ul>';
  // show next due count
  const now = Date.now();
  const dueCount = allCards.filter(c => c.lastReviewed === 0 || (c.lastReviewed + INTERVALS_MS[c.box]) <= now).length;
  html += `<p>Due-kort för idag: ${dueCount}</p>`;
  statsEl.innerHTML = html;
}

// ABOUT
function renderAbout() {
  const aboutEl = document.getElementById('about-text');
  aboutEl.textContent = quickguide;
}

// Event listeners for nav
document.addEventListener('DOMContentLoaded', () => {
  // assign nav buttons
  document.getElementById('nav-flash').addEventListener('click', () => {
    showView('flash-view');
    prepareFlashcards();
  });
  document.getElementById('nav-quiz').addEventListener('click', () => {
    showView('quiz-view');
    prepareQuiz();
  });
  document.getElementById('nav-sort').addEventListener('click', () => {
    showView('sort-view');
    prepareSort();
  });
  document.getElementById('nav-boss').addEventListener('click', () => {
    showView('boss-view');
    prepareBoss();
  });
  document.getElementById('nav-progress').addEventListener('click', () => {
    showView('progress-view');
    renderProgress();
  });
  document.getElementById('nav-about').addEventListener('click', () => {
    showView('about-view');
    renderAbout();
  });
  // assign flashcard actions
  document.getElementById('flash-show').addEventListener('click', revealFlashAnswer);
  document.getElementById('flash-easy').addEventListener('click', () => gradeFlashCard(true));
  document.getElementById('flash-hard').addEventListener('click', () => gradeFlashCard(false));
  // quiz next button
  document.getElementById('quiz-next').addEventListener('click', () => quizNext());
  // sort check button
  document.getElementById('sort-check').addEventListener('click', () => checkSort());
  // boss start button
  document.getElementById('boss-start').addEventListener('click', () => startBoss());
  // default view: flashcards
  showView('flash-view');
  prepareFlashcards();
});