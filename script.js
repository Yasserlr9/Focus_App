const DURATIONS = { focus: 30 * 60, break: 5 * 60 };
const CIRCUMFERENCE = 2 * Math.PI * 94;
let mode = 'focus', seconds = DURATIONS.focus, running = false, timerId = null, soundOn = true;

const $ = (id) => document.getElementById(id);
const timeDisplay = $('timeDisplay'), progressRing = $('progressRing'), startBtn = $('startBtn');

function renderTimer() {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  timeDisplay.textContent = `${mins}:${secs}`;
  const offset = CIRCUMFERENCE * (1 - seconds / DURATIONS[mode]);
  progressRing.style.strokeDasharray = CIRCUMFERENCE;
  progressRing.style.strokeDashoffset = offset;
  progressRing.style.stroke = mode === 'break' ? '#a98bff' : '#3ee5e1';
  document.title = `${mins}:${secs} | Focus App`;
}
function updateState() {
  $('statusText').textContent = running ? 'قيد التركيز' : 'جاهز';
  $('timerCaption').textContent = running ? (mode === 'focus' ? 'ابقَ حاضراً' : 'خذ نفساً عميقاً') : (mode === 'focus' ? 'استعد للتركيز' : 'وقت لاستعادة طاقتك');
  startBtn.innerHTML = running ? '<span class="play-icon">Ⅱ</span><span>إيقاف مؤقت</span>' : `<span class="play-icon">▶</span><span>${seconds === DURATIONS[mode] ? 'ابدأ الجلسة' : 'استئناف الجلسة'}</span>`;
}
function beep() { if (!soundOn) return; const ctx = new (window.AudioContext || window.webkitAudioContext)(); const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.frequency.value = 740; gain.gain.setValueAtTime(.08, ctx.currentTime); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .22); }
function toggleTimer() {
  running = !running;
  if (running) timerId = setInterval(() => { if (seconds > 0) { seconds--; renderTimer(); } else { beep(); running = false; clearInterval(timerId); updateState(); } }, 1000);
  else clearInterval(timerId);
  updateState();
}
function setMode(nextMode) { running = false; clearInterval(timerId); mode = nextMode; seconds = DURATIONS[mode]; document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', b.dataset.mode === mode)); $('modeTitle').textContent = mode === 'focus' ? 'وقت التركيز' : 'وقت الاستراحة'; renderTimer(); updateState(); }
startBtn.addEventListener('click', toggleTimer);
$('resetBtn').addEventListener('click', () => { running = false; clearInterval(timerId); seconds = DURATIONS[mode]; renderTimer(); updateState(); });
document.querySelectorAll('.mode-btn').forEach(btn => btn.addEventListener('click', () => setMode(btn.dataset.mode)));
$('soundBtn').addEventListener('click', (e) => { soundOn = !soundOn; e.currentTarget.classList.toggle('muted', !soundOn); });

let tasks = JSON.parse(localStorage.getItem('focus-app-tasks') || '[]');
const taskList = $('taskList'), emptyState = $('emptyState');
function saveTasks() { localStorage.setItem('focus-app-tasks', JSON.stringify(tasks)); }
function renderTasks() {
  taskList.innerHTML = '';
  emptyState.hidden = tasks.length > 0;
  const complete = tasks.filter(t => t.done).length;
  $('taskCount').textContent = tasks.length ? `${complete}/${tasks.length} مكتملة` : '0 مهام';
  tasks.forEach(task => { const li = document.createElement('li'); li.className = `task ${task.done ? 'done' : ''}`; li.innerHTML = `<input class="check" type="checkbox" ${task.done ? 'checked' : ''} aria-label="تحديد المهمة"><span class="task-label"></span><button class="delete-task" aria-label="حذف المهمة">×</button>`; li.querySelector('.task-label').textContent = task.text; li.querySelector('.check').addEventListener('change', () => { task.done = !task.done; saveTasks(); renderTasks(); }); li.querySelector('.delete-task').addEventListener('click', () => { tasks = tasks.filter(t => t.id !== task.id); saveTasks(); renderTasks(); }); taskList.appendChild(li); });
}
$('taskForm').addEventListener('submit', e => { e.preventDefault(); const input = $('taskInput'), text = input.value.trim(); if (!text) return; tasks.unshift({ id: Date.now(), text, done: false }); input.value = ''; saveTasks(); renderTasks(); });
$('todayDate').textContent = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
renderTimer(); updateState(); renderTasks();

// Enable offline use after the first successful visit.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((error) => {
      console.warn('Service worker registration failed:', error);
    });
  });
}
