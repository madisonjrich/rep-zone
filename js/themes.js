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
    title: 'REP ZONE!!!', tagline: '&#11088; #1 MOST EXTREME APP &#11088;',
    marquee: '&#128293;&#128293; MAXIMUM REPS &#128175; ABSOLUTELY SWOLE &#128640; NOW WITH EXTRA EVERYTHING &#127881; DO NOT STOP &#128293;&#128293;',
    badge: '<span class="blink">NEW!!!</span> <span class="blink">HOT!!!</span>',
    counter: ['&#129327;', 'REPS!!!'],
    log: '&#128220; THE LEGENDARY SCROLLS &#128220;',
    bottom: '<div class="confetti" aria-hidden="true">&#127882; &#127880; &#127881; &#127873; &#127882; &#127880; &#127881; &#127873;</div>',
    sprite: { '#': '#00ff00', 'o': '#ffff00', '=': '#ff00ff' } },

  { id: 'field', name: 'Field Book', bar: '#e9b824',
    title: 'REP ZONE', tagline: 'Field Book No. 1 &middot; Property of: ____________',
    marquee: '', badge: '',
    counter: ['Total reps to date:', ''],
    log: 'Daily Record',
    sprite: { '#': '#444', 'o': '#444', '=': '#999' } },
  { id: 'meme', name: 'Meme Caption', bar: '#1c1c1c',
    title: 'REP ZONE', tagline: "I'm not doing a bit. I just love squats.",
    marquee: "NOBODY ASKED HOW MANY PUSH-UPS I DID &#10022; ANYWAY IT WAS 40 &#10022; MY ARMS ARE FINE &#10022; THIS IS A NORMAL AMOUNT OF CHIN-UPS &#10022; I'M FINE &#10022;",
    badge: '', counter: ['TOTAL REPS:', "(that's normal)"],
    log: 'The Evidence',
    sprite: { '#': '#ffffff', 'o': '#ffffff', '=': '#000000' } },

  { id: 'sea', name: 'Under the Sea', bar: '#5fd3ff',
    title: 'Rep Zone', tagline: 'deep sea gains',
    marquee: '~ blub blub ~ lift ~ blub ~ swim ~ squat ~ blub blub ~ ahoy, gains ~',
    badge: '', counter: ['', 'bubbles of effort'],
    log: "Captain's Log",
    sprite: { '#': '#ffe135', 'o': '#ffe135', '=': '#e8c87a' } },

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
    title: 'REPZ', tagline: '~ of the eternal grind ~',
    marquee: '&#9760; CRUSH &#9760; LIFT &#9760; REPEAT &#9760; NO MERCY FOR WEAK BICEPS &#9760; FROM THE ABYSS COMES... ANOTHER SET &#9760;',
    badge: '', counter: ['&#9760;', 'reps of doom'],
    log: 'Chronicles of Pain',
    sprite: { '#': '#e8e0d0', 'o': '#e8e0d0', '=': '#8b0000' } },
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
  document.getElementById('badge').innerHTML = t.badge.replace('{n}', THEMES.length);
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
