/* data.js
   The exercise list, and the "notebook": saving and loading your reps on the phone.
*/

// ===================================================================
//  SETTINGS: the 4 exercises and how many reps one tap adds
// ===================================================================
const EXERCISES = [
  { id: 'chin',  name: 'Chin-ups', set: 10 },
  { id: 'push',  name: 'Push-ups', set: 20 },
  { id: 'ab',    name: 'Ab Wheel', set: 10 },
  { id: 'squat', name: 'Squats',   set: 20 },
];
const STORAGE_KEY = 'repzone.v1';

// ===================================================================
//  DATA: stored on the phone as { "2026-11-30": {chin:20, push:40, ...}, ... }
// ===================================================================
function load() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch (e) { return {}; }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(log)); }
  catch (e) { alert('Could not save! Storage may be full or blocked.'); }
}
let log = load();

// Ask the browser not to auto-delete our data (supported on newer iOS; harmless if not)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// ---------- dates (always the phone's local time, not UTC) ----------
function keyFor(d) {
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function parseKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function todayKey() { return keyFor(new Date()); }
let activeDay = todayKey();

function shiftDay(n) {
  const d = parseKey(activeDay); d.setDate(d.getDate() + n);
  const k = keyFor(d);
  if (k > todayKey()) return; // no logging in the future
  activeDay = k; render();
}

