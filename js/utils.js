// FocusTimer — pure helpers (node:test-compatible)
export const CIRC = 2 * Math.PI * 145; // matches SVG r=145

export const MODES = ['focus', 'short', 'long'];

export function formatTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function secondsFor(mode, { focus, short, long }) {
  if (mode === 'focus') return focus * 60;
  if (mode === 'short') return short * 60;
  return long * 60;
}

export function nextMode(mode, cycleCount) {
  // focus → short (or long if cycle % 4 == 0), short → focus, long → focus
  if (mode === 'focus') return cycleCount % 4 === 0 ? 'long' : 'short';
  return 'focus';
}

export function progressRatio(leftSeconds, totalSeconds) {
  if (!totalSeconds || totalSeconds <= 0) return 0;
  const left = Math.min(totalSeconds, Math.max(0, leftSeconds));
  return Math.min(1, Math.max(0, 1 - left / totalSeconds));
}

export function computeStreak(lastDate, today, streak) {
  if (!today) return 0;
  const d = new Date(today); d.setHours(0, 0, 0, 0);
  const todayStr = d.toDateString();
  if (lastDate === todayStr) return streak; // already counted today
  const yesterday = new Date(d); yesterday.setDate(yesterday.getDate() - 1);
  if (lastDate === yesterday.toDateString()) return streak + 1;
  return 1; // reset
}

export function todayString() {
  return new Date().toDateString();
}

export function clampMinutes(n, fallback, min = 1, max = 180) {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, Math.round(v)));
}

export function isValidCount(v) {
  return Number.isInteger(v) && v >= 0;
}
