/* app.js
   The main app: draws the buttons, handles taps, backup and import. Loaded LAST, because it uses the other files.
*/

// ===================================================================
//  DRAWING
// ===================================================================
const exWrap = document.getElementById('exercises');
EXERCISES.forEach(ex => {
  const row = document.createElement('div');
  row.className = 'ex';
  row.innerHTML = `
    <button class="btn add" data-id="${ex.id}"><b>${ex.name}</b><span>tap = +${ex.set}</span></button>
    <div class="led"><div class="tally" id="t-${ex.id}"></div><div class="n" id="n-${ex.id}">0</div><div class="s" id="s-${ex.id}">0 sets</div></div>
    <button class="btn undo" data-undo="${ex.id}" aria-label="Remove one set of ${ex.name}">&minus;</button>`;
  exWrap.appendChild(row);
});

function render() {
  const day = log[activeDay] || {};
  EXERCISES.forEach(ex => {
    const reps = day[ex.id] || 0;
    document.getElementById('n-' + ex.id).textContent = reps;
    const sets = reps / ex.set;
    document.getElementById('s-' + ex.id).textContent =
      (Number.isInteger(sets) ? sets : sets.toFixed(1)) + (sets === 1 ? ' set' : ' sets');
    document.querySelector(`[data-undo="${ex.id}"]`).disabled = reps === 0;
    // tally marks (only the Field Book theme shows these): one mark per full set, bundles of 5
    const whole = Math.floor(sets);
    document.getElementById('t-' + ex.id).innerHTML = whole
      ? '<span class="t5">||||</span>'.repeat(Math.floor(whole / 5)) + '|'.repeat(whole % 5)
      : '&ndash;';
  });

  const isToday = activeDay === todayKey();
  const d = parseKey(activeDay);
  document.getElementById('dayLabel').textContent = isToday ? 'TODAY' : d.toLocaleDateString(undefined, { weekday: 'long' }).toUpperCase();
  document.getElementById('dayDate').textContent = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  document.getElementById('nextDay').disabled = isToday;

  // hit counter = all reps ever
  let total = 0;
  Object.values(log).forEach(day => EXERCISES.forEach(ex => total += day[ex.id] || 0));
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
    const ex = EXERCISES.find(x => x.id === add.dataset.id);
    log[activeDay] = log[activeDay] || {};
    log[activeDay][ex.id] = (log[activeDay][ex.id] || 0) + ex.set;
    save(); render(); celebrate(add.parentElement, '+' + ex.set);
  } else if (undo) {
    const ex = EXERCISES.find(x => x.id === undo.dataset.undo);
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
}

document.getElementById('prevDay').onclick = () => shiftDay(-1);
document.getElementById('nextDay').onclick = () => shiftDay(1);

// ===================================================================
//  LOG BOOK PANEL: one week (Monday to Sunday) per page, no scrolling
// ===================================================================
let weekStart = null;   // the Monday of the week being shown, like "2026-11-30"

function mondayOf(key) {
  const d = parseKey(key);
  d.setDate(d.getDate() - (d.getDay() + 6) % 7);   // step back to Monday
  return keyFor(d);
}

function renderWeek() {
  const start = parseKey(weekStart);
  const totals = {};
  let rows = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = keyFor(d), day = log[k] || {};
    const label = d.toLocaleDateString(undefined, { weekday: 'short' }) + ` ${d.getMonth() + 1}/${d.getDate()}`;
    rows += `<tr class="${k === todayKey() ? 'today' : ''}"><td>${label}</td>` +
      EXERCISES.map(ex => { totals[ex.id] = (totals[ex.id] || 0) + (day[ex.id] || 0); return `<td>${day[ex.id] || ''}</td>`; }).join('') + '</tr>';
  }
  document.getElementById('history').innerHTML = rows;
  document.getElementById('weekTotal').innerHTML =
    '<tr><td>Total</td>' + EXERCISES.map(ex => `<td>${totals[ex.id] || 0}</td>`).join('') + '</tr>';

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
//  BACKUP: copy as tab-separated text (pastes straight into Google Sheets)
// ===================================================================
document.getElementById('copyBtn').onclick = async () => {
  const days = Object.keys(log).sort();
  const lines = ['Date\t' + EXERCISES.map(e => e.name).join('\t')];
  days.forEach(k => {
    const d = parseKey(k);
    lines.push(`${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}\t` +
      EXERCISES.map(ex => log[k][ex.id] || 0).join('\t'));
  });
  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    alert(`Copied ${days.length} day(s). Open Google Sheets, tap a cell, and Paste.`);
  } catch (e) {
    // fallback: show the text in the import box so it can be selected manually
    openImport(text);
  }
};

// ===================================================================
//  IMPORT / RESTORE
// ===================================================================
const dlg = document.getElementById('importDlg');
function openImport(prefill) {
  document.getElementById('importText').value = prefill || '';
  document.getElementById('importMsg').textContent = '';
  dlg.showModal();
}
document.getElementById('importBtn').onclick = () => openImport('');
document.getElementById('importCancel').onclick = () => dlg.close();

function parseDate(s) {
  s = s.trim();
  let m;
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return new Date(+m[1], m[2] - 1, +m[3]);
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/))) {
    let y = m[3] ? +m[3] : new Date().getFullYear();
    if (y < 100) y += 2000;
    const d = new Date(y, m[1] - 1, +m[2]);
    // no year given and it would land in the future -> assume last year
    if (!m[3] && keyFor(d) > todayKey()) d.setFullYear(y - 1);
    return d;
  }
  return null;
}

document.getElementById('importOk').onclick = () => {
  const lines = document.getElementById('importText').value.split(/\r?\n/);
  const incoming = {}, dupes = [], bad = [];
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    // split on tabs or commas; if there are none (e.g. copied as spaces), split on spaces
    const cells = (/[\t,]/.test(line) ? line.split(/[\t,]/) : line.trim().split(/\s+/)).map(c => c.trim());
    // header row (e.g. "11/20/2026  Chin-ups  Pushups ...") -> skip
    if (cells.slice(1).some(c => /[a-z]/i.test(c))) return;
    const d = parseDate(cells[0]);
    if (!d) { if (i > 0 || !/date/i.test(cells[0])) bad.push(i + 1); return; } // skip header row quietly
    const k = keyFor(d);
    if (incoming[k]) dupes.push(cells[0]);
    const day = {};
    EXERCISES.forEach((ex, j) => {
      const n = parseInt(cells[j + 1], 10);
      if (n > 0) day[ex.id] = n;
    });
    incoming[k] = day;
  });
  const n = Object.keys(incoming).length;
  if (!n) { document.getElementById('importMsg').textContent = 'Nothing to import. Check the format.'; return; }
  let msg = `Import ${n} day(s)?`;
  if (dupes.length) msg += `\n\nWARNING: these dates appear more than once; only the LAST row for each is kept: ${dupes.join(', ')}`;
  if (bad.length) msg += `\n\nSkipped unreadable line(s): ${bad.join(', ')}`;
  if (!confirm(msg)) return;
  Object.entries(incoming).forEach(([k, day]) => {
    if (Object.keys(day).length) log[k] = day; else delete log[k];
  });
  save(); render(); dlg.close();
};



// ===================================================================
//  PEEK: show the raw notebook, exactly as it's stored on the phone
// ===================================================================
document.getElementById('peekBtn').onclick = () => {
  let raw = '';
  try { raw = localStorage.getItem(STORAGE_KEY) || '{}'; } catch (e) { raw = '(could not read storage)'; }
  let pretty = raw;
  try { pretty = JSON.stringify(JSON.parse(raw), null, 2); } catch (e) {}
  document.getElementById('peekText').textContent =
    `Label: "${STORAGE_KEY}"\nSize: ${raw.length} characters\n\n${pretty}`;
  document.getElementById('peekDlg').showModal();
};
document.getElementById('peekClose').onclick = () => document.getElementById('peekDlg').close();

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

render();

// Offline support (a "service worker"), only works once the page is hosted on https://
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
