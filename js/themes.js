/* themes.js
   The 8 themes: names, words and colors. Their looks live in css/themes.css.
*/

// ===================================================================
//  THEMES: each one is a "costume". The CSS for each lives in themes.css,
//  under the theme's id (for example  body.mac .btn { ... }  ).
//  This list holds the words and colors that change with each costume.
// ===================================================================
const THEMES = [
  { id: 'web97', name: "Homepage '97", bar: '#000000',
    title: 'REP ZONE', tagline: '~ a homepage for getting swole ~',
    marquee: '*~*~* WELCOME TO THE REP ZONE *~*~* ONE TAP = ONE SET *~*~* NO EXCUSES *~*~* THANK U FOR VISITING *~*~*',
    badge: '<span class="blink">NEW!</span> now with {n} themes',   // {n} = number of themes, filled in automatically
    counter: ['You have done', 'total reps since this page went online.'],
    log: '~* The Log Book *~',
    sprite: { '#': '#00ff00', 'o': '#ffff00', '=': '#ff00ff' } },

  { id: 'more', name: 'MORE!!!', bar: '#ff00ff',
    title: 'REP ZONE!!!', tagline: '&#11088; #1 MOST EXTREME APP &#11088;',
    marquee: '&#128293;&#128293; MAXIMUM REPS &#128175; ABSOLUTELY SWOLE &#128640; NOW WITH EXTRA EVERYTHING &#127881; DO NOT STOP &#128293;&#128293;',
    badge: '<span class="blink">NEW!!!</span> <span class="blink">HOT!!!</span>',
    counter: ['&#129327;', 'REPS!!!'],
    log: '&#128220; THE LEGENDARY SCROLLS &#128220;',
    bottom: '<div class="confetti" aria-hidden="true">&#127882; &#127880; &#127881; &#127873; &#127882; &#127880; &#127881; &#127873;</div>',
    sprite: { '#': '#00ff00', 'o': '#ffff00', '=': '#ff00ff' } },

  { id: 'sheet', name: 'Spreadsheet', bar: '#217346',
    title: 'REPS.xlsx', tagline: '', marquee: '', badge: '',
    counter: ['Total reps =SUM(all)', ''],
    log: 'Sheet2: History',
    top: '<div class="formula"><span>B2</span><span class="fx">fx</span><span class="ftext">=SETS*REPS</span></div>' +
         '<div class="colhdr" aria-hidden="true"><span></span><span>A</span><span>B</span><span>C</span></div>',
    bottom: '<div class="tabs" aria-hidden="true"><span class="on">Workouts</span><span>Sheet2</span><span>+</span></div>',
    sprite: { '#': '#217346', 'o': '#217346', '=': '#c6c6c6' } },

  { id: 'kpop', name: 'K-Pop Stage', bar: '#1a0033',
    title: 'REP ZONE', tagline: '오늘도 운동! (workout today too!)',
    marquee: '&#9825; 화이팅! &#9825; FIGHTING! &#9825; ONE MORE SET &#9825; 사랑해요 &#9825; ENCORE! &#9825;',
    badge: '', counter: ['&#9825;', 'reps streamed'],
    log: 'Comeback Schedule',
    sprite: { '#': '#e0b0ff', 'o': '#ffffff', '=': '#ff7ad9' } },

  { id: 'metal', name: 'Death Metal', bar: '#000000',
    title: 'REPZ', tagline: 'grim and frostbitten gains',
    marquee: '&#10022; RAW &#10022; COLD &#10022; GRIM &#10022; FROSTBITTEN REPS &#10022; HAIL THE SQUAT &#10022; IN THE NORTHERN DARKNESS WE LIFT &#10022;',
    badge: '', counter: ['', 'reps ov frost'],
    log: 'Chronicles ov the Frozen Gym',
    art: drawMetalArt,   // draws the thorny logo + forest (js/metal-logo.js)
    sprite: { '#': '#d9d9d9', 'o': '#d9d9d9', '=': '#5a5a5a' } },

  { id: 'cats', name: 'Cats', bar: '#f6c89f',
    title: 'REP ZONE', tagline: '9 lives. 0 skipped leg days.',
    marquee: '=^..^= purr-sonal records only =^..^= knock it off the table =^..^= nap after squats =^..^= mrrp? =^..^= if it fits, it lifts =^..^=',
    badge: '', counter: ['', 'reps (purr)'],
    log: 'The Nap Log',
    // a pixel cat doing push-ups.  # fur   e eyes   p nose   = floor
    frames: [[
      '........................',
      '........................',
      '#.................#...#.',
      '#.................#####.',
      '#.................#e#e#.',
      '.#................##p##.',
      '..#################.....',
      '..################......',
      '...##..........##.......',
      '...##..........##.......',
      '...##..........##.......',
      '========================',
    ], [
      '........................',
      '........................',
      '........................',
      '#.......................',
      '#.................#...#.',
      '#.................#####.',
      '.#................#e#e#.',
      '..#...............##p##.',
      '..#################.....',
      '..################......',
      '...##.........###.......',
      '========================',
    ]],
    sprite: { '#': '#e8872e', 'e': '#2b1a0e', 'p': '#ff8fab', '=': '#c9a27a' } },
];
const THEME_KEY = 'repzone.theme';
let themeIndex = 0;
try { themeIndex = Math.max(0, THEMES.findIndex(t => t.id === localStorage.getItem(THEME_KEY))); } catch (e) {}

function applyTheme(i) {
  const t = THEMES[i];
  document.body.className = t.id;                      // swaps which CSS "costume" applies
  document.getElementById('title').innerHTML = `<span>${t.title}</span>`;
  document.getElementById('title').dataset.text = t.title;   // a hidden copy some themes use for effects
  document.getElementById('tagline').innerHTML = t.tagline;
  document.getElementById('marqueeText').innerHTML = t.marquee;
  document.querySelector('.marquee').hidden = !t.marquee;
  document.getElementById('badge').innerHTML = t.badge.replace('{n}', THEMES.length);
  document.getElementById('counterPre').innerHTML = t.counter[0];
  document.getElementById('counterPost').innerHTML = t.counter[1];
  document.getElementById('logTitle').innerHTML = t.log;
  document.getElementById('extraTop').innerHTML = t.top || '';
  document.getElementById('extraBottom').innerHTML = t.bottom || '';
  document.querySelector('meta[name="theme-color"]').content = t.bar;
  drawSprite(t.sprite, t.frames);   // frames: a theme's own drawing, if it has one
  if (t.art) t.art(t.title);   // themes that draw their own art (Death Metal)
  document.getElementById('themeBtn').innerHTML =
    `<span class="tword">THEME</span> ${i + 1}/${THEMES.length}<span class="tname">: ${t.name}</span> &#9654;`;
  try { localStorage.setItem(THEME_KEY, t.id); } catch (e) {}
}

// Tap the theme button: go to the next theme. After the last one, wrap back to 1.
document.getElementById('themeBtn').onclick = () => {
  themeIndex = (themeIndex + 1) % THEMES.length;   // "%" = remainder, so 8 -> back to 0
  applyTheme(themeIndex);
};
applyTheme(themeIndex);

// If the screen changes size (e.g. rotating the phone), redraw any theme art to fit
window.addEventListener('resize', () => { const t = THEMES[themeIndex]; if (t.art) t.art(t.title); });
