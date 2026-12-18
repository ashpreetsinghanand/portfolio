// Background music, made live with Web Audio (no audio files): each project has its own little theme.
// Off until the visitor turns it on; the choice is remembered. Home switches theme as the avatar visits a category.
(() => {
  if (window.top !== window || /[?&]thumb/.test(location.search)) return; // not inside preview iframes

  // chords are semitone offsets from the root; arp indexes into the current chord (+12 = octave up)
  const THEMES = {
    home: { name: 'Lo-fi home', bpm: 88, root: 57, pad: 'triangle', lead: 'sine', chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [7, 11, 14, 17]], arp: [0, 2, 1, 3, 2, 1, -1, 2], kick: [0, 10], snare: [4, 12], hat: 2 },
    'release-pipeline': { name: 'Express train', bpm: 132, root: 55, pad: 'square', lead: 'square', chords: [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]], arp: [0, 1, 2, 1, 0, 1, 2, 3], kick: [0, 4, 8, 12], snare: [], hat: 1, chug: true },
    'cost-cutting': { name: 'Blueprint drip', bpm: 108, root: 60, pad: 'sine', lead: 'triangle', chords: [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], arp: [0, -1, 2, -1, 1, 3, -1, 2], kick: [0, 7, 10], snare: [4, 12], hat: 4, drip: true },
    'ai-coworkers': { name: 'Late-night jazz', bpm: 80, root: 53, pad: 'sine', lead: 'sine', chords: [[0, 4, 7, 11, 14], [2, 5, 9, 12], [7, 11, 14, 17], [0, 4, 9, 11]], arp: [3, -1, 2, -1, 1, 4, -1, -1], kick: [0, 8], snare: [4, 12], hat: 2, swing: true },
    'gtm-lead-engine': { name: 'Night map', bpm: 98, root: 50, pad: 'sawtooth', lead: 'sine', chords: [[0, 3, 7], [-4, 0, 3], [-7, -3, 0], [-2, 2, 5]], arp: [0, 1, 2, 3, 2, 1, 2, 3], kick: [0, 8], snare: [], hat: 0 },
    'fcm-notifications': { name: 'City pings', bpm: 120, root: 62, pad: 'triangle', lead: 'sine', chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]], arp: [3, -1, -1, 2, -1, 3, -1, -1], kick: [0, 6, 8], snare: [4, 12], hat: 2, bell: true },
    'video-streaming': { name: 'Studio score', bpm: 94, root: 48, pad: 'sawtooth', lead: 'triangle', chords: [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-5, -1, 2]], arp: [0, 2, 1, 2, 0, 2, 3, 2], kick: [0, 3, 8], snare: [12], hat: 4, pulse: true },
  };
  const slug = (location.pathname.match(/^\/(?:projects|walk)\/([\w-]+)/) || [])[1];
  let theme = THEMES[slug] ? slug : 'home', next = theme;

  let ctx, out, noise, on = false, step = 0, t0 = 0, timer;
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    out = ctx.createGain(); out.gain.value = 0; out.connect(comp);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(m, t, len, type, vol, attack = 0.01) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o.frequency.value = hz(m); f.type = 'lowpass'; f.frequency.value = type === 'sine' ? 6000 : 1800;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
  }
  function hit(t, len, freq, vol, type = 'highpass') {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len + 0.05);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.35);
  }
  // one 16th-note step of the current theme
  function play(s, t) {
    const T = THEMES[theme], q = s % 16, bar = Math.floor(s / 16), chord = T.chords[bar % T.chords.length], sixteenth = 60 / T.bpm / 4;
    if (q === 0) chord.forEach(n => tone(T.root + n, t, sixteenth * 16, T.pad, 0.05, 0.25));
    if (q === 0 || q === 8 || (T.pulse && q % 2 === 0)) tone(T.root + chord[0] - 12, t, sixteenth * (T.pulse ? 1.6 : 6), 'triangle', T.pulse ? 0.12 : 0.18);
    if (q % 2 === 0) { const i = T.arp[(q / 2) % T.arp.length]; if (i >= 0) tone(T.root + 12 + chord[i % chord.length] + (i >= chord.length ? 12 : 0), t, T.bell ? 1.2 : sixteenth * 3, T.lead, T.bell ? 0.07 : 0.06); }
    if (T.kick.includes(q)) kick(t);
    if (T.snare.includes(q)) hit(t, 0.18, 1500, 0.22, 'bandpass');
    if (T.hat && q % T.hat === 0) hit(t, 0.04, 8000, 0.06);
    if (T.chug && q % 2 === 0) hit(t, 0.09, q % 4 ? 2500 : 900, q % 4 ? 0.08 : 0.16, 'bandpass'); // wheels on the rails
    if (T.drip && q === 14 && bar % 2) tone(T.root + 31, t, 0.25, 'sine', 0.05);
  }
  function tick() {
    while (t0 < ctx.currentTime + 0.12) {
      if (step % 16 === 0 && next !== theme) { theme = next; label(); }
      const T = THEMES[theme], len = 60 / T.bpm / 4;
      play(step, t0 + (T.swing && step % 2 ? len * 0.33 : 0));
      t0 += len; step++;
    }
  }
  function start() {
    if (!ctx) init();
    ctx.resume(); t0 = ctx.currentTime + 0.05; step = 0;
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.2);
    clearInterval(timer); timer = setInterval(tick, 25);
  }
  function stop() {
    if (!ctx) return;
    out.gain.cancelScheduledValues(ctx.currentTime); out.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.4);
    setTimeout(() => { if (!on) { clearInterval(timer); ctx.suspend(); } }, 450);
  }

  // the toggle
  const css = document.createElement('style');
  css.textContent = `.mus{position:fixed;left:16px;bottom:16px;z-index:50;display:flex;align-items:center;gap:8px;font:12px "JetBrains Mono",monospace;padding:8px 12px;border-radius:999px;border:1px solid #fff3;background:#1c1b19e6;color:#f3f1ec;backdrop-filter:blur(6px);cursor:pointer;box-shadow:0 6px 20px #0003}
.mus i{display:inline-flex;gap:2px;align-items:flex-end;height:12px;font-style:normal}.mus i b{width:3px;height:4px;background:currentColor;border-radius:1px}
.mus.on i b{animation:eq .5s ease-in-out infinite alternate}.mus.on i b:nth-child(2){animation-delay:-.2s}.mus.on i b:nth-child(3){animation-delay:-.35s}
@keyframes eq{to{height:12px}}@media (prefers-reduced-motion:reduce){.mus.on i b{animation:none;height:9px}}`;
  document.head.appendChild(css);
  const btn = document.createElement('button');
  btn.className = 'mus'; btn.type = 'button';
  btn.innerHTML = '<i aria-hidden="true"><b></b><b></b><b></b></i><span></span>';
  const label = () => { btn.querySelector('span').textContent = on ? `♪ ${THEMES[theme].name}` : '♪ Music off'; btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); };
  btn.onclick = () => { on = !on; localStorage.setItem('music', on ? 'on' : 'off'); on ? start() : stop(); label(); };
  document.body.appendChild(btn); label();

  // remembered "on": browsers only allow sound after a click or key press, so start on the first one
  if (localStorage.getItem('music') === 'on') {
    on = true; label();
    const go = e => { if (e.target.closest && e.target.closest('.mus')) return; start(); removeEventListener('pointerdown', go); removeEventListener('keydown', go); };
    addEventListener('pointerdown', go); addEventListener('keydown', go);
  }

  // the home page switches themes as the avatar visits categories
  window.setMusic = key => { if (THEMES[key]) { next = key; if (!on) { theme = key; label(); } } };
})();
