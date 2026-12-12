import {
  CIRC, formatTime, secondsFor, nextMode, progressRatio, computeStreak,
  clampMinutes, todayString,
} from './utils.js';

const STORAGE_KEY = 'focustimer:v1';

const defaultState = {
  total: 0,
  today: 0,
  streak: 0,
  cycle: 0,
  todayKey: '',
  lastDate: '',
  history: [],
  settings: { focus: 25, short: 5, long: 15, sound: true, auto: false },
};

let state = loadState();
let settings = state.settings;
let mode = 'focus';
let total = secondsFor(mode, settings);
let left = total;
let timerId = null;
let running = false;
let phaseIndex = 0;

const audioCtx = () => new (window.AudioContext || window.webkitAudioContext)();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return { ...defaultState, ...parsed, settings: { ...defaultState.settings, ...(parsed.settings || {}) } };
  } catch {
    return { ...defaultState, settings: { ...defaultState.settings } };
  }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function minutes() {
  return {
    focus: clampMinutes(document.getElementById('sFocus').value, settings.focus, 1, 120),
    short: clampMinutes(document.getElementById('sShort').value, settings.short, 1, 60),
    long: clampMinutes(document.getElementById('sLong').value, settings.long, 1, 60),
  };
}

function syncSettingsUI() {
  const m = minutes();
  document.getElementById('sFocus').value = m.focus;
  document.getElementById('sShort').value = m.short;
  document.getElementById('sLong').value = m.long;
  document.getElementById('sound').checked = m.sound ?? settings.sound;
  document.getElementById('auto').checked = m.auto ?? settings.auto;
  document.getElementById('focusLabel').textContent = m.focus + 'p';
  document.getElementById('shortLabel').textContent = m.short + 'p';
  document.getElementById('longLabel').textContent = m.long + 'p';
}

function setMode(newMode) {
  mode = newMode;
  const m = minutes();
  total = secondsFor(mode, m);
  left = total;
  state.settings = { ...m, sound: document.getElementById('sound').checked, auto: document.getElementById('auto').checked };
  saveState();
  syncModeUI();
  updateTimeDisplay();
  updateProgress();
  document.getElementById('status').textContent =
    mode === 'focus' ? 'Sẵn sàng tập trung' : mode === 'short' ? 'Nghỉ ngắn — thư giãn' : 'Nghỉ dài — hồi phục';
  document.getElementById('modePill').textContent = mode.toUpperCase();
}

function syncModeUI() {
  document.querySelectorAll('.modes button').forEach((b) => {
    const active = b.dataset.mode === mode;
    b.classList.toggle('active', active);
    b.setAttribute('aria-selected', String(active));
  });
}

function updateTimeDisplay() {
  document.getElementById('time').textContent = formatTime(left);
  document.title = `${formatTime(left)} — ${mode.toUpperCase()} — FocusTimer`;
}

function updateProgress() {
  const ratio = progressRatio(left, total);
  document.getElementById('prog').style.strokeDashoffset = String(CIRC * (1 - ratio));
}

function beep() {
  if (!document.getElementById('sound').checked) return;
  try {
    const ctx = audioCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    o.type = 'sine';
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.linearRampToValueAtTime(660, ctx.currentTime + 0.3);
    g.gain.setValueAtTime(0.18, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    o.start();
    o.stop(ctx.currentTime + 0.6);
  } catch { /* audio not available — silent fail */ }
}

function togglePause() {
  running ? pause() : start();
}

function start() {
  if (running) return;
  running = true;
  document.getElementById('toggleBtn').textContent = '⏸ Tạm dừng';
  document.getElementById('status').textContent = mode === 'focus' ? 'Đang tập trung…' : 'Đang nghỉ…';
  timerId = setInterval(() => {
    left--;
    updateTimeDisplay();
    updateProgress();
    if (left <= 0) finishPhase();
  }, 1000);
}

function pause() {
  running = false;
  clearInterval(timerId);
  document.getElementById('toggleBtn').textContent = '▶ Tiếp tục';
  if (mode === 'focus') document.getElementById('status').textContent = 'Đã tạm dừng';
}

function resetTimer() {
  pause();
  setMode(mode);
  phaseIndex = 0;
  document.getElementById('toggleBtn').textContent = '▶ Bắt đầu';
}

function skipPhase() {
  pause();
  completePhase(true);
}

function finishPhase() {
  pause();
  completePhase(false);
}

function completePhase(skipped) {
  beep();
  if (mode === 'focus' && !skipped) {
    const today = todayString();
    if (state.todayKey !== today) {
      state.today = 0;
      state.todayKey = today;
    }
    state.today += 1;
    state.total += 1;
    state.cycle += 1;
    state.streak = computeStreak(state.lastDate, today, state.streak);
    state.lastDate = today;
    state.history.unshift({
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      mode: 'focus',
      dur: `${minutes().focus}p`,
      date: today,
    });
    state.history = state.history.slice(0, 30);
    saveState();
    renderStats();
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('FocusTimer', { body: '🎉 Hoàn thành 1 phiên tập trung!' });
    }
    alert('🎉 Hoàn thành 1 phiên Focus! Nghỉ ngơi chút nhé.');
  }
  const auto = document.getElementById('auto').checked;
  phaseIndex += 1;
  const next = nextMode(mode, state.cycle);
  setMode(next);
  if (auto) start();
  else document.getElementById('toggleBtn').textContent = '▶ Bắt đầu';
}

window.togglePause = togglePause;
window.resetTimer = resetTimer;
window.skipPhase = skipPhase;
window.switchMode = (m) => { pause(); setMode(m); };

document.querySelectorAll('.modes button').forEach((b) => {
  b.addEventListener('click', () => { pause(); setMode(b.dataset.mode); });
});

document.getElementById('sFocus').addEventListener('input', () => { if (mode === 'focus' && !running) setMode('focus'); else syncSettingsUI(); });
document.getElementById('sShort').addEventListener('input', () => { if (mode === 'short' && !running) setMode('short'); else syncSettingsUI(); });
document.getElementById('sLong').addEventListener('input', () => { if (mode === 'long' && !running) setMode('long'); else syncSettingsUI(); });
document.getElementById('sound').addEventListener('change', saveState);
document.getElementById('auto').addEventListener('change', saveState);

// Keyboard: Space toggle, R reset
document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  if (e.key === 'r' || e.key === 'R') { resetTimer(); }
});

// Visibility
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) {
    // keep running but notify
  }
});

function renderStats() {
  document.getElementById('stToday').textContent = state.today;
  document.getElementById('stTotal').textContent = state.total;
  document.getElementById('stStreak').textContent = state.streak + ' 🔥';
  document.getElementById('stCycle').textContent = (state.cycle % 4) + '/4';
  const list = document.getElementById('historyList');
  if (!state.history.length) {
    list.innerHTML = '<li style="justify-content:center;color:var(--muted)">Chưa có phiên nào — bắt đầu tập trung ngay!</li>';
    return;
  }
  list.innerHTML = state.history.slice(0, 12).map((h) => `
    <li>
      <span><span class="h-type ${h.mode}">${h.mode.toUpperCase()}</span> ${h.dur}</span>
      <span class="h-time">${h.time}</span>
    </li>`).join('');
}

// Initial UI
syncSettingsUI();
setMode('focus');
renderStats();
