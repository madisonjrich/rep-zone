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
    badge: '<span class="blink">NEW!</span> now with 8 themes',
    counter: ['You have done', 'total reps since this page went online.'],
    log: '~* The Log Book *~',
    sprite: { '#': '#00ff00', 'o': '#ffff00', '=': '#ff00ff' } },

  { id: 'mac', name: "Beige Box '84", bar: '#ffffff',
    title: 'Rep Zone', tagline: 'Welcome to Rep Zone.',
    marquee: '', badge: '',
    counter: ['Total reps:', ''],
    log: 'Log Book',
    top: '<div class="menubar"><b>&#10035;</b><span>File</span><span>Edit</span><span>Reps</span><span>Special</span></div>',
    sprite: { '#': '#000', 'o': '#000', '=': '#000' } },

  { id: 'ipod', name: 'Click Wheel', bar: '#d8d8d8',
    title: 'Rep Zone', tagline: 'Now Lifting',
    marquee: '', badge: '',
    counter: ['Total reps', ''],
    log: 'History',
    bottom: '<div class="wheel" aria-hidden="true"><span class="m">MENU</span><span class="l">&#9664;&#9664;</span><span class="r">&#9654;&#9654;</span><span class="p">&#9654; &#10073;&#10073;</span><div class="hub"></div></div>',
    sprite: { '#': '#2a2a2a', 'o': '#1666d6', '=': '#9aa' } },

  { id: 'space', name: 'Top 8 Profile', bar: '#003399',
    title: "REP ZONE's Profile", tagline: 'Mood: pumped &#128170;',
    marquee: '&hearts; thanks 4 the add!!! &hearts; ur in my top 8 &hearts; luv the new layout &hearts; lift 4 life &hearts;',
    badge: '<span class="online">&#9679; Online Now!</span>',
    counter: ['REP ZONE has', 'reps in their extended network.'],
    log: "REP ZONE's Blog",
    top: '<div class="navbar"><b>RepSpace</b><span>Home</span><span>Browse</span><span>Search</span><span>Invite</span></div>',
    sprite: { '#': '#ff1493', 'o': '#000', '=': '#003399' } },

  { id: 'yarn', name: 'Hand Knit', bar: '#e8a0b4',
    title: 'Rep Zone', tagline: 'knit one, purl one, lift one',
    marquee: '&#10047; knit one &#10047; purl one &#10047; lift one &#10047; repeat until cozy &#10047;',
    badge: '', counter: ['', 'reps stitched so far'],
    log: 'The Pattern Book',
    sprite: { '#': '#fff8e7', 'o': '#fbe7a1', '=': '#6a9a88' } },

  { id: 'less', name: 'Less', bar: '#ffffff',
    title: '.', tagline: '', marquee: '', badge: '',
    counter: ['', ''], log: '',
    sprite: {} },

  { id: 'more', name: 'MORE!!!', bar: '#ff00ff',
    title: 'REP ZONE!!!', tagline: '&#11088; THE #1 MOST EXTREME WORKOUT PAGE ON THE ENTIRE INTERNET &#11088;',
    marquee: '&#128293;&#128293; MAXIMUM REPS &#128175; ABSOLUTELY SWOLE &#128640; NOW WITH EXTRA EVERYTHING &#127881; DO NOT STOP &#128293;&#128293;',
    badge: '<span class="blink">NEW!!!</span> &#127881; <span class="blink">HOT!!!</span> &#127881; <span class="blink">FREE!!!</span>',
    counter: ['&#129327; YOU HAVE DONE &#129327;', '!!!!!! TOTAL REPS !!!!!!'],
    log: '&#128220; THE LEGENDARY SCROLLS &#128220;',
    bottom: '<div class="confetti" aria-hidden="true">&#127882; &#127880; &#127881; &#127873; &#127882; &#127880; &#127881; &#127873;</div>',
    sprite: { '#': '#00ff00', 'o': '#ffff00', '=': '#ff00ff' } },

  { id: 'field', name: 'Field Book', bar: '#e9b824',
    title: 'REP ZONE', tagline: 'Field Book No. 1 &middot; Property of: ____________',
    marquee: '', badge: '',
    counter: ['Total reps to date:', ''],
    log: 'Daily Record',
    sprite: { '#': '#444', 'o': '#444', '=': '#999' } },
];
const THEME_KEY = 'repzone.theme';
let themeIndex = 0;
try { themeIndex = Math.max(0, THEMES.findIndex(t => t.id === localStorage.getItem(THEME_KEY))); } catch (e) {}

function applyTheme(i) {
  const t = THEMES[i];
  document.body.className = t.id;                      // swaps which CSS "costume" applies
  document.getElementById('title').innerHTML = `<span>${t.title}</span>`;
  document.getElementById('tagline').innerHTML = t.tagline;
  document.getElementById('marqueeText').innerHTML = t.marquee;
  document.querySelector('.marquee').hidden = !t.marquee;
  document.getElementById('badge').innerHTML = t.badge;
  document.getElementById('counterPre').innerHTML = t.counter[0];
  document.getElementById('counterPost').innerHTML = t.counter[1];
  document.getElementById('logTitle').innerHTML = t.log;
  document.getElementById('extraTop').innerHTML = t.top || '';
  document.getElementById('extraBottom').innerHTML = t.bottom || '';
  document.querySelector('meta[name="theme-color"]').content = t.bar;
  drawSprite(t.sprite);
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
