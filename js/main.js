// Ties the sections together: entry, photos, diary, finale. A light mist passes at every change of section.
(() => {
  const $ = id => document.getElementById(id), calm = Air.calm, N = CONFIG.photos.length;
  const S = { where: 'entry', fog: 1, pos: -1, aim: -1, book: 0, shut: 0, page: 0, lean: 0, ui: 1, veil: 0, seen: 1, pace: 2.2, speed: 0, moving: true, party: false, moonAt: 0 };
  $('heading').textContent = CONFIG.heading; $('subtitle').textContent = CONFIG.subtitle; $('wishTitle').textContent = CONFIG.newYearTitle; $('wishText').textContent = CONFIG.newYearMessage;
  let W, H, px = 0, py = 0, mx = 0, my = 0, last = 0;
  function resize() { W = innerWidth; H = innerHeight; Air.resize(); Forest.resize(); Diary.resize(); Fireworks.resize(); Field.resize(); }
  addEventListener('resize', resize); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; } });

  // his opening lines float over the empty path first, one sentence after the other; then the first photo comes. Scrolling skips ahead.
  const BACK = { photos: 'entry', diary: 'photos', finale: 'diary' };
  let saying; $('say').append(...(CONFIG.photosIntro || '').split(/(?<=[.!?।])\s+/).filter(Boolean).map(t => { const e = document.createElement('span'); e.textContent = t; return e; }));
  function hushSay(now) { if (!saying) return; saying.kill(); saying = null; $('scrollHint').style.opacity = ''; gsap.to('#say span', { opacity: 0, duration: now || calm ? 0 : .7 }); }
  function say() { const l = [...$('say').children]; S.seen = 0; $('scrollHint').style.opacity = 0; saying = gsap.timeline(); l.forEach((e, i) => saying.to(e, { opacity: 1, duration: calm ? 0 : 1.3, ease: 'sine.inOut' }, .5 + i * 1.7)); saying.add(() => { hushSay(); arrive(); }, .5 + l.length * 1.7 + 2); }
  function arrive() { S.aim = Math.max(0, S.aim); if (calm) { S.seen = 1; return; } gsap.to(S, { seen: 1, duration: 1 }); gsap.fromTo(S, { pace: .9 }, { pace: 2.2, duration: 2.6, ease: 'sine.in' }); }
  function set(where) {
    hushSay(true); S.seen = 1;
    const old = S.where; S.where = where; for (const id of ['entry', 'photos', 'diary', 'finale']) $(id).hidden = id !== where;
    if (where === 'entry') S.aim = -1;
    if (where === 'photos') { const at = old === 'diary' ? N - 1 : 0; $('scrollHint').hidden = at > 0; S.aim = at; if (old === 'diary') { S.pos = at; S.speed = 0; } else if ($('say').children.length) { S.aim = -1; say(); } else arrive(); }
    Forest.show(where !== 'finale'); $('book').style.visibility = document.querySelector('.lamp').style.visibility = where === 'diary' ? 'visible' : 'hidden';
    for (const id of ['sparks', 'roof', 'dusk', 'front']) $(id).style.visibility = where === 'finale' ? 'visible' : 'hidden';
    if (where === 'diary' || where === 'finale') Field.load();
    if (where === 'diary') { S.book = S.page = 0; S.ended = old === 'finale'; S.shut = S.ended ? 1 : 0; if (S.ended) S.book = Diary.N; page(); }
    $('back').hidden = !BACK[where]; $('toDiary').hidden = !(where === 'photos' && S.aim === N - 1);
    gsap.killTweensOf(S, 'lean'); if (where === 'finale') { S.lean = 0; gsap.to(S, { lean: 1, duration: calm ? 0 : 14, ease: 'sine.out' }); tick(); if (left() <= 0) party(); } else { Fireworks.clear(); hush(); S.party = false; $('dusk').classList.remove('dim'); $('wait').hidden = false; $('wish').hidden = $('recount').hidden = true; }
  }
  // A thin mist passes between sections. The forest stays where it is and only what stands in it fades; the last scene is another place, so there the whole picture dips softly into night blue.
  const layers = ['entry', 'photos', 'diary', 'finale', 'book'].map($).concat(document.querySelector('.lamp')), veil = $('veil'); let shown = 1, veiled = 0;
  function fade() { if (shown !== S.ui) { shown = S.ui; layers.forEach(e => e.style.opacity = shown > .999 ? '' : shown.toFixed(3)); } if (veiled !== S.veil) { veiled = S.veil; veil.style.opacity = veiled.toFixed(3); veil.style.visibility = veiled ? 'visible' : 'hidden'; } }
  function go(where) { if (S.moving) return; S.moving = true; const far = where === 'finale' || S.where === 'finale', out = calm ? .3 : far ? 1.5 : 1.2, back = calm ? .3 : far ? 2.2 : 1.7;
    gsap.timeline({ onComplete: () => { S.moving = false; rest = performance.now() + (where === 'finale' ? 2600 : 700); } }).to(S, { fog: .34, duration: out, ease: 'sine.inOut' }).to(S, far ? { veil: 1, duration: out, ease: 'sine.inOut' } : { ui: 0, duration: out, ease: 'sine.inOut' }, 0).add(() => set(where)).to(S, { ui: 1, veil: 0, duration: back, ease: 'sine.inOut' }, '+=.08').to(S, { fog: 0, duration: back * 1.3, ease: 'sine.inOut' }, '<'); }

  // ---------- entry ----------
  // Browsers allow sound only after a tap, a click or a key, never after scrolling alone. So the song is tried at once and again at the first touch of any kind.
  const song = $('song'), music = () => { if (song.paused) Sound.start(); };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, music, { passive: true }); song.addEventListener('playing', () => $('tune').classList.add('off')); song.addEventListener('error', () => $('tune').classList.add('off'));
  const vol = $('volume'); let silent = false; try { vol.value = localStorage.siftyVolume || Math.round(CONFIG.volume * 100); } catch { vol.value = Math.round(CONFIG.volume * 100); }
  function level() { vol.style.setProperty('--v', vol.value + '%'); Sound.volume(vol.value / 100); }
  function quiet(m) { silent = m; $('mute').setAttribute('aria-pressed', m); $('mute').setAttribute('aria-label', m ? 'Turn sound on' : 'Mute sound'); Sound.mute(m); }
  vol.oninput = () => { level(); quiet(+vol.value === 0); try { localStorage.siftyVolume = vol.value; } catch {} }; level();
  $('mute').onclick = () => { if (silent && +vol.value === 0) { vol.value = 40; level(); } quiet(!silent); };

  // ---------- scrolling is the only control: one push goes one step on (or back), from the first page to the last ----------
  let rest = 0, lastWheel = 0; // rest: the earliest time the wheel may take another step
  function step(d) {
    if (S.moving) return; const w = S.where; rest = performance.now() + 700;
    if (w === 'entry') { if (d > 0) { music(); go('photos'); } }
    else if (w === 'photos') {
      if (saying) { if (d < 0) go('entry'); else if (saying.time() > 4.4) { hushSay(); arrive(); } return; } // his words are always shown in full
      if (Math.abs(S.pos - S.aim) > .10) return; const n = Math.round(S.aim) + d; $('scrollHint').hidden = true; if (n < 0) go('entry'); else if (n >= N) { if (Math.abs(S.pos - S.aim) < .04) go('diary'); } else S.aim = n; $('toDiary').hidden = n < N - 1;
    } else if (w === 'diary') turn(d);
    else if (d > 0) { if (!S.party) party(); } else if (S.party && left() > 0) unparty(); else go('diary');
  }
  // the rest of the same push is ignored; if the wheel keeps turning, the next step comes after a short pause
  addEventListener('wheel', e => { if (e.ctrlKey) return; const now = performance.now(), quiet = now - lastWheel > 160; lastWheel = now; if (Math.abs(e.deltaY) < 4 || S.moving || now < rest || !(quiet || now > rest + 900)) return; step(e.deltaY > 0 ? 1 : -1); }, { passive: true });
  let from = null; // one swipe, one step
  addEventListener('touchstart', e => { from = e.touches.length === 1 && !e.target.closest('#sound') ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  addEventListener('touchmove', e => { if (!from) return; const dx = e.touches[0].clientX - from[0], dy = e.touches[0].clientY - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 36) return; from = null; if (Math.abs(dy) >= Math.abs(dx)) step(dy < 0 ? 1 : -1); else if (S.where === 'diary') step(dx < 0 ? 1 : -1); }, { passive: true });
  addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ' ': 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || e.target.closest?.('#sound') || e.key === ' ' && e.target.closest?.('button')) return; e.preventDefault(); if (!e.repeat) step(d); });

  // ---------- diary ----------
  function page() { const n = S.page; $('prev').hidden = !S.ended && !n; $('prev').textContent = S.ended ? 'Read again' : n === 1 ? 'Close' : 'Previous'; $('next').textContent = S.ended ? 'Into the midnight sky' : !n ? 'Open the diary' : n === Diary.N ? 'Close the diary' : 'Next page'; $('read').textContent = S.ended ? 'The diary is closed.' : n ? `Page ${n}. ${CONFIG.diaryPages[n - 1]}` : ''; }
  let turning = false;
  // the buttons take the same steps as the scroll
  for (const id of ['open', 'next', 'preview']) $(id).onclick = () => step(1);
  $('toDiary').onclick = () => go('diary'); // works at once, also while the last photo is still arriving
  $('recount').onclick = () => step(-1); $('back').onclick = () => go(BACK[S.where]);
  $('prev').onclick = () => { if (turning || S.moving) return; if (S.ended) { S.ended = false; S.shut = S.book = S.page = 0; turn(1); } else step(-1); };
  function turn(d) {
    if (turning) return; const done = () => { turning = false; rest = performance.now() + 700; }, n = S.page + d;
    if (S.ended) { if (d > 0) return go('finale'); turning = true; S.ended = false; S.page = Diary.N; page(); Sound.paper(); gsap.to(S, { shut: 0, duration: calm ? 0 : 3.4, ease: 'sine.inOut', onComplete: done }); return; } // open again at the last page
    if (n < 0) return go('photos');
    if (n > Diary.N) { // after the last page the right half folds over to the left and the cover comes up
      turning = true; Sound.paper(); gsap.to(S, { shut: 1, duration: calm ? 0 : 3.8, ease: 'sine.inOut', onComplete: () => { S.page = 0; S.ended = true; page(); done(); rest += 900; } }); return; }
    turning = true; S.page = n; page(); Sound.paper(); gsap.to(S, { book: n, duration: calm ? 0 : 2.6, ease: 'sine.inOut', onComplete: done });
  }

  // ---------- finale ----------
  const target = new Date(CONFIG.targetDate).getTime(), left = () => target - Date.now(), cells = [...document.querySelectorAll('#clock b')]; let previewed = false;
  function tick() { const s = Math.max(0, Math.ceil(left() / 1000)); [s / 86400 | 0, s / 3600 % 24 | 0, s / 60 % 60 | 0, s % 60].forEach((v, i) => cells[i].textContent = i ? String(v).padStart(2, '0') : v); if (s === 0 && S.where === 'finale' && !S.party) party(); }
  setInterval(() => S.where === 'finale' && tick(), 250);
  // the wish is read first, then it fades and the question is written in its place, with hearts in the sky
  let story; const wipe = [{ clipPath: 'inset(-20% 100% -20% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)', duration: calm ? 0 : 3.4, ease: 'sine.inOut', clearProps: 'clipPath' }];
  function hush() { story?.kill(); $('ask').hidden = true; gsap.set(['#wish', '#wishTitle', '#wishText', '#askText'], { clearProps: 'all' }); }
  const hearts = () => [[.17, .36], [.83, .36], [.30, .20], [.70, .20]].forEach(([a, b], i) => gsap.delayedCall(i * .35, () => S.party && Fireworks.launch(W * a, H * (W > H ? b : b + .04), undefined, 'heart')));
  function party() { hush(); S.party = true; $('dusk').classList.add('dim'); S.next = 0; $('wait').hidden = true; $('wish').hidden = false; $('recount').hidden = left() <= 0;
    story = gsap.timeline(); if (!calm) story.fromTo('#wishTitle', ...wipe, .5).fromTo('#wishText', { opacity: 0 }, { opacity: 1, duration: 2 }, 3.4);
    if (CONFIG.finalQuestion) story.to('#wish', { opacity: 0, duration: calm ? 0 : 2 }, 10.5).add(() => { $('wish').hidden = true; $('ask').hidden = false; $('askText').textContent = CONFIG.finalQuestion; if (!calm) gsap.set('#askText', { clipPath: 'inset(-20% 100% -20% -5%)' }); }, 13).fromTo('#askText', ...wipe, 13.4).add(hearts, calm ? 13.5 : 16);
    for (let i = 0; i < 5; i++) sky(); }
  const sky = () => Fireworks.launch(W * (.06 + Math.random() * .88), H * (W > H ? .10 + Math.random() * .38 : .20 + Math.random() * .32));
  function unparty() { hush(); S.party = false; $('dusk').classList.remove('dim'); $('wait').hidden = false; $('wish').hidden = $('recount').hidden = true; }
  $('finale').addEventListener('click', e => { if (S.moving || e.target.closest('button')) return; if (e.clientY < Field.seat()) Fireworks.launch(e.clientX, e.clientY); $('tap').style.opacity = 0; });

  // ---------- one loop ----------
  function frame(ms) {
    const t = ms / 1000, dt = Math.min(.05, t - last); last = t; requestAnimationFrame(frame);
    px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3)); 
    // a slow walk: never faster than a stroll, gently starting and stopping
    { const go = Math.max(-.55, Math.min(.55, (S.aim - S.pos) * S.pace)); S.speed += (go - S.speed) * (1 - Math.exp(-dt * 5)); S.pos = calm ? S.aim : S.pos + S.speed * dt; }
    fade(); const w = S.where, fin = w === 'finale', L = Fireworks.light, x = px + (calm ? 0 : Math.sin(t * .3) * .25), y = py;
    if (S.fog < .999) {
      if (!fin) Forest.draw(S.pos, px, y, w === 'photos', S.ui * S.seen);
      if (w === 'diary') { Diary.draw(S.book, calm ? 0 : t, S.shut); Diary.el.style.transform = `perspective(1600px) rotateY(${(px * 4).toFixed(2)}deg) rotateX(${(-py * 3).toFixed(2)}deg)`; }
      if (fin) { if (S.party && t > (S.next || 0)) { S.next = t + (calm ? 1.6 : .16 + Math.random() * .30); sky(); } Fireworks.draw(t); Field.draw(S.lean, calm ? 0 : t, L, x, y); }
    }
    const narrow = W < H, moon = [W * (narrow ? .74 : .78), H * (narrow ? .15 : .20), Math.min(W, H) * (narrow ? .10 : .075)];
    Air.draw(t, { moon, ground: 1, boom: [0, 0, 0], covered: true, k: S.fog, parX: x, parY: y, travel: S.pos, heavy: fin ? 1 : 0 });
  }
  resize(); set('entry'); Diary.load(); requestAnimationFrame(frame); gsap.to(S, { fog: 0, duration: calm ? .3 : 3, delay: .3, ease: 'sine.inOut', onComplete: () => S.moving = false });
  window.__site = S; window.__go = go;
})();
