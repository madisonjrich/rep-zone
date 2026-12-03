/* picker.js
   The Exercises page: pick which 4 exercises show on the main screen (the order you
   tap them = their order on screen), add your own, and delete unused ones you made.
   Nothing changes on the main screen until you tap Save.
*/
const exPanel = document.getElementById('exPanel');
let picked = [];        // ids picked so far, in order
let armedDelete = null; // the exercise waiting for a second tap on its ✕

function exMsg(text) { document.getElementById('exMsg').textContent = text || ''; }

function renderPicker() {
  document.getElementById('exGrid').innerHTML = allExercises().map(ex => {
    const slot = picked.indexOf(ex.id) + 1;   // 0 = not picked
    const canDelete = !BUILT_IN.includes(ex) && !hasReps(ex.id);
    const del = canDelete
      ? `<button class="btn del" type="button" data-del="${ex.id}" aria-label="Delete ${escapeHTML(ex.name)}">${armedDelete === ex.id ? 'Sure?' : '&times;'}</button>`
      : '';
    return `<div class="chipwrap">
      <button class="btn chip" type="button" data-pick="${ex.id}" aria-pressed="${slot > 0}">
        <span class="slot">${slot || ''}</span><span class="cname">${escapeHTML(ex.name)}</span><small>+${ex.set}</small>
      </button>${del}</div>`;
  }).join('');
  const n = picked.length;
  document.getElementById('pickCount').textContent =
    n === SHOWN ? `${SHOWN} of ${SHOWN} picked. Tap Save.` : `${n} of ${SHOWN} picked. Tap to pick ${SHOWN - n} more.`;
  document.getElementById('exSave').disabled = n !== SHOWN;
  const full = allExercises().length >= MAX_EXERCISES;
  document.querySelectorAll('#newEx input, #newEx button').forEach(el => el.disabled = full);
  if (full && !document.getElementById('exMsg').textContent) exMsg(`List is full (${MAX_EXERCISES}). Delete an unused one to add more.`);
}

document.getElementById('exBtn').onclick = () => {
  picked = visibleExercises().map(e => e.id);
  armedDelete = null; exMsg('');
  exPanel.hidden = false;
  renderPicker();
};
document.getElementById('exCancel').onclick = () => { exPanel.hidden = true; };
document.getElementById('exSave').onclick = () => {
  if (picked.length !== SHOWN) return;
  setView(picked);
  buildRows(); render();
  exPanel.hidden = true;
};

// Tapping an exercise picks it (or un-picks it); tapping ✕ twice deletes it
document.getElementById('exGrid').addEventListener('click', e => {
  const pick = e.target.closest('[data-pick]'), del = e.target.closest('[data-del]');
  if (del) {
    const id = del.dataset.del;
    if (armedDelete !== id) {                      // first tap: ask "Sure?"
      armedDelete = id; renderPicker();
      clearTimeout(renderPicker.t);
      renderPicker.t = setTimeout(() => { armedDelete = null; renderPicker(); }, 3000);
      return;
    }
    const ex = findExercise(id);
    deleteCustom(id); picked = picked.filter(p => p !== id); armedDelete = null;
    exMsg(`Deleted ${ex.name}.`); renderPicker();
    return;
  }
  if (pick) {
    const id = pick.dataset.pick;
    if (picked.includes(id)) picked = picked.filter(p => p !== id);
    else if (picked.length < SHOWN) picked.push(id);
    else { exMsg(`Only ${SHOWN} can show. Tap one of the numbered ones to un-pick it first.`); return; }
    exMsg(''); renderPicker();
  }
});

// Adding a new exercise: check the name and number before saving
document.getElementById('newEx').addEventListener('submit', e => {
  e.preventDefault();
  const nameEl = document.getElementById('newName'), setEl = document.getElementById('newSet');
  const name = nameEl.value.trim().replace(/\s+/g, ' ');
  const set = Number(setEl.value.trim());
  if (!name) return exMsg('Type a name first.');
  if (name.length > 20) return exMsg('Name is too long (20 letters max).');
  if (allExercises().some(ex => nameKey(ex.name) === nameKey(name))) return exMsg(`You already have "${name}".`);
  if (!Number.isInteger(set) || set < 1 || set > 999) return exMsg('Reps per tap must be a whole number from 1 to 999.');
  if (allExercises().length >= MAX_EXERCISES) return exMsg(`List is full (${MAX_EXERCISES}).`);
  const ex = addCustom(name, set);
  if (picked.length < SHOWN) picked.push(ex.id);   // auto-pick it if there's room
  nameEl.value = ''; setEl.value = '';
  nameEl.blur(); setEl.blur();                      // put the iPhone keyboard away
  exMsg(`Added ${name} (+${set}).`);
  renderPicker();
});
