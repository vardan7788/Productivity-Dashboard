const dashboard = document.getElementById('dashboard');
const cards = document.querySelectorAll('.card');
const featureViews = document.querySelectorAll('.feature-view');
const backButtons = document.querySelectorAll('.back-btn');

cards.forEach(card => {
  card.addEventListener('click', () => {
    openFeature(card.dataset.feature);
  });
});

backButtons.forEach(btn => {
  btn.addEventListener('click', closeFeature);
});

function openFeature(feature) {
  dashboard.style.display = 'none';
  featureViews.forEach(view => view.classList.remove('active'));
  const target = document.getElementById(feature);
  target.classList.add('active');

  if (feature === 'quote' && !target.dataset.loaded) {
    fetchQuote();
  }

  if (feature === 'weather' && !target.dataset.loaded) {
    fetchWeather();
  }
}

function closeFeature() {
  featureViews.forEach(view => view.classList.remove('active'));
  dashboard.style.display = 'grid';
}

let todos = JSON.parse(localStorage.getItem('todos')) || [];
const todoInput = document.getElementById('todoInput');
const todoList = document.getElementById('todoList');
const addTodoBtn = document.getElementById('addTodoBtn');

function renderTodos() {
  todoList.innerHTML = '';
  todos.forEach((todo, index) => {
    const li = document.createElement('li');
    li.className = 'todo-item';
    if (todo.completed) li.classList.add('completed');
    if (todo.important) li.classList.add('important');

    li.innerHTML =
      '<span class="todo-text">' + todo.text + '</span>' +
      '<div class="todo-actions">' +
      '<button class="important-btn" data-index="' + index + '">⭐</button>' +
      '<button class="complete-btn" data-index="' + index + '">✔</button>' +
      '<button class="delete-btn" data-index="' + index + '">🗑</button>' +
      '</div>';

    todoList.appendChild(li);
  });
}

function saveTodos() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
  const text = todoInput.value.trim();
  if (text === '') return;
  todos.push({ text: text, completed: false, important: false });
  saveTodos();
  renderTodos();
  todoInput.value = '';
}

addTodoBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTodo();
});

todoList.addEventListener('click', e => {
  const index = e.target.dataset.index;
  if (index === undefined) return;

  if (e.target.classList.contains('important-btn')) {
    todos[index].important = !todos[index].important;
  } else if (e.target.classList.contains('complete-btn')) {
    todos[index].completed = !todos[index].completed;
  } else if (e.target.classList.contains('delete-btn')) {
    todos.splice(index, 1);
  }

  saveTodos();
  renderTodos();
});

renderTodos();

let planner = JSON.parse(localStorage.getItem('planner')) || {};
const plannerList = document.getElementById('plannerList');

function formatHour(hour) {
  const period = hour >= 12 ? 'PM' : 'AM';
  let displayHour = hour % 12;
  if (displayHour === 0) displayHour = 12;
  return displayHour + ':00 ' + period;
}

function renderPlanner() {
  plannerList.innerHTML = '';
  const currentHour = new Date().getHours();

  for (let hour = 6; hour <= 22; hour++) {
    const row = document.createElement('div');
    row.className = 'planner-row';
    if (hour === currentHour) row.classList.add('current-slot');

    const savedValue = planner[hour] || '';

    row.innerHTML =
      '<span class="planner-time">' + formatHour(hour) + '</span>' +
      '<input type="text" class="planner-input" data-hour="' + hour + '" value="' + savedValue + '" placeholder="Add a note">';

    plannerList.appendChild(row);
  }
}

plannerList.addEventListener('input', e => {
  if (!e.target.classList.contains('planner-input')) return;
  const hour = e.target.dataset.hour;
  planner[hour] = e.target.value;
  localStorage.setItem('planner', JSON.stringify(planner));
});

renderPlanner();

const quoteText = document.getElementById('quoteText');
const quoteAuthor = document.getElementById('quoteAuthor');
const newQuoteBtn = document.getElementById('newQuoteBtn');
const quoteSection = document.getElementById('quote');

const fallbackQuotes = [
  { text: 'Believe you can and you are halfway there.', author: 'Theodore Roosevelt' },
  { text: 'Push yourself, because no one else is going to do it for you.', author: 'Unknown' },
  { text: 'Great things never come from comfort zones.', author: 'Unknown' },
  { text: 'Dream it. Wish it. Do it.', author: 'Unknown' }
];

async function fetchQuote() {
  quoteText.textContent = 'Loading...';
  quoteAuthor.textContent = '';

  try {
    const response = await fetch('https://api.quotable.io/random');
    if (!response.ok) throw new Error('Request failed');
    const data = await response.json();
    quoteText.textContent = '"' + data.content + '"';
    quoteAuthor.textContent = '- ' + data.author;
  } catch (err) {
    const random = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
    quoteText.textContent = '"' + random.text + '"';
    quoteAuthor.textContent = '- ' + random.author;
  }

  quoteSection.dataset.loaded = 'true';
}

newQuoteBtn.addEventListener('click', fetchQuote);

const timerDisplay = document.getElementById('timerDisplay');
const sessionLabel = document.getElementById('sessionLabel');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');

const WORK_DURATION = 25 * 60;
const BREAK_DURATION = 5 * 60;

let timeLeft = WORK_DURATION;
let timerInterval = null;
let isBreak = false;

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerDisplay.textContent =
    String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function handleSessionEnd() {
  clearInterval(timerInterval);
  timerInterval = null;
  isBreak = !isBreak;
  sessionLabel.textContent = isBreak ? 'Break Time' : 'Work Session';
  timeLeft = isBreak ? BREAK_DURATION : WORK_DURATION;
  updateTimerDisplay();
  alert(isBreak ? 'Time for a short break!' : 'Break over, back to work!');
}

startBtn.addEventListener('click', () => {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      handleSessionEnd();
    }
  }, 1000);
});

pauseBtn.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
});

resetBtn.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = null;
  isBreak = false;
  timeLeft = WORK_DURATION;
  sessionLabel.textContent = 'Work Session';
  updateTimerDisplay();
});

updateTimerDisplay();

const weatherBox = document.getElementById('weatherBox');
const weatherSection = document.getElementById('weather');

function fetchWeather() {
  weatherBox.innerHTML = '<p>Loading weather...</p>';

  if (!navigator.geolocation) {
    weatherBox.innerHTML = '<p>Location is not supported by your browser.</p>';
    return;
  }

  navigator.geolocation.getCurrentPosition(async position => {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    try {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + latitude +
        '&longitude=' + longitude + '&current_weather=true';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Request failed');
      const data = await response.json();
      const weather = data.current_weather;

      weatherBox.innerHTML =
        '<p class="weather-temp">' + weather.temperature + '°C</p>' +
        '<p>Wind Speed: ' + weather.windspeed + ' km/h</p>' +
        '<p>Last Updated: ' + weather.time.replace('T', ' ') + '</p>';

      weatherSection.dataset.loaded = 'true';
    } catch (err) {
      weatherBox.innerHTML = '<p>Could not load weather data right now.</p>';
    }
  }, () => {
    weatherBox.innerHTML = '<p>Location access denied. Cannot show weather.</p>';
  });
}

const dateTimeDisplay = document.getElementById('dateTimeDisplay');

function updateDateTime() {
  const now = new Date();
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const dateStr = now.toLocaleDateString(undefined, dateOptions);
  const timeStr = now.toLocaleTimeString();
  dateTimeDisplay.textContent = dateStr + ' | ' + timeStr;
}

updateDateTime();
setInterval(updateDateTime, 1000);

const backgroundEl = document.getElementById('dynamicBackground');

function updateBackground() {
  const hour = new Date().getHours();
  backgroundEl.classList.remove('bg-morning', 'bg-afternoon', 'bg-evening', 'bg-night');

  if (hour >= 5 && hour < 12) {
    backgroundEl.classList.add('bg-morning');
  } else if (hour >= 12 && hour < 17) {
    backgroundEl.classList.add('bg-afternoon');
  } else if (hour >= 17 && hour < 21) {
    backgroundEl.classList.add('bg-evening');
  } else {
    backgroundEl.classList.add('bg-night');
  }
}

updateBackground();
setInterval(updateBackground, 60000);

const themeToggle = document.getElementById('themeToggle');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

const savedTheme = localStorage.getItem('theme') || 'light';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('theme', next);
});

let goals = JSON.parse(localStorage.getItem('goals')) || [];
const goalInput = document.getElementById('goalInput');
const goalList = document.getElementById('goalList');
const addGoalBtn = document.getElementById('addGoalBtn');
const goalProgress = document.getElementById('goalProgress');

function renderGoals() {
  goalList.innerHTML = '';

  goals.forEach((goal, index) => {
    const li = document.createElement('li');
    li.className = 'goal-item';
    if (goal.completed) li.classList.add('completed');

    li.innerHTML =
      '<label>' +
      '<input type="checkbox" data-index="' + index + '" ' + (goal.completed ? 'checked' : '') + '>' +
      '<span>' + goal.text + '</span>' +
      '</label>';

    goalList.appendChild(li);
  });

  const completedCount = goals.filter(g => g.completed).length;
  goalProgress.textContent = completedCount + ' of ' + goals.length + ' completed';
}

function saveGoals() {
  localStorage.setItem('goals', JSON.stringify(goals));
}

function addGoal() {
  const text = goalInput.value.trim();
  if (text === '') return;
  goals.push({ text: text, completed: false });
  saveGoals();
  renderGoals();
  goalInput.value = '';
}

addGoalBtn.addEventListener('click', addGoal);
goalInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addGoal();
});

goalList.addEventListener('change', e => {
  const index = e.target.dataset.index;
  if (index === undefined) return;
  goals[index].completed = e.target.checked;
  saveGoals();
  renderGoals();
});

renderGoals();