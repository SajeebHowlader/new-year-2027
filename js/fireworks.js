// Fireworks: a fixed pool of shells. Every spark follows drag + gravity, and its trail is drawn as a real curved streak.
const Fireworks = (() => {
  const cv = document.getElementById('sparks'), x = cv.getContext('2d'), POOL = 22, SPARKS = 110, shells = Array.from({ length: POOL }, () => ({ live: false, v: new Float32Array(SPARKS * 3) }));
  const COL = [[255, 205, 96], [255, 112, 146], [128, 190, 255], [255, 255, 255]], light = [1, .85, .5, 0], DRAG = 1.9; let W, H, D, now = 0, small;
  const glow = COL.map(c => { const g = document.createElement('canvas'); g.width = g.height = 128; const q = g.getContext('2d'), r = q.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, `rgba(${c},.95)`); r.addColorStop(.18, `rgba(${c},.42)`); r.addColorStop(.5, `rgba(${c},.10)`); r.addColorStop(1, `rgba(${c},0)`); q.fillStyle = r; q.fillRect(0, 0, 128, 128); return g; });
  function resize() { W = innerWidth; H = innerHeight; small = W < 700; D = Math.min(devicePixelRatio || 1, 1.75); cv.width = W * D; cv.height = H * D; }
  function launch(tx, ty, from, want) {
    const s = shells.find(q => !q.live) || shells.reduce((a, b) => a.t0 < b.t0 ? a : b), R = Math.min(H, W * 1.5) * (.17 + Math.random() * .13), kind = Math.random();
    Object.assign(s, { live: true, burst: false, t0: now, tx, ty, sx: from ?? tx + (Math.random() - .5) * W * .12, sy: Field.seat() + 20, rise: .75 + Math.random() * .3, c: Math.random() * 4 | 0, n: small ? 72 : SPARKS });
    s.c2 = Math.random() < .5 ? (s.c + 1 + Math.random() * 3 | 0) % 4 : s.c; s.kind = want || (kind < .12 ? 'heart' : kind < .32 ? 'willow' : kind < .5 ? 'ring' : 'round'); if (s.kind === 'willow') s.c = s.c2 = 0; if (s.kind === 'heart') s.c = s.c2 = 1; s.life = s.kind === 'willow' ? 3.4 : 2.3;
    for (let i = 0; i < s.n; i++) { let a, b; if (s.kind === 'heart') { const t = i / s.n * 6.2832; a = 16 * Math.sin(t) ** 3 / 15; b = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 15; } else if (s.kind === 'ring' && i < s.n * .6) { const t = i / (s.n * .6) * 6.2832; a = Math.cos(t); b = Math.sin(t) * .5; const k = .4; [a, b] = [a * Math.cos(k) - b * Math.sin(k), a * Math.sin(k) + b * Math.cos(k)]; } else { const u = 1 - 2 * (i + .5) / s.n, t = i * 2.39996, r = Math.sqrt(1 - u * u), j = (s.kind === 'ring' ? .55 : .82) + Math.random() * .26; a = Math.cos(t) * r * j; b = u * j; } s.v[i * 3] = a * R * DRAG; s.v[i * 3 + 1] = b * R * DRAG; s.v[i * 3 + 2] = Math.random(); }
  }
  const G = () => H * .055;
  function draw(time) {
    now = time; x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; const sum = [0, 0, 0, 0], g = G();
    for (const s of shells) { if (!s.live) continue; let t = time - s.t0;
      if (t < s.rise) { const at = q => { const e = 1 - (1 - q) ** 2; return [s.sx + (s.tx - s.sx) * q, s.sy + (s.ty - s.sy) * e]; }; for (let k = 0; k < 7; k++) { const q0 = t / s.rise - k * .035, q1 = q0 - .04; if (q1 < 0) break; x.strokeStyle = `rgba(255,226,160,${.8 * (1 - k / 7) * (1 - t / s.rise * .4)})`; x.lineWidth = 2.4 - k * .25; x.beginPath(); x.moveTo(...at(q0)); x.lineTo(...at(q1)); x.stroke(); } continue; }
      if (!s.burst) { s.burst = true; Sound.boom(); } t -= s.rise; if (t > s.life) { s.live = false; continue; }
      const fade = Math.pow(1 - t / s.life, 1.25), c1 = COL[s.c], c2 = COL[s.c2], trail = s.kind === 'willow' ? .42 : .17, pos = (i, q) => { const e = (1 - Math.exp(-DRAG * q)) / DRAG; return [s.tx + s.v[i * 3] * e, s.ty + s.v[i * 3 + 1] * e + g * q * q * (s.kind === 'willow' ? 1.35 : 1)]; };
      const flash = Math.max(0, 1 - t / .45) * .8; if (flash) { const r = 60 + 190 * (1 - flash); x.globalAlpha = flash; x.drawImage(glow[s.c], s.tx - r, s.ty - r, r * 2, r * 2); } x.globalAlpha = Math.min(1, fade * .55); { const r = Math.min(H, W * 1.5) * .36; x.drawImage(glow[s.c], s.tx - r, s.ty - r + g * t * t * .5, r * 2, r * 2); } x.globalAlpha = 1;
      // the sparks still sit on one spot at first, so they start dim
      for (let half = 0; half < 2; half++) { const c = half ? c2 : c1; const parts = 4; // four pieces per streak, dim at the tail
        for (let k = 0; k < parts; k++) { const a = Math.max(0, t - trail * k / parts), b = Math.max(0, t - trail * (k + 1) / parts); if (a === b) break; x.beginPath(); for (let i = half; i < s.n; i += 2) { if (t > s.life * .55 && s.v[i * 3 + 2] < .5 && Math.sin(time * 34 + i * 7) > .1) continue; const p = pos(i, a), q = pos(i, b); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); } const al = fade * (1 - k / parts) * Math.min(1, .05 + t * t * 14); if (k === 0) { x.strokeStyle = `rgba(${c},${.30 * al})`; x.lineWidth = 8; x.stroke(); } x.strokeStyle = k === 0 ? `rgba(${c.map(v => v + (255 - v) * .22 | 0)},${al})` : `rgba(${c},${al * .85})`; x.lineWidth = 2.7 - k * .45; x.stroke(); } }
      const l = Math.max(0, 1 - t / 1.4); c1.forEach((v, i) => sum[i] += v / 255 * l); sum[3] += l; }
    x.globalCompositeOperation = 'source-over'; if (sum[3] > .01) for (let i = 0; i < 3; i++) light[i] += (sum[i] / sum[3] - light[i]) * .2; light[3] += (Math.min(1.3, sum[3] * .5) - light[3]) * .2;
  }
  return { resize, draw, launch, light, clear() { shells.forEach(s => s.live = false); } };
})();
