// Shared walkthrough engine. A page defines window.WALK = { nodes, steps } and the
// matching <section class="step"> cards; this draws a drag-to-rotate 3D scene where
// each step lights nodes, sends packets along edges and shows tags.
//   node: { id, x, z, w, d, h, label, kind: 'box' | 'grid' | 'stack' }
//   step: { name, title, lit: [ids], flows: [[from, to, color?, count?]], tags: { id: text }, hot: { id: 'red' } }
(() => {
  const W0 = window.WALK, DUR = W0.duration || 6;
  const C = { g: '#6fcf6a', b: '#7c9cf0', r: '#ef6b6b', y: '#e8c35a', ink: '#e9efe9', i2: '#a9b3ac', i3: '#6d776f', line: '#2a302d' };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('c'), ctx = cv.getContext('2d');
  const cards = [...document.querySelectorAll('.step')], stepsEl = document.getElementById('steps');
  const N = Object.fromEntries(W0.nodes.map(n => [n.id, { w: 1.4, d: 1.4, h: 0.8, kind: 'box', ...n }]));
  const xs = W0.nodes.map(n => n.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, span = Math.max(...xs) - Math.min(...xs) + 4;

  W0.steps.forEach((s, i) => { const b = document.createElement('button'); b.innerHTML = `<i></i>${i + 1}<span> ${s.name}</span>`; b.onclick = () => go(i, true); stepsEl.appendChild(b); });
  const tabs = [...stepsEl.children];
  cards.forEach((c, i) => c.onclick = () => go(i, false));

  let step = 0, t0 = performance.now(), playing = false, BASE = -0.3, yaw = BASE, userYaw = 0, pitch = 0.55, drag = null;
  function go(i, scroll) {
    step = (i + W0.steps.length) % W0.steps.length; t0 = performance.now();
    cards.forEach((c, k) => c.classList.toggle('on', k === step));
    tabs.forEach((b, k) => { b.classList.toggle('on', k === step); b.firstChild.style.width = k < step ? '100%' : '0'; });
    document.getElementById('capn').textContent = `${step + 1} · ${W0.steps[step].name.toUpperCase()}`;
    document.getElementById('capt').textContent = W0.steps[step].title;
    if (scroll && cards[step]) cards[step].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
  }
  const playBtn = document.getElementById('play');
  playBtn.onclick = () => { playing = !playing; playBtn.textContent = playing ? '❚❚ Pause' : '▶ Play'; if (playing) t0 = performance.now(); };
  document.getElementById('reset').onclick = () => { userYaw = 0; pitch = 0.55; };
  addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(step + 1, true); if (e.key === 'ArrowLeft') go(step - 1, true); if (e.key === 'Escape') location.href = '/#showcase'; });
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, u: userYaw, p: pitch }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; userYaw = drag.u + (e.clientX - drag.x) * 0.006; pitch = Math.min(1.2, Math.max(0.15, drag.p + (e.clientY - drag.y) * 0.004)); });
  cv.addEventListener('pointerup', () => drag = null);

  let W = 0, H = 0, K = 1;
  function resize() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); BASE = W < 700 ? -0.8 : -0.3; K = Math.min(W / (W < 700 ? span * 0.95 : span), H / 9); }
  addEventListener('resize', resize);
  function P(x, y, z) {
    x -= mid + (W < 700 ? span * 0.2 : 0); // perspective pushes the far end right on narrow screens
    const a = yaw + userYaw, ca = Math.cos(a), sa = Math.sin(a), rx = x * ca - z * sa, rz = x * sa + z * ca;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), ry = y * cp - rz * sp, dz = y * sp + rz * cp, f = 34 / (34 + dz);
    return [W / 2 + rx * K * f, H * (W < 700 ? 0.56 : 0.54) - ry * K * f, f];
  }
  const seg = (a, b, col) => { const p = P(...a), q = P(...b); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
  function poly(pts, fill, stroke) { ctx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); } }
  function box(x, z, w, d, h, col, fill, y0 = 0) {
    const X = [x - w / 2, x + w / 2], Z = [z - d / 2, z + d / 2], top = y0 + h;
    poly([[X[0], top, Z[0]], [X[1], top, Z[0]], [X[1], top, Z[1]], [X[0], top, Z[1]]], fill, col);
    for (const a of X) for (const b of Z) seg([a, y0, b], [a, top, b], col);
    poly([[X[0], y0, Z[0]], [X[1], y0, Z[0]], [X[1], y0, Z[1]], [X[0], y0, Z[1]]], null, col);
  }
  function glow(p3, r, col) { const [x, y, f] = P(...p3), R = r * 3 * f, g = ctx.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, col); g.addColorStop(0.3, col + '88'); g.addColorStop(1, col + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, r * 0.6 * f, 0, 7); ctx.fill(); }
  function label(p3, txt, col = C.i2, size = 11, bg = true) {
    const [x, y] = P(...p3); ctx.font = `${size}px "JetBrains Mono", monospace`; const w = ctx.measureText(txt).width;
    if (bg) { ctx.fillStyle = 'rgba(10,12,11,.85)'; ctx.fillRect(x - w / 2 - 6, y - size, w + 12, size + 8); ctx.strokeStyle = col === C.i2 ? C.line : col + '66'; ctx.strokeRect(x - w / 2 - 6, y - size, w + 12, size + 8); }
    ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(txt, x, y + 1);
  }
  const colOf = c => C[c] || c || C.g;
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);

  function drawNode(n, lit, hot) {
    const col = hot ? colOf(hot) : lit ? C.g : C.i3, fill = lit || hot ? col + '22' : null;
    if (n.kind === 'grid') {
      const cols = n.cols || 4, rows = n.rows || 3;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const x = n.x - n.w / 2 + (c + 0.5) * n.w / cols, z = n.z - n.d / 2 + (r + 0.5) * n.d / rows;
        box(x, z, n.w / cols * 0.6, n.d / rows * 0.6, n.h, col, fill);
      }
    } else if (n.kind === 'stack') {
      const k = n.layers || 3; for (let i = 0; i < k; i++) box(n.x, n.z, n.w, n.d, n.h / k * 0.7, col, fill, i * n.h / k);
    } else box(n.x, n.z, n.w, n.d, n.h, col, fill);
    label([n.x, -0.05, n.z + n.d / 2 + 0.55], n.label, lit || hot ? C.ink : C.i3, 11, false);
  }

  function scene(t) {
    const s = W0.steps[step], lit = new Set(s.lit || []), hot = s.hot || {};
    const minx = Math.min(...xs) - 2, maxx = Math.max(...xs) + 2;
    for (let x = Math.floor(minx); x <= maxx; x++) seg([x, 0, -3.5], [x, 0, 3.5], 'rgba(255,255,255,.035)');
    for (let z = -3; z <= 3; z++) seg([minx, 0, z], [maxx, 0, z], 'rgba(255,255,255,.035)');
    // faint wires for every flow in the walkthrough, bright for this step's flows
    const all = new Set(W0.steps.flatMap(st => (st.flows || []).map(f => f[0] + '>' + f[1])));
    const cur = new Set((s.flows || []).map(f => f[0] + '>' + f[1]));
    for (const k of all) { const [a, b] = k.split('>'), A = N[a], B = N[b]; seg([A.x, 0.02, A.z], [B.x, 0.02, B.z], cur.has(k) ? 'rgba(111,207,106,.35)' : 'rgba(255,255,255,.07)'); }
    W0.nodes.forEach(n => drawNode(N[n.id], lit.has(n.id), hot[n.id]));
    (s.flows || []).forEach(([a, b, c, count = 3], fi) => {
      const A = N[a], B = N[b], col = colOf(c);
      for (let k = 0; k < count; k++) {
        const q = ((t * 1.6 + k / count + fi * 0.13) % 1);
        const x = A.x + (B.x - A.x) * ease(q), z = A.z + (B.z - A.z) * ease(q);
        const y = A.h + (B.h - A.h) * q + Math.sin(q * Math.PI) * 1.2 + 0.1;
        glow([x, y, z], 3.2, col);
      }
    });
    Object.entries(s.tags || {}).forEach(([id, txt]) => { const n = N[id]; label([n.x, n.h + 0.9, n.z], txt, hot[id] ? colOf(hot[id]) : C.g, 11); });
    if (s.note) label([mid, 3.2, -3], s.note, C.b, 12);
  }

  function frame(now) {
    if (!W) resize();
    let t = (now - t0) / 1000 / DUR;
    if (t >= 1) { if (playing) { go(step + 1, true); t = 0; } else { t0 = now; t = 0; } }
    if (!drag && !reduce) yaw = BASE + Math.sin(now / 6000) * 0.08;
    ctx.clearRect(0, 0, W, H);
    scene(reduce ? 0.3 : t);
    tabs[step].firstChild.style.width = `${Math.min(100, t * 100)}%`;
    requestAnimationFrame(frame);
  }
  go(0, false); resize(); requestAnimationFrame(frame);
})();
