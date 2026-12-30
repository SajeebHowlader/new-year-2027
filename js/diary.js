// The diary: every face is painted on a canvas, and a turning page is drawn in thin slices along a bending curve.
const Diary = (() => {
  const cv = document.getElementById('book'), x = cv.getContext('2d'), N = CONFIG.diaryPages.length; let W, H, D, pw, ph, front = [], back = [];
  let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, PAGE = [740, 1000], COVER = [780, 1040];
  const HAND = 'Hand,Bangla,cursive';
  function face([w, h], paint) { const c = document.createElement('canvas'), k = Math.min(1.35, Math.max(.7, ph * D / 1000)); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); seed = 9; paint(g, w, h); return c; }
  const silver = (g, a, b, c, d) => { const q = g.createLinearGradient(a, b, c, d);['#7f9dbd', '#ffffff', '#a9c4de', '#f6fbff', '#8dabca', '#e6f1fb', '#7f9dbd'].forEach((s, i) => q.addColorStop(i / 6, s)); return q; };
  // the pages were left out in the snow: frozen paper, a pencil portrait on it, and the snow lying on top (pictures in assets/diary)
  const ART = {}, pic = (g, name, w, h, flip) => { const im = ART[name]; if (!im) return; g.save(); if (flip) { g.translate(w, 0); g.scale(-1, 1); } g.drawImage(im, 0, 0, w, h); g.restore(); };
  function paper(g, w, h, inner, i = 0) { g.fillStyle = '#dbe8f4'; g.fillRect(0, 0, w, h); pic(g, 'ice' + (i % 2 + 1), w, h, inner === 'r'); }
  function portrait(g, name, l, t, w, h, a) { const im = ART[name]; if (!im) return; g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.drawImage(im, l, t, w, h); g.restore(); }
  function snow(g, w, h, inner, i = 0) { pic(g, 'snow' + (i % 2 + 1), w, h, inner === 'r');
    const e = inner === 'l' ? 0 : w, s = inner === 'l' ? 1 : -1, q = g.createLinearGradient(e, 0, e + s * 110, 0); q.addColorStop(0, '#0c1f42b0'); q.addColorStop(.16, '#1d3a694d'); q.addColorStop(.5, '#1d3a6914'); q.addColorStop(1, '#1d3a6900'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  function wrap(g, text, width) { const out = []; for (const para of text.split('\n')) { let line = ''; for (const word of para.split(' ')) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > width) { out.push(line); line = word; } else line = t; } out.push(line); } return out; }
  // a signature in pen: joined letters rising a little, and one quick line drawn under them
  function signed(g, name, l, y, most) { let z = 82; do { z -= 2; g.font = `${z}px Script,Bangla,cursive`; } while (z > 30 && g.measureText(name).width > most); const w = g.measureText(name).width;
    g.save(); g.translate(l, y); g.rotate(-.055); g.fillStyle = g.strokeStyle = '#14275a'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineWidth = .9; g.lineJoin = 'round'; g.fillText(name, 0, 0); g.strokeText(name, 0, 0);
    const P = (t, o) => [w * (1.03 - .93 * t + (t > .72 ? (t - .72) * 1.35 : 0)), z * (.10 + .30 * t + .10 * Math.sin(t * 5.2)) + o]; g.beginPath(); // thick in the middle, thin at both ends
    for (let k = 0; k <= 60; k++) g.lineTo(...P(k / 60, -1.9 * Math.sin(k / 60 * Math.PI))); for (let k = 60; k >= 0; k--) g.lineTo(...P(k / 60, .5 + 1.9 * Math.sin(k / 60 * Math.PI))); g.fill(); g.restore(); }
  const written = (text, i) => face(PAGE, (g, w, h) => {
        const L = 92, R = 62, T = 128, B = 120, sign = i === N - 1 && CONFIG.signature || '', S = sign ? 130 : 0; let size = 54, lines, lh; const most = z => z > 34 ? h * .565 : h - T - B; /* a long text is written smaller first, so the portrait keeps its place under it */ for (; size > 20; size -= 2) { g.font = `${size}px ${HAND}`; lh = size * 1.16; lines = wrap(g, text.trim(), w - L - R); if (lines.length * lh + S <= most(size)) break; }
    // the portrait sits under the words, as large as the page allows; behind a very long text it becomes a faint background
    const end = T + lines.length * lh + S, room = h - end, big = room > 290, H1 = big ? Math.min(room * 1.13, h * .8) : h * .82, W1 = H1 * .74; paper(g, w, h, 'l', i);
    portrait(g, 'p' + i, Math.min(w * .54 - W1 / 2, w - 24 - W1), big ? h * 1.0 - room * .985 + Math.max(0, room * 1.03 - H1) : h * .17, W1, H1, big ? .9 : .4); snow(g, w, h, 'l', i);
    g.textBaseline = 'alphabetic'; const write = () => lines.forEach((l, k) => { g.save(); g.translate(L + Math.sin(k * 2.3) * 2.5, T + lh * (k + .82)); g.rotate(Math.sin(k * 1.7 + i) * .003); g.fillText(l, 0, 0); g.restore(); });
    g.save(); g.fillStyle = '#e9f2fb'; g.shadowColor = '#e9f2fb'; g.shadowBlur = 26 * g.getTransform().a; write(); write(); write(); g.restore(); g.fillStyle = '#0d1b38'; write(); if (sign) signed(g, sign, L + 14, T + lines.length * lh + 96, w - L - R - 60); // frost cleared around the words keeps them readable
    g.font = '32px Cormorant,serif'; g.textAlign = 'center'; g.fillStyle = '#3a5684'; g.fillText(i + 1, L + 4, h - 40);
  });
  const pressed = i => face(PAGE, (g, w, h) => { // a bouquet standing in the snow between the pages
    paper(g, w, h, 'r', i + 1); const im = ART['f' + i]; if (im) { const k = Math.min(w * .86 / im.naturalWidth, h * .72 / im.naturalHeight), W1 = im.naturalWidth * k, H1 = im.naturalHeight * k, l = w * .48 - W1 / 2, foot = h * (H1 < h * .5 ? .80 : .88);
      const q = g.getTransform().a; g.save(); g.shadowColor = '#17305a73'; g.shadowBlur = 26 * q; g.shadowOffsetX = 12 * q; g.shadowOffsetY = 14 * q; g.drawImage(im, l, foot - H1, W1, H1); g.restore(); }
    pic(g, 'mound', w, h); snow(g, w, h, 'r', i + 1);
  });
  function velvet(g, w, h, a = '#2f5180', b = '#152a4e', hi = '#46709f') { const q = g.createRadialGradient(w * .4, h * .3, 0, w * .5, h * .5, h * .8); q.addColorStop(0, hi); q.addColorStop(.45, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.strokeStyle = rnd() > .5 ? '#dcebff12' : '#00000026'; g.lineWidth = 1; const px = rnd() * w, py = rnd() * h; g.beginPath(); g.moveTo(px, py); g.lineTo(px + 2, py + 5); g.stroke(); } }
  function trim(g, w, h) {
    g.save(); g.shadowColor = '#0009'; g.shadowBlur = 5; g.shadowOffsetY = 3; g.strokeStyle = silver(g, 0, 0, w, h); g.lineWidth = 7; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2; g.strokeRect(48, 48, w - 96, h - 96); g.lineCap = 'round';
    for (const [sx, sy, ox, oy] of [[1, 1, 0, 0], [-1, 1, w, 0], [1, -1, 0, h], [-1, -1, w, h]]) { g.save(); g.translate(ox, oy); g.scale(sx, sy); g.lineWidth = 4; g.beginPath(); // scrollwork
      g.moveTo(60, 196); g.bezierCurveTo(60, 120, 110, 128, 104, 160); g.bezierCurveTo(100, 180, 78, 172, 86, 156); g.moveTo(196, 60); g.bezierCurveTo(120, 60, 128, 110, 160, 104); g.bezierCurveTo(180, 100, 172, 78, 156, 86); g.moveTo(62, 62); g.bezierCurveTo(120, 76, 150, 120, 146, 150); g.moveTo(62, 62); g.bezierCurveTo(76, 120, 120, 150, 150, 146); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(154, 154, 7, 0, 7); g.arc(86, 86, 5, 0, 7); g.fill(); g.restore(); }
    g.restore(); }
  const cover = (img, flip) => face(COVER, (g, w, h) => {
    velvet(g, w, h); pic(g, 'coverIce', w, h); const cx = w / 2, cy = 398, rx = 196, ry = 248;
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = '#111C3D'; g.fillRect(0, 0, w, h);
    if (img) { const f = CONFIG.coverFocus, k = Math.max(rx * 2 / img.naturalWidth, ry * 2 / img.naturalHeight) * f.zoom, iw = img.naturalWidth * k, ih = img.naturalHeight * k, cl = (v, lo, hi) => Math.min(hi, Math.max(lo, v)); g.drawImage(img, cl(cx - iw * f.x, cx + rx - iw, cx - rx), cl(cy - ih * f.y, cy + ry - ih, cy - ry), iw, ih); }
    g.globalCompositeOperation = 'color'; g.fillStyle = '#a9bdd3'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; let q = g.createRadialGradient(cx, cy, rx * .6, cx, cy, ry); q.addColorStop(0, '#0000'); q.addColorStop(1, '#1d3a698a'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.restore();
    g.save(); g.shadowColor = '#000c'; g.shadowBlur = 14; g.shadowOffsetY = 6; const ring = (d, lw) => { g.strokeStyle = silver(g, cx - rx, cy - ry, cx + rx, cy + ry); g.lineWidth = lw; g.beginPath(); g.ellipse(cx, cy, rx + d, ry + d, 0, 0, 7); g.stroke(); }; ring(5, 12); ring(31, 4); g.shadowBlur = 4; g.shadowOffsetY = 2;
    for (let i = 0; i < 64; i++) { const a = i / 64 * 6.2832; g.fillStyle = i % 2 ? '#ffffff' : '#a9c4de'; g.beginPath(); g.arc(cx + Math.cos(a) * (rx + 20), cy + Math.sin(a) * (ry + 20), i % 2 ? 4.6 : 3.4, 0, 7); g.fill(); }
    g.lineCap = 'round'; for (const s of [-1, 1]) for (const v of [-1, 1]) { g.strokeStyle = silver(g, cx - 90, 0, cx + 90, 0); g.lineWidth = 4; const y = cy + v * (ry + 33); g.beginPath(); g.moveTo(cx, y + v * 22); g.bezierCurveTo(cx + s * 26, y - v * 6, cx + s * 64, y + v * 4, cx + s * 78, y - v * 16); g.bezierCurveTo(cx + s * 88, y - v * 34, cx + s * 62, y - v * 34, cx + s * 66, y - v * 18); g.stroke(); }
    g.fillStyle = silver(g, cx - 200, 760, cx + 200, 900); g.textAlign = 'center'; g.font = '132px Script,Bangla,cursive'; g.fillText(CONFIG.coverTitle, cx, 832); g.font = '50px Cormorant,serif'; g.fillText('2027', cx, 946); g.restore(); trim(g, w, h); pic(g, 'coverSnow', w, h);
    if (flip) { g.translate(w, 0); g.scale(-1, 1); } q = g.createLinearGradient(0, 0, 40, 0); q.addColorStop(0, '#0008'); q.addColorStop(.5, '#dcebff33'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, 40, h);
  });
  const lining = () => face(COVER, (g, w, h) => { // inside of the cover: a frozen page with the portrait drawn on it
    velvet(g, w, h); const m = 17, W1 = w - m * 2, H1 = h - m * 2; g.save(); g.beginPath(); g.rect(m, m, W1, H1); g.clip(); g.translate(m, m); paper(g, W1, H1, 'r'); portrait(g, 'left', 0, H1 * .035, W1, H1 * .985, .96); snow(g, W1, H1, 'r'); g.restore(); });
  function strip(g, l, t, w, h) { // the ribbon lying on the page, from its top edge to its bottom edge
    const rw = w * .034, L = [], n = 40; for (let k = 0; k <= n; k++) { const v = k / n; L.push([l + w * (.022 + .040 * v * v * (3 - 2 * v) - .012 * Math.sin(v * Math.PI * 2)), t + v * h]); }
    const q = g.createLinearGradient(0, t, 0, t + h); [[0, '#6f1719'], [.05, '#b23437'], [.3, '#9E2A2B'], [.55, '#bf3a3d'], [.8, '#962527'], [1, '#9E2A2B']].forEach(c => q.addColorStop(...c));
    g.save(); g.shadowColor = 'rgba(12,26,56,.5)'; g.shadowBlur = w * .014; g.shadowOffsetX = w * .008; g.fillStyle = q; g.beginPath(); L.forEach(p => g.lineTo(p[0], p[1])); [...L].reverse().forEach(p => g.lineTo(p[0] + rw, p[1])); g.closePath(); g.fill(); g.shadowColor = 'transparent';
    for (const [o, c] of [[.16, '#ffb9a83d'], [.84, '#3d08083d']]) { g.strokeStyle = c; g.lineWidth = Math.max(1, w * .0025); g.beginPath(); L.forEach(p => g.lineTo(p[0] + rw * o, p[1])); g.stroke(); } g.restore(); }
  let ready = false, img = null, endFace, endCover;
  const inside = () => face(COVER, (g, w, h) => { g.fillStyle = '#1b3258'; g.fillRect(0, 0, w, h); const m = .027, W1 = w / (1 + m), H1 = h / (1 + m * 2 * .74); g.drawImage(front[N], 0, (h - H1) / 2, W1, H1); });
  function build() { front = [cover(img), ...CONFIG.diaryPages.map(written)]; back = [lining(), ...CONFIG.diaryPages.map((_, i) => pressed(i))]; { const f = front[N], g = f.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); strip(g, 0, 0, f.width, f.height); g.beginPath(); g.rect(0, 0, f.width, f.height * .11); g.clip(); pic(g, 'snow' + ((N - 1) % 2 + 1), f.width, f.height); } /* the ribbon comes out from under the snow */ endFace = inside(); endCover = cover(img, true); ready = true; }
  function load() {
    const get = (name, src) => new Promise(ok => { const i = new Image(); i.onload = () => { ART[name] = i; ok(); }; i.onerror = ok; i.src = src; }), A = './assets/diary/', P = CONFIG.diaryPortraits;
    const words = document.fonts ? ['40px Hand', '40px Script', '40px Cormorant'].map(f => document.fonts.load(f)).concat(document.fonts.load('40px Bangla', 'অ')).map(p => p.catch(() => {})) : [];
    const art = [get('cover', CONFIG.coverPortrait), get('left', CONFIG.insidePortrait), get('mound', A + 'mound.webp'), ...CONFIG.diaryPages.slice(1).map((_, i) => get('f' + i, A + `flowers-${i % 8 + 1}.webp`)), get('coverIce', A + 'cover-ice.webp'), get('coverSnow', A + 'cover-snow.webp'), ...CONFIG.diaryPages.map((_, i) => get('p' + i, P[i % P.length])), ...[1, 2].flatMap(k => [get('ice' + k, A + `ice-${k}.webp`), get('snow' + k, A + `snow-${k}.webp`)])];
    Promise.all([...words, ...art]).then(() => { img = ART.cover || null; build(); });
  }
  let timer; function resize() { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2); cv.width = W * D; cv.height = H * D; const wide = W > H * .95; ph = Math.min(H * (wide ? (H < 480 ? .76 : .78) : .70), (wide ? W * .43 : W * .86) / .74); pw = ph * .74; if (ready) { clearTimeout(timer); timer = setTimeout(build, 250); } }

  let look = 0, since = 0, then = 0; function glance(b) { const now = performance.now(), dt = Math.min(.05, (now - then) / 1000); then = now; if (b < .35 || b > 1.02) since = 0; else if (!since && b < .98) since = now; const to = since && now - since < 5200 ? 1 : 0; look += (to - look) * (1 - Math.exp(-dt * (b > 1.02 ? 9 : 2.6))); if (!to && look < .002) look = 0; const v = look; return v * v * (3 - 2 * v); }
  function draw(b, time, c = 0) { // c: 0 open, 1 the right half has been folded over to the left and the cover is on top
    x.setTransform(D, 0, 0, D, 0, 0); x.clearRect(0, 0, W, H); if (!ready) return;
    const wide = W > H * .95, open = Math.min(1, b), o = open * open * (3 - 2 * open), m = pw * .027, cs = c * c * (3 - 2 * c), S = W / 2 - pw / 2 * (wide ? 1 - o - cs : 1 - 2 * cs) + (wide || c ? 0 : glance(b) * pw * 1.02), bob = Math.sin(time * .8) * 3, y0 = H * .468 - ph / 2 + bob, i = Math.min(N, Math.floor(b + 1e-4)), p = Math.max(0, b - i), cw = pw + m, ch = ph + m * 2, cy = y0 - m;
    // shadow on the snow light
    const L = b > .5 && wide ? S - cw * Math.min(1, (b - .5) * 2) : S, E = S + cw * (1 - cs); let q = x.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, '#020410b8'); q.addColorStop(.6, '#02041066'); q.addColorStop(1, '#02041000'); x.save(); x.translate((L + E) / 2, y0 + ph * .56); x.scale((E - L) * .66, ph * .68); x.fillStyle = q; x.fillRect(-1, -1, 2, 2); x.restore();
    const board = l => { x.fillStyle = '#1b3258'; x.beginPath(); x.roundRect ? x.roundRect(l, cy, cw, ch, 4) : x.rect(l, cy, cw, ch); x.fill(); x.strokeStyle = '#a9c4de'; x.lineWidth = 1; x.stroke(); };
    // the ribbon marks the last page and stays there; on every other page only its end shows below the book
    const sway = Math.sin(time * 1.1) * 4, tail = (a, k = 1) => { const rw = Math.max(9, pw * .034), t = mid0 + ph / 2 * k - 1, e = t + ph * .085; x.fillStyle = '#9E2A2B'; x.beginPath(); x.moveTo(a, t); x.lineTo(a + sway, e); x.lineTo(a + rw / 2 + sway, e - rw * .6); x.lineTo(a + rw + sway, e); x.lineTo(a + rw, t); x.fill(); }, mid0 = y0 + ph / 2, END = pw * .062;
    const block = (l, s, n) => { for (let k = n; k > 0; k--) { x.fillStyle = k % 2 ? '#9db8d6' : '#eaf3fb'; x.fillRect(l + s * k * 1.1, y0 + k * .5, pw, ph); } };
    if (!c) board(S);
    if (i >= 1) { board(S - cw); if (i === 1) x.drawImage(back[0], S - cw, cy, cw, ch); else { block(S - pw, -1, Math.min(6, i)); x.drawImage(back[i - 1], S - pw, y0, pw, ph); } }
    const r = p > 0 ? i + 1 : i; if (c > 0) { const cc = Math.cos(Math.PI * c), k = 2300 / (2300 - Math.sin(Math.PI * c) * END); tail(S + END * cc - (cc < 0 ? pw * .034 * -cc : 0), k); leaf(endFace, endCover, c, true, true); return; }
    if (i > 0 || p > 0) { tail(S + END); block(S, 1, Math.max(1, Math.min(7, N - r + 1))); if (r <= N) x.drawImage(front[r], S, y0, pw, ph); } else { tail(S + END); x.drawImage(front[0], S, cy, cw, ch); return; }
    if (p > 0) leaf(front[i], back[i], p, i === 0, false);
    function leaf(A, B, p, hard, last) {
    // the turning leaf
    const lw = hard ? cw : pw, lh = hard ? ch : ph, ly = hard ? cy : y0, n = hard ? 40 : 96, F = 2300, mid = ly + lh / 2, cx = W / 2, pts = [[0, 0, 0]]; let X = 0, Z = 0;
    for (let k = 0; k < n; k++) { const u = (k + .5) / n, lag = .42 * (1 - u); let e = hard ? p : Math.min(1, Math.max(0, (p * 1.42 - lag))); e = hard ? e : e * e * (3 - 2 * e); const th = Math.PI * e; X += Math.cos(th) * lw / n; Z += Math.sin(th) * lw / n; pts.push([X, Z, th]); }
    const sx = k => { const s = F / (F - pts[k][1]); return [cx + (S + pts[k][0] - cx) * s, s]; };
    const lift = Math.sin(Math.PI * p), tip = sx(n)[0]; // soft shadow the leaf throws on the page under it
    q = x.createLinearGradient(S, 0, tip + (tip > S ? 46 : -46), 0); q.addColorStop(0, `rgba(8,20,46,${.42 * lift})`); q.addColorStop(.75, `rgba(8,20,46,${.22 * lift})`); q.addColorStop(1, 'rgba(8,20,46,0)'); x.fillStyle = q; const far = tip > S ? Math.min(S + pw, tip + 46) : Math.max(S - pw, tip - 46); if (!last || tip < S) x.fillRect(Math.min(S, far), y0, Math.abs(far - S), ph);
    for (let k = 0; k < n; k++) { const [a0, sa] = sx(k), [c0, sb] = sx(k + 1), a = Math.round(a0 * D) / D, c = Math.round(c0 * D) / D, s = (sa + sb) / 2, h = lh * s, y = mid - lh / 2 * s, th = pts[k + 1][2], face = c >= a, T = face ? A : B, tw = T.width / n, l = Math.min(a, c), w = Math.abs(c - a); if (!w) continue;
      x.drawImage(T, face ? k * tw : T.width - (k + 1) * tw, 0, tw, T.height, l, y, w, h);
      const sn = Math.sin(th), dark = face ? .50 * sn * sn : .34 * sn, shine = !hard && face ? .22 * Math.max(0, Math.sin(th * 2.2)) * lift : 0; if (dark > .01) { x.fillStyle = `rgba(10,26,58,${dark.toFixed(3)})`; x.fillRect(l, y, w, h); } if (shine > .01) { x.fillStyle = `rgba(246,251,255,${shine.toFixed(3)})`; x.fillRect(l, y, w, h); } }
    }
  }
  return { load, resize, draw, N, el: cv };
})();
