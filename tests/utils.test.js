import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTime, secondsFor, nextMode, progressRatio, computeStreak, clampMinutes, todayString,
} from '../js/utils.js';

test('formatTime pads correctly', () => {
  assert.equal(formatTime(0), '00:00');
  assert.equal(formatTime(59), '00:59');
  assert.equal(formatTime(60), '01:00');
  assert.equal(formatTime(1543), '25:43');
  assert.equal(formatTime(-5), '00:00');
});

test('secondsFor: mode maps to minutes * 60', () => {
  const s = { focus: 25, short: 5, long: 15 };
  assert.equal(secondsFor('focus', s), 1500);
  assert.equal(secondsFor('short', s), 300);
  assert.equal(secondsFor('long', s), 900);
});

test('nextMode: focus → short (or long on 4th cycle), short/long → focus', () => {
  assert.equal(nextMode('focus', 1), 'short');
  assert.equal(nextMode('focus', 4), 'long');
  assert.equal(nextMode('focus', 8), 'long');
  assert.equal(nextMode('focus', 2), 'short');
  assert.equal(nextMode('short', 0), 'focus');
  assert.equal(nextMode('long', 0), 'focus');
});

test('progressRatio clamps to [0, 1]', () => {
  assert.equal(progressRatio(1000, 1000), 0);
  assert.equal(progressRatio(0, 1000), 1);
  assert.equal(progressRatio(500, 1000), 0.5);
  assert.equal(progressRatio(3000, 1000), 0); // left beyond total → pretend unstarted
  assert.equal(progressRatio(-5, 0), 0);
});

test('computeStreak: continuous day increments, same day keeps, gap resets', () => {
  const today = new Date().toDateString();
  assert.equal(computeStreak(today, today, 5), 5); // same day keeps
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  assert.equal(computeStreak(yesterday, today, 3), 4); // consecutive day
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toDateString();
  assert.equal(computeStreak(twoDaysAgo, today, 7), 1); // broken streak
});

test('clampMinutes: invalid/NaN → fallback; clamp to bounds', () => {
  assert.equal(clampMinutes('abc', 25), 25);
  assert.equal(clampMinutes(0, 25, 1, 120), 1);
  assert.equal(clampMinutes(500, 25, 1, 120), 120);
  assert.equal(clampMinutes(30, 25), 30);
});

test('todayString: non-empty', () => {
  assert.ok(todayString().length > 5);
});
