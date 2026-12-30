// The song (your own mp3) and two soft generated effects: paper and distant fireworks.
const Sound = (() => {
  const song = document.getElementById('song'); let ac, out, noise, muted = false, level = 0, boost = null; // level: 0..1 from the volume bar
  const loud = () => Math.pow(level, 1.5), fx = () => muted ? 0 : Math.min(1, loud() * 2.2);
  song.src = CONFIG.songPath;
  function start() { // called again at the first tap, click or key, because browsers do not allow sound before that
    song.volume = 0; if (song.volume > .5) volume(level); song.play().then(() => gsap.to(song, { volume: loud(), duration: 4, onComplete: () => volume(level) })).catch(() => {}); // no file yet: stay silent
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (out) return;
      out = ac.createGain(); out.gain.value = fx(); out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch { ac = null; }
  }
  function mute(m) { muted = m; song.muted = m; if (out) out.gain.setTargetAtTime(fx(), ac.currentTime, .08); }
  function volume(v) {
    level = v; gsap.killTweensOf(song); song.volume = loud(); if (out) out.gain.setTargetAtTime(fx(), ac.currentTime, .05);
    // iPhones ignore song.volume, so there the song goes through a gain knob of our own
    if (ac && Math.abs(song.volume - loud()) > .02 && location.protocol.startsWith('http')) { if (!boost) { boost = ac.createGain(); ac.createMediaElementSource(song).connect(boost).connect(ac.destination); } boost.gain.setTargetAtTime(loud(), ac.currentTime, .05); }
  }
  function hiss(at, len, type, from, to, vol, attack) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = type; f.Q.value = .8;
    f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + len); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + attack); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    s.connect(f).connect(g).connect(out); s.start(at, Math.random()); s.stop(at + len + .02);
  }
  function paper() { if (!out) return; const t = ac.currentTime; hiss(t, .9, 'bandpass', 1800, 5200, .07, .4); for (let i = 0; i < 7; i++) hiss(t + .15 + Math.random() * .9, .05, 'highpass', 3000, 4500, .035, .008); hiss(t + 1.25, .22, 'lowpass', 900, 200, .12, .02); }
  let last = 0;
  function boom() { if (!out || ac.currentTime - last < .12) return; const t = last = ac.currentTime, late = .12 + Math.random() * .2, v = .5 + Math.random() * .5; // heard a moment after it is seen
    hiss(t + late, 1.1, 'lowpass', 420, 60, .16 * v, .012); if (Math.random() < .5) for (let i = 0; i < 12; i++) hiss(t + late + .35 + Math.random() * .9, .035, 'highpass', 2600, 4200, .014 * v, .004); }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { song.pause(); ac.suspend(); } else { ac.resume(); song.play().catch(() => {}); } });
  return { start, mute, volume, paper, boom };
})();
