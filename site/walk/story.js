// Shared walkthrough shell. The page sets window.STORY (chapters) and loads a scene file that sets window.SCENE:
//   SCENE.theme  { rail, ink, muted, accent, stage, card, line, slabel, stitle }  CSS colours
//   SCENE.init(svg, story)          build the scene once inside <svg viewBox="0 0 1600 900">
//   SCENE.update(p, t, info)        every frame; p in [0, N) = chapter + progress through it, t = seconds
(() => {
  const S = window.STORY, SC = window.SCENE, N = S.chapters.length;
  const q = new URLSearchParams(location.search), thumb = q.has('thumb');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement.style;
  Object.entries(SC.theme || {}).forEach(([k, v]) => root.setProperty('--' + k, v));
  if (thumb) document.body.classList.add('thumb');
  const svg = document.getElementById('stage');
  const cards = [...document.querySelectorAll('.chap')], toc = [...document.querySelectorAll('.toc a')];
  const lab = document.getElementById('lab'), labk = document.getElementById('labk'), arc = document.getElementById('arc');
  const play = document.getElementById('play');
  SC.init(svg, S);

  let p = 0, target = 0, playing = thumb, last = performance.now(), shown = -1, want = 0, wantAt = 0;
  const at = q.has('at') ? parseFloat(q.get('at')) : null; // debug: freeze the scene at p = at
  const mobile = () => innerWidth <= 860;
  function fromScroll() {
    const mid = mobile() ? innerHeight * 0.78 : innerHeight * 0.55;
    let v = 0;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(); const f = (mid - r.top) / (r.height + 22); if (f >= 0) v = i + Math.min(f, 0.999); });
    return Math.max(0, Math.min(N - 0.001, v));
  }
  const go = i => { i = Math.max(0, Math.min(N - 1, i)); want = i; wantAt = performance.now(); cards[i].scrollIntoView({ block: mobile() ? 'start' : 'center', behavior: reduced ? 'auto' : 'smooth' }); };
  const stop = () => { if (playing && !thumb) { playing = false; play.textContent = '▶ Play'; } };
  addEventListener('scroll', () => { if (!playing) target = fromScroll(); }, { passive: true });
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, stop, { passive: true }));
  toc.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); stop(); go(i); }));
  if (play) play.onclick = () => {
    playing = !playing; play.textContent = playing ? '❚❚ Pause' : '▶ Play';
    if (playing && target >= N - 0.05) target = p = 0;
  };
  addEventListener('keydown', e => {
    const c = performance.now() - wantAt < 1200 ? want : Math.floor(target + 1e-6); // repeated presses during a smooth scroll
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); go(c + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(c - (performance.now() - wantAt < 1200 ? 1 : (target % 1 > .02 ? 0 : 1))); }
    else if (e.key === ' ') { e.preventDefault(); play && play.click(); }
    else if (e.key === 'Escape') location.href = S.back;
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (playing) {
      target += dt / (thumb ? 3.2 : 5.5);
      if (target >= N) { if (thumb) target = p = 0; else { target = N - 0.001; stop(); } }
      const c = Math.floor(target);
      if (!thumb && c !== shown) go(c);
    }
    if (at !== null) target = p = Math.min(N - 0.001, at); else p = reduced ? target : p + (target - p) * Math.min(1, dt * 5);
    const ch = Math.min(N - 1, Math.floor(p + 1e-4));
    if (ch !== shown) {
      shown = ch;
      cards.forEach((c, i) => c.classList.toggle('on', i === ch));
      toc.forEach((a, i) => a.classList.toggle('on', i === ch));
      if (lab) { labk.textContent = `Chapter ${ch + 1} of ${N} · ${S.chapters[ch].name}`; lab.textContent = S.chapters[ch].title; }
    }
    if (arc) arc.style.strokeDashoffset = 157 * (1 - (p + 0.001) / N);
    SC.update(p, now / 1000, { chapter: ch, local: p - ch, reduced, mobile: mobile(), N });
    requestAnimationFrame(frame);
  }
  target = fromScroll(); p = target;
  requestAnimationFrame(frame);
})();
