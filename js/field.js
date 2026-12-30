// The last scene: the picture of the two in the field. The sky is one layer, the couple and grass another, so fireworks burst behind them.
const Field = (() => {
  const $ = id => document.getElementById(id), sky = $('dusk'), front = $('front'), cv = $('roof'), x = cv.getContext('2d'); let W, H, D, s, y0, aura, blades = [], embers = [], lastSky = -1;
  // sixteen Blender renders of the northern lights: one melts slowly into the next, and the last into the first
  const AUR = 16, HOLD = 2.6, sx = sky.getContext('2d'), frames = []; let loaded = false;
  function load() { if (loaded) return; loaded = true; for (let i = 0; i < AUR; i++) { const m = new Image(); m.src = `assets/aurora/aurora-${i + 1}.jpg`; frames.push(m); } }
  const ok = m => m && m.complete && m.naturalWidth;
  function heaven(t) {
    if (!ok(frames[0]) || t === lastSky || (t && t - lastSky < .045 && t > lastSky)) return; const q = t / HOLD % AUR, i = q | 0, a = ok(frames[i]) ? frames[i] : frames[0], b = frames[(i + 1) % AUR], f = q - i; lastSky = t;
    sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.drawImage(a, 0, 0, 2000, 720); if (f > .01 && ok(b)) { sx.globalAlpha = f; sx.drawImage(b, 0, 0, 2000, 720); }
    const n = frames[(i + 2) % AUR]; if (n.decode && n.ready !== i) { n.ready = i; n.decode().catch(() => {}); }
    sx.globalCompositeOperation = 'lighter'; for (const p of twinkles) { const k = .5 + .5 * Math.sin(t * p.f + p.p), r = p.r * (.7 + .5 * k); sx.globalAlpha = .15 + .85 * k * k; sx.drawImage(spark, p.x - r * 6, p.y - r * 6, r * 12, r * 12); } sx.globalAlpha = 1;
  }
  const spark = document.createElement('canvas'); { spark.width = spark.height = 48; const g = spark.getContext('2d'), r = g.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, '#fff'); r.addColorStop(.13, '#e6f0ffe0'); r.addColorStop(.32, '#b9d2ff38'); r.addColorStop(1, '#b9d2ff00'); g.fillStyle = r; g.fillRect(0, 0, 48, 48); }
  const twinkles = Array.from({ length: 60 }, () => ({ x: Math.random() * 2000, y: Math.pow(Math.random(), 1.2) * 540, r: .7 + Math.random() * Math.random() * 1.5, f: .7 + Math.random() * 2.2, p: Math.random() * 7 }));
  const PW = 2000, TOP = 470, HORIZON = 645, CX = 988; let seed = 21; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function resize() {
    W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 1.75); cv.width = W * D; cv.height = H * D; const k = Math.min(1, Math.max(0, (W / H - .56) / .9)); // tall screens show the whole picture, wide ones move closer
    y0 = 14 + 44 * k; s = Math.max(H / (1272 - 330 * k), (W + 50) / (PW * .985)); seed = 21;
    blades = Array.from({ length: Math.round(Math.min(150, 50 + W / 11)) }, () => { const q = rnd(), near = 1 - Math.min(1, Math.abs(q - .5) * 2.4); return { x: (q * 1.08 - .04) * W, h: H * (.05 + rnd() * rnd() * .17), w: 1.6 + rnd() * 3, lean: (rnd() - .4) * .5, p: rnd() * 6.3, warm: near * rnd(), seed: rnd() > .55 }; }).sort((a, b) => b.h - a.h);
    embers = Array.from({ length: W < 700 ? 34 : 60 }, () => ({ x: (rnd() - .5) * 230, y: 520 + rnd() * 330, life: 3.5 + rnd() * 4.5, p: rnd() * 9, r: .8 + rnd() * rnd() * 2.2, up: 150 + rnd() * 330, w: 14 + rnd() * 46 }));
  }
  function makeAura() { // the fire alone, softened to nothing at its edges, for the flicker
    const c = document.createElement('canvas'); c.width = 340; c.height = 380; const g = c.getContext('2d'); g.drawImage(front, 820, 0, 340, 380, 0, 0, 340, 380); g.globalCompositeOperation = 'destination-in'; g.translate(170, 160); g.scale(.86, 1); const q = g.createRadialGradient(0, 0, 60, 0, 0, 178); q.addColorStop(0, '#000'); q.addColorStop(.7, '#000c'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(-250, -200, 500, 420); aura = c;
  }
  const horizon = () => (HORIZON - y0) * s;
  function draw(push, t, light, px, py) {
    if (!aura && front.complete && front.naturalWidth) makeAura();
    const z = 1.012 + .11 * (1 - push), S = s * z, fy = 600, place = (k) => [W / 2 - CX * S - px * k, (fy - y0) * s - fy * S - py * k * .3], [ax, ay] = place(4), [bx, by] = place(11);
    heaven(t); sky.style.transform = `translate(${ax.toFixed(2)}px,${ay.toFixed(2)}px) scale(${S.toFixed(5)})`; front.style.transform = `translate(${bx.toFixed(2)}px,${(by + TOP * S).toFixed(2)}px) scale(${S.toFixed(5)})`;
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; const at = (a, b) => [bx + a * S, by + b * S], fl = .5 + .22 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + .16 * Math.sin(t * 11.7 + 1) + .12 * Math.sin(t * 1.9);
    // light of the bursts falling on the grass
    if (light[3] > .02) { const g = x.createLinearGradient(0, horizon(), 0, H); const c = light.slice(0, 3).map(v => v * 255 | 0); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(.25, `rgba(${c},${.15 * light[3]})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(0, horizon(), W, H); }
    { const [a, b] = at(CX, 660), r = 430 * S, g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(255,150,50,${.10 + .14 * fl})`); g.addColorStop(.35, `rgba(255,110,40,${.05 + .06 * fl})`); g.addColorStop(1, 'rgba(255,90,30,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    if (aura) for (let i = 0; i < 3; i++) { const q = (t * .55 + i / 3) % 1, w = Math.sin(q * Math.PI), [a, b] = at(820, TOP), k = 1 + q * .05; x.globalAlpha = w * (.14 + .16 * fl); x.drawImage(aura, a - 170 * S * (k - 1) + Math.sin(t * 4 + i * 2) * 1.6 * S, b - q * 17 * S - 300 * S * (k - 1), 340 * S * k, 380 * S * k); } x.globalAlpha = 1;
    for (const e of embers) { const q = ((t + e.p) / e.life) % 1, [a, b] = at(CX + e.x + Math.sin(t * .9 + e.p * 5 + q * 4) * e.w * q, e.y - e.up * q), al = Math.min(1, q * 8) * (1 - q) * (.65 + .35 * Math.sin(t * 13 + e.p * 9)), r = e.r * Math.max(.8, S); x.fillStyle = `rgba(255,${120 + 90 * (1 - q) | 0},${40 + 50 * (1 - q) | 0},${al * .22})`; x.beginPath(); x.arc(a, b, r * 3.4, 0, 7); x.fill(); x.fillStyle = `rgba(255,${190 + 40 * (1 - q) | 0},120,${al})`; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    // grass right in front of us, moving in the wind
    x.globalCompositeOperation = 'source-over'; const base = H + 6; for (const b of blades) { const wind = (Math.sin(t * .9 + b.x * .006 + b.p * .3) * .10 + Math.sin(t * 2.1 + b.p) * .03 + .10 + b.lean) * b.h, X = b.x - px * 22, tx = X + wind, ty = base - b.h, g = x.createLinearGradient(0, base, 0, ty); g.addColorStop(0, '#04030b'); g.addColorStop(.55, '#0d0a1f'); g.addColorStop(1, `rgb(${34 + 132 * b.warm | 0},${50 + 50 * b.warm | 0},${66 - 12 * b.warm | 0})`); x.fillStyle = g; x.beginPath(); x.moveTo(X - b.w, base); x.quadraticCurveTo(X - b.w * .4 + wind * .15, base - b.h * .55, tx, ty); x.quadraticCurveTo(X + b.w * .9 + wind * .2, base - b.h * .5, X + b.w, base); x.fill();
      if (b.seed) for (let i = 0; i < 6; i++) { const k = i / 6 * .26, a = tx - wind * k * 1.5, c = ty + b.h * k; x.beginPath(); x.ellipse(a + (i % 2 ? 1.8 : -1.8), c, 1.2, 3.6, .3 + (i % 2 ? .5 : -.5), 0, 7); x.fill(); } }
  }
  return { load, resize, draw, seat: horizon };
})();
