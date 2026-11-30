/* metal-logo.js
   Drawing code for the Death Metal theme only (black metal style: black, white and gray).
   - drawMetalLogo(): the unreadable thorny logo
   - drawMetalBackdrop(): a grainy photocopied pine forest behind everything
   Both use a "canvas": a blank rectangle that code can draw lines and shapes on.
*/

// A "seeded" random number maker: same seed = same "random" numbers every time,
// so the logo looks identical on every visit instead of changing.
function seededRandom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Make a canvas sharp on iPhone screens (they have 2-3 real pixels per point)
function setupCanvas(canvas) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h, dpr };
}

// ===================================================================
//  THE LOGO
// ===================================================================
function drawMetalLogo(canvas, text) {
  const { ctx, w, h, dpr } = setupCanvas(canvas);
  if (!w || !h) return;
  const rand = seededRandom(666);
  const INK = '#e9e9e9';

  // 1. The word in blackletter, squeezed and stretched tall...
  ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `${Math.round(h * 0.5)}px "UnifrakturMaguntia", "Times New Roman", serif`;
  ctx.save(); ctx.translate(w / 2, h / 2); ctx.scale(1.15, 1.35);
  ctx.fillText(text, 0, 0);
  // 2. ...with a flipped copy laid on top, for symmetry
  ctx.scale(-1, 1); ctx.fillText(text, 0, 0);
  ctx.restore();

  // 3. Find the top and bottom edges of the letters (where thorns will grow)
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h &&
    px[(Math.round(y * dpr) * canvas.width + Math.round(x * dpr)) * 4 + 3] > 128;
  const tops = [], bottoms = [];
  for (let x = 2; x < w / 2; x += 2) {          // left half only; the right half is mirrored
    for (let y = 2; y < h - 2; y += 2) {
      if (solid(x, y) && !solid(x, y - 3)) tops.push([x, y]);
      if (solid(x, y) && !solid(x, y + 3)) bottoms.push([x, y]);
    }
  }

  // 4. Thorny branches: jagged, thinning lines that sometimes split.
  //    Every line is drawn twice: once as-is, once mirrored to the other side.
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  function line(x1, y1, x2, y2, width) {
    ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - x1, y1); ctx.lineTo(w - x2, y2); ctx.stroke();
  }
  function branch(x, y, angle, length, width, depth) {
    const steps = 3;
    for (let i = 0; i < steps; i++) {
      angle += (rand() - 0.5) * 0.5;               // a little crooked at each step
      const seg = length / steps;
      const nx = x + Math.cos(angle) * seg, ny = y + Math.sin(angle) * seg;
      line(x, y, nx, ny, Math.max(0.5, width * (1 - i / steps)));
      // sometimes split off a smaller thorn
      if (depth < 2 && rand() < 0.35) {
        const side = rand() < 0.5 ? -1 : 1;
        branch(nx, ny, angle + side * (0.6 + rand() * 0.6), length * 0.45, width * 0.6, depth + 1);
      }
      x = nx; y = ny;
    }
  }
  const UP = -Math.PI / 2, DOWN = Math.PI / 2;
  for (let i = 0; i < 26 && tops.length; i++) {
    const [x, y] = tops[Math.floor(rand() * tops.length)];
    branch(x, y, UP + (rand() - 0.5) * 1.1, h * (0.12 + rand() * 0.3), 1.4, 0);
  }
  for (let i = 0; i < 22 && bottoms.length; i++) {
    const [x, y] = bottoms[Math.floor(rand() * bottoms.length)];
    branch(x, y, DOWN + (rand() - 0.5) * 0.9, h * (0.1 + rand() * 0.32), 1.4, 0);
  }
  // long sideways spikes off the outer edges
  const left = tops.length ? Math.min(...tops.map(p => p[0])) : w * 0.2;
  for (let i = 0; i < 5; i++) {
    const y = h * (0.3 + rand() * 0.4);
    branch(left + 4, y, Math.PI + (rand() - 0.5) * 0.5, w * (0.05 + rand() * 0.1), 1.2, 1);
  }

  // 5. Photocopy wear: knock out tiny specks of the ink
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w * h / 40; i++) {
    ctx.fillRect(rand() * w, rand() * h, rand() * 1.4, rand() * 1.4);
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ===================================================================
//  THE BACKDROP: grainy pine forest under a gray sky
// ===================================================================
function drawMetalBackdrop(canvas) {
  const { ctx, w, h } = setupCanvas(canvas);
  if (!w || !h) return;
  const rand = seededRandom(1349);

  // faded sky: dark gray at the top fading to black
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#262626'); sky.addColorStop(0.6, '#0b0b0b'); sky.addColorStop(1, '#000');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

  // a pale, blurry moon
  const mx = w * 0.18, my = h * 0.12, mr = Math.min(w, h) * 0.07;
  const moon = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.2);
  moon.addColorStop(0, 'rgba(230,230,230,.55)'); moon.addColorStop(0.45, 'rgba(230,230,230,.35)'); moon.addColorStop(1, 'rgba(230,230,230,0)');
  ctx.fillStyle = moon; ctx.beginPath(); ctx.arc(mx, my, mr * 2.2, 0, Math.PI * 2); ctx.fill();

  // two rows of jagged pine trees (back row lighter = farther away)
  function forest(baseY, tall, shade) {
    ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(0, h);
    let x = -10;
    while (x < w + 20) {
      const tw = 10 + rand() * 18, th = tall * (0.5 + rand() * 0.6);
      ctx.lineTo(x, baseY);
      for (let k = 1; k <= 4; k++) {               // little jagged branches up the trunk
        ctx.lineTo(x + tw * (k / 10), baseY - th * (k / 5));
        ctx.lineTo(x + tw * (k / 10) + tw * 0.08, baseY - th * (k / 5) + 4);
      }
      ctx.lineTo(x + tw / 2, baseY - th);
      ctx.lineTo(x + tw, baseY);
      x += tw * (0.6 + rand() * 0.5);
    }
    ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
  }
  forest(h * 0.80, h * 0.20, '#161616');
  forest(h * 0.90, h * 0.24, '#050505');

  // grain: thousands of faint specks, plus a few vertical scratches
  for (let i = 0; i < w * h / 25; i++) {
    const g = Math.floor(rand() * 255);
    ctx.fillStyle = `rgba(${g},${g},${g},${rand() * 0.18})`;
    ctx.fillRect(rand() * w, rand() * h, 1, 1);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const x = rand() * w;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (rand() - 0.5) * 20, h); ctx.stroke();
  }
}

// Draw both once the blackletter font has arrived (otherwise a plain font gets drawn).
function drawMetalArt(title) {
  const go = () => {
    drawMetalBackdrop(document.getElementById('backdrop'));
    drawMetalLogo(document.getElementById('logo'), title);
  };
  go();   // draw right away...
  if (document.fonts && document.fonts.load) {
    document.fonts.load('40px "UnifrakturMaguntia"').then(go).catch(() => {});   // ...and again when the font is ready
  }
}
