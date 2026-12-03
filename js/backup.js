/* backup.js
   COPY:   every exercise and every day, as rows you can paste into Google Sheets.
   IMPORT: paste rows back in (to restore a backup or bring in old history).
   The header row (e.g. "Lunges (+15)") tells Import which column is which,
   and lets it re-create exercises you made, e.g. on a new phone.
*/

// ===================================================================
//  COPY
// ===================================================================
document.getElementById('copyBtn').onclick = async () => {
  const exercises = allExercises();
  const days = Object.keys(log).sort();
  const lines = ['Date\t' + exercises.map(e => `${e.name} (+${e.set})`).join('\t')];
  days.forEach(k => {
    const d = parseKey(k);
    lines.push(`${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}\t` +
      exercises.map(ex => log[k][ex.id] || 0).join('\t'));
  });
  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    alert(`Copied ${days.length} day(s). Open Google Sheets, tap a cell, and Paste.`);
  } catch (e) {
    openImport(text);   // fallback: show the text in the import box so it can be selected manually
  }
};

// ===================================================================
//  IMPORT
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
    if (!m[3] && keyFor(d) > todayKey()) d.setFullYear(y - 1);   // no year + in the future -> last year
    return d;
  }
  return null;
}

// Read one header cell like "Lunges (+15)" or "Pushups" -> which exercise it means
function matchHeader(cell, newOnes, skipped) {
  const m = cell.match(/^(.*?)\s*\(\s*\+?\s*(\d+)\s*\)\s*$/);   // "Name (+15)" -> name + reps per tap
  const name = (m ? m[1] : cell).trim().slice(0, 20), set = m ? +m[2] : null;
  if (!name) return null;
  const known = allExercises().concat(newOnes).find(e => nameKey(e.name) === nameKey(name));
  if (known) return known.id;
  if (set > 0) {   // a new exercise we can re-create, because we know its reps per tap
    const ex = { id: 'c' + Date.now().toString(36) + newOnes.length, name, set };
    newOnes.push(ex); return ex.id;
  }
  skipped.push(name); return null;   // unknown, and no "(+reps)" to build it from
}

document.getElementById('importOk').onclick = () => {
  const lines = document.getElementById('importText').value.split(/\r?\n/);
  let columns = BUILT_IN.map(e => e.id);   // no header row = the 4 built-ins, in order
  const incoming = {}, dupes = [], bad = [], newOnes = [], skipped = [];
  lines.forEach((line, i) => {
    if (!line.trim()) return;
    // split on tabs or commas; if there are none (e.g. copied as spaces), split on spaces
    const cells = (/[\t,]/.test(line) ? line.split(/[\t,]/) : line.trim().split(/\s+/)).map(c => c.trim());
    if (cells.slice(1).some(c => /[a-z]/i.test(c))) {   // a header row: learn the columns
      columns = cells.slice(1).map(c => matchHeader(c, newOnes, skipped));
      return;
    }
    const d = parseDate(cells[0]);
    if (!d) { bad.push(i + 1); return; }
    const k = keyFor(d);
    if (incoming[k]) dupes.push(cells[0]);
    const day = {};
    columns.forEach((id, j) => { if (id) day[id] = Math.max(0, parseInt(cells[j + 1], 10) || 0); });
    incoming[k] = day;
  });

  const n = Object.keys(incoming).length;
  const msgEl = document.getElementById('importMsg');
  if (!n) { msgEl.textContent = 'Nothing to import. Check the format.'; return; }
  if (allExercises().length + newOnes.length > MAX_EXERCISES) {
    msgEl.textContent = `That would make more than ${MAX_EXERCISES} exercises. Delete some unused ones first.`; return;
  }
  let msg = `Import ${n} day(s)?`;
  if (newOnes.length) msg += `\n\nNew exercises will be added: ${newOnes.map(e => `${e.name} (+${e.set})`).join(', ')}`;
  if (skipped.length) msg += `\n\nSkipped columns (unknown, no "(+reps)" in the header): ${skipped.join(', ')}`;
  if (dupes.length) msg += `\n\nWARNING: these dates appear more than once; only the LAST row for each is kept: ${dupes.join(', ')}`;
  if (bad.length) msg += `\n\nSkipped unreadable line(s): ${bad.join(', ')}`;
  if (!confirm(msg)) return;

  newOnes.forEach(ex => customExercises.push(ex));
  if (newOnes.length) saveJSON(CUSTOM_KEY, customExercises);
  // Each pasted number replaces that exercise's number for that day. Exercises not in the paste are left alone.
  Object.entries(incoming).forEach(([k, day]) => {
    const target = log[k] || {};
    Object.entries(day).forEach(([id, reps]) => { if (reps > 0) target[id] = reps; else delete target[id]; });
    if (Object.keys(target).length) log[k] = target; else delete log[k];
  });
  save(); render(); dlg.close();
};
