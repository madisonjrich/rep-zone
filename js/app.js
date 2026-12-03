/* app.js
   The main screen: draws the 4 exercise buttons, handles taps, and the Log Book.
   Loaded LAST, because it uses the other files.
*/

// ===================================================================
//  DRAWING THE 4 EXERCISE ROWS (rebuilt whenever you change which 4 show)
// ===================================================================
const exWrap = document.getElementById('exercises');

function buildRows() {
  exWrap.innerHTML = visibleExercises().map(ex => {
    const name = escapeHTML(ex.name);
    return `<div class="ex">
      <button class="btn add" data-id="${ex.id}"><b data-text="${name}">${name}</b><span>tap = +${ex.set}</span></button>
      <div class="led"><div class="n" id="n-${ex.id}">0</div><div class="s" id="s-${ex.id}">0 sets</div></div>
      <button class="btn undo" data-undo="${ex.id}" aria-label="Remove one set of ${name}">&minus;</button>
    </div>`;
  }).join('');
}

function render() {
  const day = log[activeDay] || {};
  visibleExercises().forEach(ex => {
    const reps = day[ex.id] || 0;
    document.getElementById('n-' + ex.id).textContent = reps;
    const sets = reps / ex.set;
    document.getElementById('s-' + ex.id).textContent =
      (Number.isInteger(sets) ? sets : sets.toFixed(1)) + (sets === 1 ? ' set' : ' sets');
    document.querySelector(`[data-undo="${ex.id}"]`).disabled = reps === 0;
  });

  const isToday = activeDay === todayKey();
  const d = parseKey(activeDay);
  document.getElementById('dayLabel').textContent = isToday ? 'TODAY' : d.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase();
  document.getElementById('dayDate').textContent = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('nextDay').disabled = isToday;

  // hit counter = all reps ever, every exercise (hidden ones too)
  let total = 0;
  Object.values(log).forEach(day => Object.values(day).forEach(n => total += n || 0));
  document.getElementById('digits').innerHTML =
    String(total).padStart(6, '0').split('').map(c => `<i>${c}</i>`).join('');

  // the Log Book panel, if it's open
  if (!document.getElementById('logPanel').hidden) renderWeek();
}

// ===================================================================
//  TAPPING
// ===================================================================
exWrap.addEventListener('click', e => {
  const add = e.target.closest('[data-id]');
  const undo = e.target.closest('[data-undo]');
  if (add) {
    const ex = findExercise(add.dataset.id);
    log[activeDay] = log[activeDay] || {};
    log[activeDay][ex.id] = (log[activeDay][ex.id] || 0) + ex.set;
    save(); render(); celebrate(add.parentElement, '+' + ex.set);
  } else if (undo) {
    const ex = findExercise(undo.dataset.undo);
    const day = log[activeDay] || {};
    day[ex.id] = Math.max(0, (day[ex.id] || 0) - ex.set);
    if (!day[ex.id]) delete day[ex.id];
    if (!Object.keys(day).length) delete log[activeDay];
    save(); render();
  }
});

function celebrate(row, text) {
  const p = document.createElement('div');
  p.className = 'pop'; p.textContent = text;
  row.appendChild(p);
  setTimeout(() => p.remove(), 800);
  const s = document.getElementById('sprite');
  s.classList.add('fast');
  clearTimeout(celebrate.t);
  celebrate.t = setTimeout(() => s.classList.remove('fast'), 1500);
  // a short "hit" signal on the page; some themes use it (Death Metal shakes the screen)
  document.body.classList.add('hit');
  setTimeout(() => document.body.classList.remove('hit'), 350);
}

document.getElementById('prevDay').onclick = () => shiftDay(-1);
document.getElementById('nextDay').onclick = () => shiftDay(1);

// ===================================================================
//  LOG BOOK PANEL: one week (Monday to Sunday) per page, no scrolling.
//  Columns = the 4 showing exercises, plus "Other" if hidden ones have reps that week.
// ===================================================================
let weekStart = null;   // the Monday of the week being shown, like "2026-11-30"

function mondayOf(key) {
  const d = parseKey(key);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);   // step back to Monday
  return keyFor(d);
}

function renderWeek() {
  const start = parseKey(weekStart);
  const shown = visibleExercises(), shownIds = shown.map(e => e.id);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = keyFor(d), day = log[k] || {};
    let other = 0;
    Object.entries(day).forEach(([id, n]) => { if (!shownIds.includes(id)) other += n || 0; });
    days.push({ d, k, day, other });
  }
  const showOther = days.some(x => x.other > 0);

  document.getElementById('weekHead').innerHTML = '<tr><th>Day</th>' +
    shown.map(ex => `<th>${escapeHTML(shortName(ex))}</th>`).join('') + (showOther ? '<th>Other</th>' : '') + '</tr>';

  const totals = {}; let otherTotal = 0;
  document.getElementById('history').innerHTML = days.map(({ d, k, day, other }) => {
    otherTotal += other;
    const label = d.toLocaleDateString(undefined, { weekday: 'short' }) + ` ${d.getMonth() + 1}/${d.getDate()}`;
    return `<tr class="${k === todayKey() ? 'today' : ''}"><td>${label}</td>` +
      shown.map(ex => { totals[ex.id] = (totals[ex.id] || 0) + (day[ex.id] || 0); return `<td>${day[ex.id] || ''}</td>`; }).join('') +
      (showOther ? `<td>${other || ''}</td>` : '') + '</tr>';
  }).join('');
  document.getElementById('weekTotal').innerHTML = '<tr><td>Total</td>' +
    shown.map(ex => `<td>${totals[ex.id] || 0}</td>`).join('') + (showOther ? `<td>${otherTotal}</td>` : '') + '</tr>';

  const end = new Date(start); end.setDate(start.getDate() + 6);
  const fmt = d => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  document.getElementById('weekLabel').textContent = `${fmt(start)} – ${fmt(end)}`;
  document.getElementById('weekYear').textContent = end.getFullYear();
  document.getElementById('nextWeek').disabled = weekStart >= mondayOf(todayKey());   // no future weeks
}

function shiftWeek(n) {
  const d = parseKey(weekStart); d.setDate(d.getDate() + 7 * n);
  weekStart = keyFor(d); renderWeek();
}

document.getElementById('logBtn').onclick = () => {
  weekStart = mondayOf(activeDay);
  document.getElementById('logPanel').hidden = false;
  renderWeek(); checkOffline();
};
document.getElementById('closeLog').onclick = () => { document.getElementById('logPanel').hidden = true; };
document.getElementById('prevWeek').onclick = () => shiftWeek(-1);
document.getElementById('nextWeek').onclick = () => shiftWeek(1);

// Is the offline helper ready? (Shown at the bottom of the Log Book.)
async function checkOffline() {
  const el = document.getElementById('offlineStatus');
  try {
    const ready = navigator.serviceWorker && navigator.serviceWorker.controller &&
      (await caches.keys()).some(k => k.startsWith('repzone-'));
    el.textContent = ready ? 'Offline: READY ✓' : 'Offline: not ready yet. Open the app once with internet, then close and reopen it.';
  } catch (e) { el.textContent = 'Offline: not available here.'; }
}

// ===================================================================
//  START UP: runs once when the app opens
// ===================================================================
// If the app stays open past midnight, roll "today" forward when it comes back to the screen
let lastToday = todayKey();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && todayKey() !== lastToday) {
    if (activeDay === lastToday) activeDay = todayKey();
    lastToday = todayKey(); render();
  }
});

buildRows();
render();

// Offline support (a "service worker"), only works once the page is hosted on https://
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
