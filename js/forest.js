// The snowy path: rendered pines on both sides and the photos hanging between them, all placed by one distance number.
const Forest = (() => {
  const box = document.getElementById('forest'), STEP = 1500, EYE = 1200; let W, H, trees = [], cards = [], shown = true;
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // old spruces with hanging, frosted boughs and small young ones between them: Blender renders in assets/forest. w: picture width, foot: where the trunk meets the snow, k: size on the page
  const OLD = { w: 1100, h: 1925, foot: 1850, k: .57 }, YOUNG = { w: 760, h: 900, foot: 858, k: .36 }, SPAN = 5.4, small = Math.min(screen.width, screen.height) < 600;
  function plant(n, kind, names, at) { for (let i = 0; i < n; i++) { const el = document.createElement('div'); el.className = 'tree'; el.style.width = kind.w + 'px'; el.style.height = kind.h + 'px';
    // the same tree in four sizes, smallest first: far away the small ones are shown, so fine needles never flicker while we walk
    const lod = [3, 2, 1, 0].map(l => { const m = new Image(); m.alt = ''; m.draggable = false; m.src = `assets/forest/${names[i % names.length]}${l ? '-far' + l : ''}.webp`; el.append(m); return m; }).reverse(); box.append(el); trees.push({ el, lod, kind, z: (i + at) / n * SPAN, side: i % 2 ? 1 : -1, off: rnd(), s: (.85 + rnd() * .4) * kind.k }); } }
  plant(small ? 10 : 16, OLD, ['spruce-1', 'spruce-2', 'spruce-3'], 0); plant(small ? 5 : 9, YOUNG, ['sapling-1', 'sapling-2'], .4);
  CONFIG.photos.forEach((p, i) => {
    const f = document.createElement('figure'); f.innerHTML = '<div class="pic"><img alt=""></div><figcaption></figcaption>'; const img = f.querySelector('img'), cap = f.querySelector('figcaption');
    img.alt = p.title || p.caption || `Photo ${i + 1}`; img.decoding = 'async'; img.draggable = false; if (CONFIG.showTitles && p.title) { const h = document.createElement('strong'); h.textContent = p.title; cap.append(h); } cap.append(p.caption || ''); if (p.date) { const d = document.createElement('span'); d.textContent = p.date; cap.append(d); }
    const card = { el: f, pic: f.firstChild, cap, img, a: .75, side: i % 2 ? 1 : -1 }; img.onload = () => { card.a = img.naturalWidth / img.naturalHeight; fit(card); }; 
    img.onerror = () => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#111c3d'; x.fillRect(0, 0, 600, 800); x.fillStyle = '#f5c76b'; x.font = '90px Script,cursive'; x.textAlign = 'center'; x.fillText(`Photo ${i + 1}`, 300, 430); img.onerror = null; img.src = c.toDataURL(); };
    img.src = p.src; box.append(f); cards.push(card);
  });
  function fit(c) { const mh = H * (W > H ? .61 : .57), mw = Math.min(W * .80, 860); c.h = Math.min(mh, mw / c.a); c.w = c.h * c.a; c.pic.style.width = c.w + 20 + 'px'; c.pic.style.height = c.h + 20 + 'px'; }
  function resize() { W = innerWidth; H = innerHeight; cards.forEach(fit); }
  // sky, moon and snowfield behind the trees. The snow close to us grows out of the horizon in two overlapping layers, so the path keeps coming towards the viewer.
  const land = document.getElementById('land'), [night, moon, field, near1, near2] = land.children, GW = 2400, GH = 920, HZ = .40, CUT = .44;
  function scene(pos, px, py) {
    const m = 1.06, hz = H * .52, k = Math.max(W * 1.08 / GW, H * .55 / (GH * (1 - HZ))), narrow = W < H, r = Math.min(W, H) * (narrow ? .115 : .085), ms = r / 226.4, sk = Math.max(W * m / 2400, H * m / 1350);
    night.style.transform = `translate(${(W / 2 - 1200 * sk - px * 5).toFixed(1)}px,${(H / 2 - 675 * sk - py * 3).toFixed(1)}px) scale(${sk.toFixed(4)})`;
    moon.style.transform = `translate(${(W * (narrow ? .74 : .80) - 500 * ms - px * 7).toFixed(1)}px,${(H * (narrow ? .15 : .19) - 500 * ms - py * 4).toFixed(1)}px) scale(${ms.toFixed(4)})`;
    const lay = (el, z, top) => el.style.transform = `translate(${(W / 2 - GW / 2 * k * z - px * 10).toFixed(1)}px,${(hz - py * 5 + (top - HZ) * GH * k * z).toFixed(1)}px) scale(${(k * z).toFixed(4)})`;
    lay(field, 1 + (pos + 2) * .012, 0);
    [near1, near2].forEach((el, i) => { const f = ((pos + .5 + i / 2) % 1 + 1) % 1; lay(el, Math.pow(1.8, f), CUT); el.style.opacity = Math.min(1, 1.5 * Math.sin(f * Math.PI)).toFixed(3); });
  }
  const dpr = () => Math.min(devicePixelRatio || 1, 2);
  function detail(t, size) { const v = Math.max(0, Math.min(3, -Math.log2(size) - .15)), low = Math.ceil(v), f = low - v; t.lod.forEach((m, l) => { const o = l === low ? 1 : l === low - 1 ? f : 0; if (m.o !== o) { m.o = o; m.style.opacity = o.toFixed(3); m.style.visibility = o ? 'inherit' : 'hidden'; } }); }
  // what stands in front of what. Fine steps, so a branch never jumps from behind a photo to its front while walking, and a photo we look at is never covered.
  const order = d => 10000 - Math.round(d * 1000);
  const mist = d => Math.max(0, Math.min(1, (4.6 - d) / 1.6)) * Math.max(0, Math.min(1, (d + .72) / .3));
  // pos: -1 at the entrance, 0..13 in front of a photo; only photos when `pics`
  function draw(pos, px, py, pics, seen) { // the trees stand equally near on every page, from the entrance to the last photo
    scene(pos, px, 0); const D = dpr();
    for (const t of trees) { let d = ((t.z - pos) % SPAN + SPAN) % SPAN - .72; const o = mist(d), young = t.kind === YOUNG, hw = Math.max(W * .28, 190), x = t.side * (hw + (young ? 60 : 250) + t.off * (young ? W * .30 + 120 : W * .55 + 240)) - px * 26 / (1 + d), s = t.s * H / 640;
      t.el.style.opacity = o.toFixed(3); t.el.style.zIndex = order(d); t.el.style.transform = `perspective(${EYE}px) translate3d(${(x - t.kind.w / 2 * s).toFixed(1)}px,${(H * .40 - t.kind.foot * s ).toFixed(1)}px,${(-d * STEP).toFixed(1)}px) scale(${s.toFixed(4)})`; if (o) detail(t, s * D / (1 + d * STEP / EYE)); }
    cards.forEach((c, i) => { const d = i - pos, on = pics && d > -.62 && d < 2.6; if (on !== c.on) { c.on = on; c.el.style.visibility = on ? 'visible' : 'hidden'; } if (!on) return;
      const near = Math.max(0, 1 - Math.abs(d) * 2.6), o = d < 0 ? Math.max(0, 1 + d / .5) : Math.min(1, (2.5 - d) / 1.7), side = d < 0 ? -c.side * d * W * .55 : c.side * Math.min(d, 1.6) * W * (W > H ? .34 : .30), up = -H * (W > H ? .088 : .078) - Math.max(0, d) * 26;
      c.el.style.opacity = (o * seen).toFixed(3); c.cap.style.opacity = near.toFixed(3); c.el.style.zIndex = order(d - .45);
      c.el.style.transform = `perspective(${EYE}px) translate3d(${(side - px * 10).toFixed(1)}px,${(up - py * 6).toFixed(1)}px,${(d * -STEP * (d < 0 ? .5 : .85)).toFixed(1)}px) rotateY(${(-c.side * d * 15 + px * 3.5).toFixed(2)}deg) rotateX(${(-py * 2.5).toFixed(2)}deg) rotateZ(${(c.side * d * 2.2).toFixed(2)}deg) translate(-50%,-50%)`; });
  }
  function show(v) { if (v !== shown) { shown = v; land.style.visibility = v ? 'visible' : 'hidden'; box.style.visibility = v ? '' : 'hidden'; if (!v) cards.forEach(c => { c.on = false; c.el.style.visibility = 'hidden'; }); trees.forEach(t => t.el.style.visibility = v ? 'visible' : 'hidden'); } }
  return { resize, draw, show };
})();
