/* data.js
   The exercise lists and the "notebook": saving and loading everything on the phone.
   Three things are saved, each under its own label:
     repzone.v1      your reps, by date: { "2026-11-30": { chin: 20, push: 40, ... } }
     repzone.custom  exercises you made: [ { id, name, set } ]
     repzone.view    which 4 exercises show on the main screen, in order: [ id, id, id, id ]
*/

// ===================================================================
//  SETTINGS
// ===================================================================
// The 4 built-in exercises. "set" = how many reps one tap adds. "short" = Log column name.
const BUILT_IN = [
  { id: 'chin',  name: 'Chin-ups', set: 10, short: 'Chin' },
  { id: 'push',  name: 'Push-ups', set: 20, short: 'Push' },
  { id: 'ab',    name: 'Ab Wheel', set: 10, short: 'Ab' },
  { id: 'squat', name: 'Squats',   set: 20, short: 'Squat' },
];
const SHOWN = 4;            // how many exercises the main screen shows at once
const MAX_EXERCISES = 12;   // built-in + your own (more wouldn't fit the Exercises page without scrolling)
const STORAGE_KEY = 'repzone.v1', CUSTOM_KEY = 'repzone.custom', VIEW_KEY = 'repzone.view';

// ===================================================================
//  SAVING AND LOADING
// ===================================================================
function loadJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (e) { return fallback; }
}
function saveJSON(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { alert('Could not save! Storage may be full or blocked.'); }
}
let log = loadJSON(STORAGE_KEY, {});
function save() { saveJSON(STORAGE_KEY, log); }

// Ask the browser not to auto-delete our data (supported on newer iOS; harmless if not)
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// ===================================================================
//  EXERCISES: built-in + your own, and which 4 are showing
// ===================================================================
let customExercises = loadJSON(CUSTOM_KEY, []);
let viewIds = loadJSON(VIEW_KEY, null);

function allExercises() { return BUILT_IN.concat(customExercises); }
function findExercise(id) { return allExercises().find(e => e.id === id); }

// The 4 showing on the main screen. If the saved view is missing or broken, use the built-in 4.
function visibleExercises() {
  const picked = (viewIds || []).map(findExercise).filter(Boolean);
  return picked.length === SHOWN ? picked : BUILT_IN.slice();
}
function setView(ids) { viewIds = ids.slice(); saveJSON(VIEW_KEY, viewIds); }

function addCustom(name, set) {
  const ex = { id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1000), name, set };
  customExercises.push(ex);
  saveJSON(CUSTOM_KEY, customExercises);
  return ex;
}
function deleteCustom(id) {
  customExercises = customExercises.filter(e => e.id !== id);
  saveJSON(CUSTOM_KEY, customExercises);
}
// Has this exercise ever been logged? (Then it can't be deleted, so no reps get orphaned.)
function hasReps(id) { return Object.values(log).some(day => day[id] > 0); }

// Compare names loosely, so "Push-ups", "pushups" and "Pushup" all count as the same
function nameKey(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/s$/, ''); }
// Column label in the Log: built-ins have a short name; yours get their first 6 letters
function shortName(ex) { return ex.short || ex.name.slice(0, 6); }

// Names you type are shown on screen. This makes sure they're shown as plain text,
// never treated as code (e.g. a name like "<b>" stays the letters < b >).
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ===================================================================
//  DATES (always the phone's local time, not UTC)
// ===================================================================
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
