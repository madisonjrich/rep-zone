// Test: every theme fits on one screen (no scrolling) on small, medium and large iPhones.
const { chromium } = require('playwright');
const path = require('path');
const S = path.join(__dirname, 'screenshots') + '/';
require('fs').rmSync(S, { recursive: true, force: true });   // clear old screenshots first
require('fs').mkdirSync(S, { recursive: true });
const APP = 'file://' + path.join(__dirname, '..', 'index.html');
const PHONES = [   // full screen size of a Home Screen app, plus status bar (top) and home bar (bottom)
  { name: 'iPhone SE',          w: 375, h: 667, top: 20, bottom: 0 },
  { name: 'iPhone 13/14',       w: 390, h: 844, top: 47, bottom: 34 },
  { name: 'iPhone 15 Pro Max',  w: 430, h: 932, top: 59, bottom: 34 },
];
(async () => {
  const b = await chromium.launch();
  let problems = 0;
  for (const ph of PHONES) {
    const ctx = await b.newContext({ viewport: { width: ph.w, height: ph.h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(APP);
    await p.evaluate(() => localStorage.setItem('repzone.v1', JSON.stringify({
      '2026-11-30': { chin: 30, push: 40, squat: 20, c1: 24 }, '2026-11-29': { chin: 20, push: 40, ab: 20, squat: 40 }, '2026-11-25': { chin: 10, push: 20, ab: 10, squat: 20 } })));
    // HARDEST CASE: the list is full (12), two long-named exercises of your own are showing,
    // and a hidden exercise (Push-ups) has reps this week, so the Log grows an "Other" column.
    await p.evaluate(() => {
      const mine = [['c1', 'Bulgarian Split Squa', 12], ['c2', 'Lunges', 15], ['c3', 'Burpees', 10], ['c4', 'Kettlebell Swings', 25],
        ['c5', 'Dips', 10], ['c6', 'Pistol Squats', 5], ['c7', 'Plank Seconds', 60], ['c8', 'Box Jumps', 10]];
      localStorage.setItem('repzone.custom', JSON.stringify(mine.map(([id, name, set]) => ({ id, name, set }))));
      localStorage.setItem('repzone.view', JSON.stringify(['chin', 'c1', 'squat', 'c2']));
    });
    await p.reload();
    // pretend to be an iPhone: add its status bar / home bar heights
    await p.addStyleTag({ content: `:root { --top-gap: ${ph.top + 20}px !important; --bottom: ${ph.bottom + 8}px !important; }` });
    const shots = [];
    const themeCount = await p.evaluate(() => THEMES.length);   // checks however many themes exist
    for (let t = 0; t < themeCount; t++) {
      for (const view of ['main', 'log', 'ex']) {
        if (view === 'log') await p.click('#logBtn');
        if (view === 'ex') await p.click('#exBtn');
        await p.waitForTimeout(80);
        const r = await p.evaluate(({ view, bottom }) => {
          const H = innerHeight;
          const root = view === 'log' ? document.querySelector('#logPanel .page') : view === 'ex' ? document.querySelector('#exPanel .page') : document.getElementById('mainPage');
          const theme = document.getElementById('themeBtn').getBoundingClientRect();
          let lowest = 0, worst = '';
          root.querySelectorAll('*').forEach(el => {
            const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
            if (!r.height || cs.display === 'none' || cs.visibility === 'hidden' || el.closest('.marquee') || el.classList.contains('pop')) return;
            if (r.bottom > lowest) { lowest = r.bottom; worst = el.tagName + '.' + el.className + '#' + el.id; }
          });
          const top = Math.min(...[...root.children].filter(c => c.getBoundingClientRect().height).map(c => c.getBoundingClientRect().top));
          const adds = [...document.querySelectorAll('.ex .add')].map(a => Math.round(a.getBoundingClientRect().height));
          // NEW CHECK: things must not overlap or spill out of their box
          let overlap = '';
          // nothing may stick out past the right edge of the screen (e.g. a too-wide table)
          root.querySelectorAll('table, .tools, #exGrid, .daybar').forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2) overlap = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ' is wider than the screen';
          });
          // words must fit inside the bottom buttons and the exercise chips (every view)
          root.querySelectorAll('.tools .btn, .chip').forEach(c => {
            if (c.scrollWidth > c.clientWidth + 2 || c.scrollHeight > c.clientHeight + 2) overlap = 'text spills out of ' + c.className + ' "' + c.textContent.trim() + '"';
          });
          if (view === 'ex') {
            const chips = [...root.querySelectorAll('.chip')].map(c => c.getBoundingClientRect().height);
            if (chips.length !== 12) overlap = 'expected 12 exercise chips, got ' + chips.length;
            if (Math.min(...chips) < 34) overlap = 'exercise chips too small to tap (' + Math.round(Math.min(...chips)) + 'px)';
          }
          if (view === 'main') {
            document.querySelectorAll('.ex').forEach(ex => {
              const box = ex.getBoundingClientRect();
              ex.querySelectorAll('.add, .led, .undo').forEach(c => {
                const r = c.getBoundingClientRect();
                if (r.bottom > box.bottom + 1 || c.scrollHeight > c.clientHeight + 2 || c.scrollWidth > c.clientWidth + 2) overlap = 'exercise row content spills out (' + c.className + ')';
              });
            });
            const kids = [...document.querySelector('#mainPage .screen').children].filter(c => c.getBoundingClientRect().height);
            for (let i = 1; i < kids.length; i++)
              if (kids[i].getBoundingClientRect().top < kids[i - 1].getBoundingClientRect().bottom - 1) overlap = kids[i - 1].className + kids[i - 1].id + ' overlaps next';
          }
          return {
            theme: document.getElementById('themeBtn').textContent.trim(),
            scrolls: document.documentElement.scrollHeight > H + 1 || document.body.scrollHeight > H + 1,
            overflowBottom: Math.round(lowest - (H - bottom)), worst,
            btn: [Math.round(theme.top), Math.round(theme.right)],
            btnOverlap: Math.round(theme.bottom - top),
            minButton: view === 'main' ? Math.min(...[...document.querySelectorAll('.ex')].map(e => Math.round(e.getBoundingClientRect().height))) : null,
            overlap,
          };
        }, { view, bottom: ph.bottom });
        const bad = r.overlap || r.scrolls || r.overflowBottom > 0 || r.btnOverlap > 0 || (r.minButton !== null && r.minButton < 44);
        if (bad) problems++;
        console.log(`${bad ? 'PROBLEM' : 'ok     '} ${ph.name.padEnd(17)} ${r.theme.split(':')[0].padEnd(10)} ${view.padEnd(4)} ` +
          `themeBtn@${r.btn} overlap:${r.btnOverlap} bottom-overflow:${r.overflowBottom}${r.overflowBottom > 0 ? ' (' + r.worst + ')' : ''}` +
          (r.minButton !== null ? ` smallest-button:${r.minButton}px` : '') + (r.overlap ? ' OVERLAP: ' + r.overlap : ''));
        if (ph.name === 'iPhone SE' || ph.name === 'iPhone 13/14') {
          const f = `${S}fit_${ph.w}_${t + 1}_${view}.png`; await p.screenshot({ path: f }); shots.push(f);
        }
        if (view === 'log') await p.click('#closeLog');
        if (view === 'ex') await p.click('#exCancel');
      }
      await p.click('#themeBtn');
    }
    if (errs.length) { console.log('ERRORS', errs); problems++; }
    await ctx.close();
  }
  console.log(problems ? `\n${problems} problem(s)` : '\nALL GOOD');
  await b.close();
})();
