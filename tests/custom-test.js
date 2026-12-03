// Test: custom exercises (add, pick 4, delete, limits) and Copy/Import round trips.
const { chromium, devices } = require('playwright');
const path = require('path');
const APP = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const dialogs = []; p.on('dialog', d => { dialogs.push(d.message()); d.accept(); });
  await p.goto(APP);
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('repzone.v1', JSON.stringify({ [todayKey()]: { ab: 10 } })); });
  await p.reload();
  await p.evaluate(() => { window.__clip = ''; navigator.clipboard.writeText = t => { window.__clip = t; return Promise.resolve(); }; });
  const names = () => p.$$eval('.ex .add b', bs => bs.map(x => x.textContent));
  let failures = 0;
  const ok = (label, cond) => { if (!cond) failures++; console.log((cond ? 'PASS ' : 'FAIL ') + label); };
  ok('starts with built-in 4', JSON.stringify(await names()) === JSON.stringify(['Chin-ups','Push-ups','Ab Wheel','Squats']));

  await p.click('#exBtn');
  ok('panel: 4 picked, Save on', (await p.textContent('#pickCount')).startsWith('4 of 4') && !(await p.isDisabled('#exSave')));
  const add = async (n, r) => { await p.fill('#newName', n); await p.fill('#newSet', r); await p.click('#newEx button'); return p.textContent('#exMsg'); };
  ok('add Lunges +15', (await add('Lunges', '15')).includes('Added Lunges'));
  ok('duplicate "pushups" rejected', (await add('pushups', '5')).includes('already have'));
  ok('bad reps rejected', (await add('Burpees', 'abc')).includes('whole number'));
  ok('zero reps rejected', (await add('Burpees', '0')).includes('whole number'));
  ok('blank name rejected', (await add('   ', '5')).includes('Type a name'));
  await add('<b>x</b>', '5');
  ok('typed HTML shown as plain text', (await p.textContent('#exGrid')).includes('<b>x</b>'));
  await p.click('[data-pick="ab"]');                                   // un-pick Ab Wheel
  ok('3 picked -> Save off', await p.isDisabled('#exSave'));
  const lungesId = await p.evaluate(() => customExercises.find(e => e.name === 'Lunges').id);
  await p.click(`[data-pick="${lungesId}"]`);
  await p.click('[data-pick="ab"]');   // a 5th pick should be refused
  ok('5th pick refused with a message', (await p.textContent('#exMsg')).includes('Only 4') && (await p.evaluate(() => picked.length)) === 4);
  await p.click('#exSave');
  ok('main now shows Lunges in slot 4', JSON.stringify(await names()) === JSON.stringify(['Chin-ups','Push-ups','Squats','Lunges']));
  await p.click(`[data-id="${lungesId}"]`); await p.click(`[data-id="${lungesId}"]`);
  ok('tap Lunges twice = 30', (await p.textContent('#n-' + lungesId)) === '30');
  ok('hidden Ab still counts in total (40)', (await p.$$eval('#digits i', is => is.map(i => i.textContent).join(''))) === '000040');

  await p.reload();
  ok('view remembered after reopening', JSON.stringify(await names()) === JSON.stringify(['Chin-ups','Push-ups','Squats','Lunges']));
  await p.evaluate(() => { navigator.clipboard.writeText = t => { window.__clip = t; return Promise.resolve(); }; });

  await p.click('#logBtn');
  ok('Log columns: Day Chin Push Squat Lunges Other', (await p.$$eval('#weekHead th', t => t.map(x => x.textContent).join(' '))) === 'Day Chin Push Squat Lunges Other');
  await p.click('#closeLog');

  await p.click('#exBtn');
  ok('Lunges (has reps) has no delete button', !(await p.$(`[data-del="${lungesId}"]`)));
  const xId = await p.evaluate(() => customExercises.find(e => e.name === '<b>x</b>').id);
  await p.click(`[data-del="${xId}"]`);
  ok('first tap on x asks "Sure?"', (await p.textContent(`[data-del="${xId}"]`)) === 'Sure?');
  await p.click(`[data-del="${xId}"]`);
  ok('second tap deletes it', !(await p.evaluate(id => !!findExercise(id), xId)));
  for (let i = 0; i < 20 && !(await p.isDisabled('#newName')); i++) await add('Extra' + i, '5');
  ok('list capped at 12, inputs off', (await p.evaluate(() => allExercises().length)) === 12 && await p.isDisabled('#newName'));
  await p.click('#exCancel');

  await p.click('#copyBtn'); await p.waitForTimeout(100);
  const clip = await p.evaluate(() => window.__clip);
  ok('Copy header has "Lunges (+15)"', clip.split('\n')[0].includes('Lunges (+15)'));

  // NEW PHONE: wipe everything, paste the backup back in
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.click('#importBtn'); await p.fill('#importText', clip); await p.click('#importOk'); await p.waitForTimeout(100);
  const after = await p.evaluate(() => ({ n: allExercises().length, lunges: customExercises.some(e => e.name === 'Lunges' && e.set === 15), today: log[todayKey()] }));
  ok('restore re-created exercises (12) incl. Lunges +15', after.n === 12 && after.lunges);
  ok('restore brought back today\'s reps (ab 10 + lunges 30)', after.today && after.today.ab === 10 && Object.values(after.today).includes(30));

  // OLD SHEET format with your original headers
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.click('#importBtn');
  await p.fill('#importText', '11/20/2026\tChin-ups\tPushups\tAb Wheels\tSquats\n11/20\t10\t20\t5\t10\n11/21\t10\t20\t10\t10');
  await p.click('#importOk'); await p.waitForTimeout(100);
  const old = await p.evaluate(() => ({ n: allExercises().length, d: log['2026-11-20'] }));
  ok('old headers map to built-ins, no new exercises', old.n === 4 && JSON.stringify(old.d) === JSON.stringify({ chin: 10, push: 20, ab: 5, squat: 10 }));
  // README history (no header)
  await p.click('#importBtn'); await p.fill('#importText', '11/25/2026\t10\t20\t10\t20'); await p.click('#importOk'); await p.waitForTimeout(100);
  ok('no-header rows still import as built-ins', JSON.stringify(await p.evaluate(() => log['2026-11-25'])) === JSON.stringify({ chin: 10, push: 20, ab: 10, squat: 20 }));
  ok('no errors', errs.length === 0); if (errs.length) console.log(errs);
  console.log(failures ? `\n${failures} FAILED` : '\nALL GOOD');
  await b.close();
})();
