// Rider notifications as a sunny city map: e-bikes drop event envelopes into a Kafka sorting house, a robot arm files them,
// a clock tower triggers the daily due scan, an FCM tower beams reminders to houses, and phones buzz with their own sound.
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg', MONO = 'JetBrains Mono, monospace', SANS = 'Space Grotesk, sans-serif';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const tx = (p, x, y, s, a = {}) => { const n = el('text', Object.assign({ x, y, 'font-family': MONO, 'font-size': 13, fill: '#0f3b3a' }, a), p); n.textContent = s; return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const fmt = n => n.toLocaleString('en-US');
  const ACC = '#e8603c', AMB = '#f2a93b', TEAL = '#1f6f68', DARK = '#0f3b3a';
  // roads: x 330/620/910, y 250/470/690
  const LOOPS = [[330, 250, 910, 470], [330, 470, 910, 690], [330, 250, 620, 690], [620, 250, 910, 690]];
  const BIKES = [
    { id: 4127, km: 520, d: 40, col: '#e8603c', loop: 0, u: .05, v: .022 },
    { id: 2290, km: 180, d: 20, col: '#3a8fd9', loop: 1, u: .3, v: -.018 },
    { id: 3315, km: 610, d: 60, col: '#8b5cf6', loop: 2, u: .62, v: .02 },
    { id: 1802, km: 200, d: 95, col: '#f2a93b', loop: 3, u: .15, v: -.024 },
    { id: 5561, km: 340, d: 30, col: '#10a37f', loop: 0, u: .58, v: .019 },
    { id: 907, km: 505, d: 70, col: '#d6456b', loop: 1, u: .82, v: .021 }];
  BIKES.forEach(b => { b.due = b.km >= 500 || b.d >= 90; });
  const LANE = [3, 0, 4, 1, 5, 2], LANE_BIKE = []; LANE.forEach((l, i) => { LANE_BIKE[l] = i; });
  const ly = i => 222 + i * 34;
  const HOUSES = [[390, 520], [520, 520], [390, 630], [520, 630], [420, 745], [580, 745], [740, 745], [880, 745], [520, 310], [520, 410], [850, 420], [760, 195]];
  const DEAD = 7, TOWER = [700, 505];
  const CAM0 = [600, 470, 1.2], CAM = [[800, 450, 1], [1150, 395, 1.35], [790, 450, 1], [640, 470, 1.15], [470, 580, 1.9]];
  const E = 18;
  let cam, bikes = [], tags = [], envs = [], arm, armA, armB, armE, grip, carry, panel, pl1, pl2, cab, rows = [], scan, hands, rings = [],
    houses = [], pulses = [], tRings = [], tLight, bRows = [], bNote, dead, ov, ovBg, phones = [], waves = [], finger, fRing, book, card3, belts = [], lights = [], clouds = [];

  function loopPos(L, u) {
    const [x0, y0, x1, y1] = L, w = x1 - x0, h = y1 - y0, P = 2 * (w + h);
    let d = ((u % 1) + 1) % 1 * P, x, y, a;
    if (d < w) { x = x0 + d; y = y0; a = 0; }
    else if ((d -= w) < h) { x = x1; y = y0 + d; a = 90; }
    else if ((d -= h) < w) { x = x1 - d; y = y1; a = 180; }
    else { d -= w; x = x0; y = y1 - d; a = 270; }
    return [x, y, a];
  }
  function bikePos(b, t) {
    let [x, y, a] = loopPos(LOOPS[b.loop], b.u + t * b.v);
    if (b.v < 0) a += 180;
    const r = a * Math.PI / 180; // keep to the right-hand side of the road
    return [x - Math.sin(r) * 8, y + Math.cos(r) * 8, a];
  }
  function tree(g, x, y, r) {
    el('ellipse', { cx: x + 5, cy: y + 7, rx: r, ry: r * .8, fill: '#0f3b3a', opacity: .14 }, g);
    el('circle', { cx: x, cy: y, r, fill: '#4fae7f' }, g);
    el('circle', { cx: x - r * .3, cy: y - r * .3, r: r * .55, fill: '#7fd0a2' }, g);
  }
  function house(g, x, y, i) {
    const roofs = [['#f28c6b', '#d9684a'], ['#46b3a6', '#2e8a80'], ['#f5c15a', '#d99a2b']][i % 3];
    const h = el('g', { transform: `translate(${x},${y})` }, g);
    el('rect', { x: -22, y: -20, width: 52, height: 44, rx: 4, fill: '#0f3b3a', opacity: .13 }, h);
    el('rect', { x: -24, y: -4, width: 48, height: 22, rx: 2, fill: '#fbf4e4' }, h);
    el('rect', { x: -4, y: 4, width: 8, height: 14, fill: '#a86b4a' }, h);
    const win = [el('rect', { x: -18, y: 2, width: 9, height: 8, rx: 1, fill: '#bfe3e0' }, h), el('rect', { x: 9, y: 2, width: 9, height: 8, rx: 1, fill: '#bfe3e0' }, h)];
    el('path', { d: 'M-27 -4 L-20 -26 H20 L27 -4 Z', fill: roofs[1] }, h);
    el('path', { d: 'M-24 -15 L-20 -26 H20 L24 -15 Z', fill: roofs[0] }, h);
    const ping = el('circle', { cy: -10, r: 20, fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: 0 }, h);
    const bell = el('g', { transform: 'translate(20,-30)', opacity: 0 }, h);
    el('circle', { r: 10, fill: ACC }, bell);
    el('path', { d: 'M-5 3 Q-5 -6 0 -6 Q5 -6 5 3 Z M-2 4 H2', fill: '#fff', stroke: '#fff', 'stroke-width': 1.2 }, bell);
    houses.push({ win, ping, bell });
  }
  function phone(g, x, kind) {
    const ph = el('g', { opacity: 0 }, g), inner = el('g', {}, ph);
    el('rect', { x: x - 92, y: 277, width: 190, height: 370, rx: 30, fill: '#0f3b3a', opacity: .18 }, inner);
    el('rect', { x: x - 95, y: 265, width: 190, height: 370, rx: 30, fill: '#12302e' }, inner);
    el('rect', { x: x - 85, y: 278, width: 170, height: 344, rx: 22, fill: '#f3fbf7' }, inner);
    el('rect', { x: x - 26, y: 284, width: 52, height: 12, rx: 6, fill: '#12302e' }, inner);
    tx(inner, x - 72, 296, '9:41', { fill: '#41665f' });
    const main = el('g', {}, inner);
    el('rect', { x: x - 78, y: 312, width: 156, height: 78, rx: 12, fill: '#fff', stroke: '#cfe6dc', filter: 'url(#fcmSh)' }, main);
    el('circle', { cx: x - 62, cy: 330, r: 8, fill: TEAL }, main);
    tx(main, x - 48, 335, 'EMotorad', { fill: '#41665f' });
    const ride = kind === 'ride';
    tx(main, x - 70, 357, ride ? 'Ride summary' : 'Service due', { 'font-family': SANS, 'font-size': 17, 'font-weight': 600, fill: ride ? TEAL : '#c4461f' });
    tx(main, x - 70, 378, ride ? '12.4 km · 38 min' : '520 km since service', { 'font-family': SANS, fill: '#41665f' });
    tx(main, x, 442, ride ? 'default tone' : 'service chime', { 'text-anchor': 'middle', fill: '#41665f' });
    let d = '';
    for (let i = 0; i <= 140; i += 2) {
      const yy = ride ? (i > 20 && i < 120 ? Math.sin(i * .25) * 10 : 0) : Math.sin(i * .9) * 24 * Math.exp(-(i % 70) / 16);
      d += (i ? 'L' : 'M') + (x - 70 + i) + ' ' + yy.toFixed(1);
    }
    const w = el('g', { transform: 'translate(0,500)' }, main);
    el('path', { d, fill: 'none', stroke: ride ? TEAL : ACC, 'stroke-width': 3, 'stroke-linejoin': 'round' }, w);
    waves.push(w);
    tx(main, x, 578, ride ? 'type = ride_summary' : 'type = service_due', { 'text-anchor': 'middle', fill: TEAL });
    phones.push({ g: ph, inner, main });
    return { ph, inner, main };
  }

  return {
    theme: { rail: '#eef8f4', ink: '#0f3b3a', muted: '#41665f', accent: '#c4461f', stage: '#cdebdc', card: 'rgba(255,255,255,.66)', line: 'rgba(15,59,58,.14)', slabel: '#2c5f58', stitle: '#0f3b3a' },
    init(svg) {
      const defs = el('defs', {}, svg);
      const g1 = el('radialGradient', { id: 'fcmGround', cx: .45, cy: .5, r: .75 }, defs);
      el('stop', { offset: 0, 'stop-color': '#e3f6ec' }, g1); el('stop', { offset: 1, 'stop-color': '#bfe6d3' }, g1);
      const g2 = el('linearGradient', { id: 'fcmKafka', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#256f69' }, g2); el('stop', { offset: 1, 'stop-color': '#174b47' }, g2);
      const g3 = el('linearGradient', { id: 'fcmScan', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#35c2b0', 'stop-opacity': 0 }, g3); el('stop', { offset: 1, 'stop-color': '#35c2b0', 'stop-opacity': .7 }, g3);
      const f = el('filter', { id: 'fcmSh', x: -.2, y: -.2, width: 1.4, height: 1.6 }, defs);
      el('feDropShadow', { dx: 0, dy: 4, stdDeviation: 5, 'flood-color': '#0f3b3a', 'flood-opacity': .18 }, f);
      el('rect', { width: 1600, height: 900, fill: '#cdebdc' }, svg);
      cam = el('g', {}, svg);
      el('rect', { x: -400, y: -300, width: 2400, height: 1500, fill: 'url(#fcmGround)' }, cam);
      // blocks get a slightly different lawn tone
      [[349, 269, 252, 182], [639, 269, 252, 182], [349, 489, 252, 182], [639, 489, 252, 182]].forEach(([x, y, w, h]) => el('rect', { x, y, width: w, height: h, rx: 12, fill: '#d4f0e1' }, cam));
      // roads
      const rd = 'M200 250 H1000 M200 470 H1010 M200 690 H1000 M330 150 V820 M620 150 V820 M910 150 V820';
      el('path', { d: rd, stroke: '#b3d8c4', 'stroke-width': 44, fill: 'none', 'stroke-linecap': 'round' }, cam);
      el('path', { d: rd, stroke: '#f6f1e2', 'stroke-width': 36, fill: 'none', 'stroke-linecap': 'round' }, cam);
      el('path', { d: rd, stroke: '#eccb86', 'stroke-width': 2, fill: 'none', 'stroke-dasharray': '10 12' }, cam);
      // park with pond in block 2
      el('rect', { x: 652, y: 282, width: 150, height: 156, rx: 26, fill: '#a7dcb6' }, cam);
      el('ellipse', { cx: 716, cy: 362, rx: 38, ry: 24, fill: '#8fd3e0' }, cam);
      const shimmer = el('ellipse', { cx: 708, cy: 356, rx: 14, ry: 4, fill: '#fff', opacity: .6 }, cam); lights.push(shimmer);
      [[672, 300, 13], [782, 305, 15], [668, 420, 14], [785, 418, 12], [760, 340, 9]].forEach(([x, y, r]) => tree(cam, x, y, r));
      // trees around the edges
      [[250, 300, 16], [270, 560, 14], [245, 780, 18], [300, 830, 13], [480, 850, 16], [640, 820, 14], [820, 845, 15], [990, 820, 17],
       [400, 185, 14], [600, 180, 12], [880, 180, 15], [960, 300, 13], [965, 620, 15], [975, 760, 12], [1080, 790, 16], [1220, 810, 14], [1330, 780, 18]]
        .forEach(([x, y, r]) => tree(cam, x, y, r));
      // service centre with a wrench sign (block 2)
      const sc = el('g', { transform: 'translate(855,330)' }, cam);
      el('rect', { x: -26, y: -24, width: 60, height: 52, rx: 4, fill: '#0f3b3a', opacity: .13 }, sc);
      el('rect', { x: -28, y: 0, width: 56, height: 24, fill: '#eef5f2' }, sc);
      el('rect', { x: -16, y: 6, width: 32, height: 18, fill: '#5d7f79' }, sc);
      el('rect', { x: -30, y: -26, width: 60, height: 28, rx: 3, fill: '#2e8a80' }, sc);
      const ws = el('g', { transform: 'translate(0,-40)' }, sc);
      el('circle', { r: 14, fill: '#fff', stroke: '#2e8a80', 'stroke-width': 3 }, ws);
      el('path', { d: 'M-6 7 L3 -2 M1 -4 a5 5 0 1 1 3 6 Z', stroke: DARK, 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, ws);
      HOUSES.forEach(([x, y], i) => house(cam, x, y, i));
      // clock tower (block 1)
      const ct = el('g', { transform: 'translate(420,370)' }, cam);
      el('rect', { x: -20, y: -66, width: 52, height: 92, rx: 4, fill: '#0f3b3a', opacity: .13 }, ct);
      el('rect', { x: -24, y: -60, width: 48, height: 80, fill: '#efe5cf' }, ct);
      el('rect', { x: -24, y: 10, width: 48, height: 10, fill: '#d9cbaa' }, ct);
      el('path', { d: 'M-30 -60 L0 -92 L30 -60 Z', fill: '#d9684a' }, ct);
      el('circle', { cy: -36, r: 17, fill: '#fff', stroke: DARK, 'stroke-width': 2.5 }, ct);
      for (let j = 0; j < 2; j++) rings.push(el('circle', { cy: -36, r: 20, fill: 'none', stroke: ACC, 'stroke-width': 2.5, opacity: 0 }, ct));
      hands = [el('line', { x1: 0, y1: -36, x2: 0, y2: -45, stroke: DARK, 'stroke-width': 3, 'stroke-linecap': 'round' }, ct),
        el('line', { x1: 0, y1: -36, x2: 0, y2: -50, stroke: ACC, 'stroke-width': 2, 'stroke-linecap': 'round' }, ct)];
      tx(ct, 0, 44, 'daily 06:00', { 'text-anchor': 'middle', fill: DARK });
      // FCM tower (block 4)
      const ft = el('g', {}, cam);
      el('ellipse', { cx: 708, cy: 600, rx: 34, ry: 12, fill: '#0f3b3a', opacity: .16 }, ft);
      el('rect', { x: 680, y: 580, width: 40, height: 18, rx: 3, fill: '#2e8a80' }, ft);
      el('path', { d: 'M690 582 L700 512 L710 582 Z M692 560 H708 M695 540 H705', fill: '#9fd6cb', stroke: DARK, 'stroke-width': 2.5 }, ft);
      for (let j = 0; j < 3; j++) tRings.push(el('circle', { cx: TOWER[0], cy: TOWER[1], r: 10, fill: 'none', stroke: ACC, 'stroke-width': 3, opacity: 0 }, ft));
      tLight = el('circle', { cx: TOWER[0], cy: TOWER[1], r: 8, fill: ACC }, ft);
      el('rect', { x: 676, y: 612, width: 48, height: 22, rx: 5, fill: ACC }, ft);
      tx(ft, 700, 628, 'FCM', { 'text-anchor': 'middle', fill: '#fff', 'font-weight': 600 });
      [500, 500, 240].forEach((n, b) => {
        const r = el('g', { transform: `translate(750,${508 + b * 38})` }, cam);
        el('rect', { width: 140, height: 28, rx: 8, fill: '#fff', opacity: .85, stroke: '#b3d8c4' }, r);
        const bar = el('rect', { width: 0, height: 28, rx: 8, fill: '#ffd9c9' }, r);
        const t = tx(r, 10, 19, `batch ${b + 1} · ${n}`, { fill: DARK });
        bRows.push({ g: r, bar, t, n });
      });
      bNote = tx(cam, 752, 640, '⌈1,240 / 500⌉ = 3', { fill: '#c4461f', 'font-weight': 600, opacity: 0 });
      dead = el('g', { transform: `translate(${HOUSES[DEAD][0]},${HOUSES[DEAD][1]})`, opacity: 0 }, cam);
      el('circle', { cx: 20, cy: -30, r: 11, fill: '#c23b3b' }, dead);
      el('path', { d: 'M15 -35 L25 -25 M25 -35 L15 -25', stroke: '#fff', 'stroke-width': 2.5 }, dead);
      tx(dead, -10, 50, 'dead token removed', { 'text-anchor': 'middle', fill: '#a12d2d' });
      // Kafka sorting house: 6 partition lanes
      const kf = el('g', {}, cam);
      el('rect', { x: 1008, y: 160, width: 310, height: 270, rx: 16, fill: '#0f3b3a', opacity: .16 }, kf);
      el('rect', { x: 1000, y: 150, width: 310, height: 270, rx: 16, fill: 'url(#fcmKafka)' }, kf);
      el('rect', { x: 1000, y: 150, width: 310, height: 46, rx: 16, fill: '#174b47' }, kf);
      tx(kf, 1020, 179, 'KAFKA · topic rides', { fill: '#e6fff8', 'font-size': 15, 'font-weight': 600 });
      for (let j = 0; j < 3; j++) lights.push(el('circle', { cx: 1250 + j * 16, cy: 173, r: 4, fill: '#7cf0c9' }, kf));
      for (let i = 0; i < 6; i++) {
        el('rect', { x: 1015, y: ly(i) - 12, width: 282, height: 24, rx: 6, fill: '#123d3a' }, kf);
        belts.push(el('line', { x1: 1060, x2: 1290, y1: ly(i), y2: ly(i), stroke: '#2f7d75', 'stroke-width': 18, 'stroke-dasharray': '3 9' }, kf));
        tx(kf, 1022, ly(i) + 5, 'p' + i, { fill: '#9fe3d3', id: 'fcmP' + i });
      }
      // offset / status panel and the rider-state cabinet
      panel = el('g', { opacity: 0 }, cam);
      el('rect', { x: 1030, y: 432, width: 222, height: 66, rx: 10, fill: '#fff', stroke: '#b3d8c4', filter: 'url(#fcmSh)' }, panel);
      pl1 = tx(panel, 1044, 456, '', { fill: '#41665f' });
      pl2 = tx(panel, 1044, 484, '', { 'font-size': 17, 'font-weight': 600, fill: '#c4461f', 'font-family': SANS });
      cab = el('g', { opacity: 0 }, cam);
      el('rect', { x: 1030, y: 510, width: 222, height: 170, rx: 10, fill: '#f8fcfa', stroke: '#9cc9b6', 'stroke-width': 2, filter: 'url(#fcmSh)' }, cab);
      el('rect', { x: 1030, y: 510, width: 222, height: 30, rx: 10, fill: '#2e8a80' }, cab);
      tx(cab, 1044, 530, 'rider state', { fill: '#fff', 'font-size': 14, 'font-weight': 600 });
      BIKES.forEach((b, i) => {
        const y = 546 + i * 21, bg = el('rect', { x: 1038, y, width: 206, height: 19, rx: 4, fill: '#e6f3ee' }, cab);
        el('circle', { cx: 1048, cy: y + 9.5, r: 4, fill: b.col }, cab);
        tx(cab, 1058, y + 14, `#${String(b.id).padStart(4, '0')} ${b.km}km ${b.d}d`, { fill: DARK });
        const due = tx(cab, 1238, y + 14, 'due', { 'text-anchor': 'end', fill: '#8a5200', 'font-weight': 600, opacity: 0 });
        rows.push({ bg, due });
      });
      scan = el('rect', { x: 1034, y: 540, width: 214, height: 18, fill: 'url(#fcmScan)', opacity: 0 }, cab);
      // robot arm
      arm = el('g', { opacity: 0 }, cam);
      el('circle', { cx: 1322, cy: 500, r: 20, fill: '#174b47' }, arm);
      armA = el('line', { stroke: '#f5c15a', 'stroke-width': 12, 'stroke-linecap': 'round' }, arm);
      armB = el('line', { stroke: '#f2a93b', 'stroke-width': 9, 'stroke-linecap': 'round' }, arm);
      armE = el('circle', { r: 8, fill: DARK }, arm);
      grip = el('g', {}, arm);
      el('path', { d: 'M-10 -2 V8 M10 -2 V8 M-10 -2 H10', stroke: DARK, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, grip);
      carry = el('rect', { x: -10, y: 2, width: 20, height: 14, rx: 2, fill: '#fff', 'stroke-width': 3 }, grip);
      tx(arm, 1350, 505, 'consumer fn', { fill: DARK, opacity: 0, id: 'fcmArmL' });
      // envelopes
      for (let k = 0; k < E; k++) {
        const b = BIKES[k % 6], g = el('g', { opacity: 0 }, cam);
        el('rect', { x: -10, y: -7, width: 20, height: 14, rx: 2, fill: '#fff', stroke: b.col, 'stroke-width': k % 6 ? 2 : 3 }, g);
        el('path', { d: 'M-10 -7 L0 1 L10 -7', fill: 'none', stroke: b.col, 'stroke-width': 1.5 }, g);
        let lab = null;
        if (k === 0 || k === 7) {
          lab = el('g', {}, g);
          el('rect', { x: 14, y: -11, width: 98, height: 22, rx: 11, fill: DARK }, lab);
          tx(lab, 63, 4, k ? 'odo.update' : 'ride.ended', { 'text-anchor': 'middle', fill: '#e6fff8' });
        }
        envs.push({ g, b, lab });
      }
      // bikes and their odometer tags
      BIKES.forEach(b => {
        const g = el('g', {}, cam);
        el('ellipse', { cx: 3, cy: 6, rx: 22, ry: 7, fill: '#0f3b3a', opacity: .16 }, g);
        el('ellipse', { cx: -13, rx: 7, ry: 3.5, fill: '#23302f' }, g); el('ellipse', { cx: 13, rx: 7, ry: 3.5, fill: '#23302f' }, g);
        el('line', { x1: -13, x2: 15, stroke: b.col, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
        el('rect', { x: -6, y: -3, width: 10, height: 6, rx: 1.5, fill: '#2b3a39' }, g);
        el('ellipse', { cx: -2, rx: 6, ry: 9, fill: b.col, opacity: .85 }, g);
        el('circle', { cx: 1, r: 5.5, fill: '#fff', stroke: b.col, 'stroke-width': 2 }, g);
        bikes.push(g);
        const tg = el('g', {}, cam);
        const bg = el('rect', { x: -60, y: -12, width: 120, height: 22, rx: 11, fill: '#fff', stroke: b.col, 'stroke-width': 1.5 }, tg);
        const t = tx(tg, 0, 4, '', { 'text-anchor': 'middle', fill: DARK });
        tags.push({ g: tg, bg, t });
      });
      // pulses that FCM beams out, one per house
      HOUSES.forEach(() => pulses.push(el('rect', { x: -7, y: -5, width: 14, height: 10, rx: 2, fill: ACC, stroke: '#fff', 'stroke-width': 1.5, opacity: 0 }, cam)));
      // drifting clouds with soft shadows
      for (let i = 0; i < 3; i++) {
        const cg = el('g', {}, cam);
        [[40, 60, .07, '#0f3b3a'], [0, 0, .75, '#fff']].forEach(([dx, dy, o, fl]) => {
          const s = el('g', { transform: `translate(${dx},${dy})`, opacity: o }, cg);
          [[0, 0, 60, 22], [-40, 8, 40, 16], [42, 6, 44, 18]].forEach(([x, y, rx, ry]) => el('ellipse', { cx: x, cy: y, rx, ry, fill: fl }, s));
        });
        clouds.push(cg);
      }
      // phone close-up overlay (screen space)
      ov = el('g', { opacity: 0 }, svg);
      ovBg = el('rect', { width: 1600, height: 900, fill: '#eaf7f1', opacity: .8 }, ov);
      phone(ov, 520, 'svc'); phone(ov, 800, 'ride');
      const p3 = phone(ov, 1080, 'svc'); card3 = p3.main;
      book = el('g', { opacity: 0 }, p3.inner);
      tx(book, 1005, 340, 'Book service', { 'font-family': SANS, 'font-size': 18, 'font-weight': 600, fill: DARK });
      tx(book, 1005, 362, '#4127 · 520 km', { fill: '#41665f' });
      ['Sat 10:00', 'Sat 14:30', 'Sun 11:00'].forEach((s, i) => {
        el('rect', { x: 1005, y: 386 + i * 44, width: 150, height: 34, rx: 17, fill: i ? '#fff' : TEAL, stroke: TEAL, 'stroke-width': 1.5 }, book);
        tx(book, 1080, 408 + i * 44, s, { 'text-anchor': 'middle', fill: i ? DARK : '#fff' });
      });
      el('rect', { x: 1005, y: 550, width: 150, height: 40, rx: 12, fill: '#c4461f' }, book);
      tx(book, 1080, 575, 'Confirm', { 'text-anchor': 'middle', fill: '#fff', 'font-family': SANS, 'font-size': 16, 'font-weight': 600 });
      finger = el('g', { opacity: 0 }, ov);
      fRing = el('circle', { cx: 1080, cy: 352, r: 14, fill: 'none', stroke: ACC, 'stroke-width': 3 }, finger);
      el('circle', { cx: 1080, cy: 352, r: 13, fill: '#0f3b3a', opacity: .35 }, finger);
    },
    update(p, t, info) {
      const c = info.chapter, L = info.local, R = info.reduced, T = R ? 0 : t;
      // camera
      const from = c ? CAM[c - 1] : CAM0, to = CAM[c], k = c ? ease(clamp(L * 2.2)) : ease(L);
      const cx = lerp(from[0], to[0], k), cy = lerp(from[1], to[1], k), s = lerp(from[2], to[2], k);
      cam.setAttribute('transform', `translate(800 450) scale(${s}) translate(${-cx} ${-cy})`);
      clouds.forEach((g, i) => g.setAttribute('transform', `translate(${(i * 700 + 200 + T * (10 + i * 4)) % 2200 - 300},${[160, 610, 380][i]})`));
      lights.forEach((l, i) => l.setAttribute('opacity', R ? .8 : .35 + .6 * (Math.sin(T * 3 + i * 1.7) > 0)));
      belts.forEach(b => b.setAttribute('stroke-dashoffset', -T * 30));
      tLight.setAttribute('opacity', R ? 1 : .5 + .5 * (Math.sin(T * 4) > 0));
      // scan threshold for cabinet row i (chapter 3) and the matching bike badge
      const thr = i => .1 + .6 * (i * 21 + 10) / 130, scanned = i => c > 2 || (c === 2 && L > thr(i));
      // bikes
      BIKES.forEach((b, i) => {
        const [x, y, a] = bikePos(b, T);
        bikes[i].setAttribute('transform', `translate(${x},${y}) rotate(${a})`);
        const tg = tags[i];
        tg.g.setAttribute('transform', `translate(${x},${y + (i % 2 ? 30 : -30)})`);
        let s, due = b.due && scanned(i);
        if (c < 2) s = `#${String(b.id).padStart(4, '0')} · ${c === 0 ? b.km - 9 + Math.floor(9 * clamp(L * 1.2)) : b.km} km`;
        else if (!scanned(i)) s = `#${String(b.id).padStart(4, '0')} · ${b.km} km`;
        else s = b.due ? (b.km >= 500 ? `due · ${b.km} km` : `due · ${b.d} days`) : `ok · ${b.km} km`;
        tg.t.textContent = s;
        tg.bg.setAttribute('fill', due ? AMB : '#fff');
        tg.g.setAttribute('opacity', c === 4 ? 0 : (c >= 2 && scanned(i) && !b.due ? .6 : 1));
      });
      // envelopes: bike -> partition lane (same rider, same lane) -> end of lane
      const envOn = c === 0 ? clamp(L * 5) : c === 1 ? 1 : c === 2 ? 1 - clamp(L * 5) : 0;
      envs.forEach((e, k) => {
        if (!envOn) return e.g.setAttribute('opacity', 0);
        const f = R ? k / E : ((T / 6) + k / E) % 1, lane = LANE[k % 6], yL = ly(lane);
        let x, y, o = 1;
        if (f < .35) {
          const q = f / .35, [bx, by] = bikePos(e.b, T - f * 6);
          x = lerp(bx, 1066, ease(q)); y = lerp(by, yL, ease(q)) - Math.sin(q * Math.PI) * 90;
        } else if (f < .8) { x = lerp(1066, 1262, (f - .35) / .45); y = yL; }
        else { x = 1262; y = yL; o = 1 - (f - .8) / .2; }
        e.g.setAttribute('transform', `translate(${x},${y})`);
        e.g.setAttribute('opacity', o * envOn);
        if (e.lab) e.lab.setAttribute('opacity', c === 0 && f < .5 ? 1 : 0);
      });
      for (let i = 0; i < 6; i++) {
        const pl = document.getElementById('fcmP' + i);
        if (pl) pl.setAttribute('fill', c === 0 && i === 3 ? '#ffb199' : '#9fe3d3');
      }
      // panel text per chapter
      panel.setAttribute('opacity', c === 3 ? 1 - clamp(L * 5) : c === 4 ? 0 : c === 0 ? clamp((L - .3) * 4) : 1);
      if (c === 0) { pl1.textContent = 'hash(rider) mod 6'; pl2.textContent = '#4127 → p3, always'; }
      if (c === 1) { const cm = 18204 - Math.round(24 * (1 - ease(clamp(L * 1.4)))); pl1.textContent = `committed ${fmt(cm)}/18,240`; pl2.textContent = `lag ${18240 - cm} events`; }
      if (c === 2) { pl1.textContent = '≥ 500 km or ≥ 90 days'; pl2.textContent = `${fmt(Math.round(1240 * ease(clamp((L - .15) / .7))))} riders due`; }
      cab.setAttribute('opacity', c === 0 ? clamp((L - .5) * 3) * .9 : c === 3 ? 1 - clamp(L * 5) : c === 4 ? 0 : 1);
      bNote.setAttribute('opacity', c === 3 ? clamp(L * 4) : 0);
      // robot arm
      arm.setAttribute('opacity', c === 1 ? clamp(L * 4) : c === 2 ? 1 - clamp(L * 5) : 0);
      document.getElementById('fcmArmL').setAttribute('opacity', c === 1 ? 1 : 0);
      const g = R ? .45 : (T / 1.6) % 1, lane = R ? 2 : Math.floor(T / 1.6) % 6, D = [1226, 522], LE = [1262, ly(lane)];
      let q = g < .4 ? ease(g / .4) : g < .5 ? 1 : g < .9 ? 1 - ease((g - .5) / .4) : 0;
      const gx = lerp(D[0], LE[0], q), gy = lerp(D[1], LE[1], q), B = [1322, 500], A = 150;
      const dx = gx - B[0], dy = gy - B[1], d = Math.min(Math.hypot(dx, dy), 2 * A - 1), a0 = Math.atan2(dy, dx), ac = Math.acos(d / (2 * A));
      const an = Math.cos(a0 + ac) > Math.cos(a0 - ac) ? a0 + ac : a0 - ac; // bend the elbow outward, away from the panel
      const ex = B[0] + Math.cos(an) * A, ey = B[1] + Math.sin(an) * A;
      armA.setAttribute('x1', B[0]); armA.setAttribute('y1', B[1]); armA.setAttribute('x2', ex); armA.setAttribute('y2', ey);
      armB.setAttribute('x1', ex); armB.setAttribute('y1', ey); armB.setAttribute('x2', gx); armB.setAttribute('y2', gy);
      armE.setAttribute('cx', ex); armE.setAttribute('cy', ey);
      grip.setAttribute('transform', `translate(${gx},${gy})`);
      carry.setAttribute('opacity', g > .42 && g < .92 ? 1 : 0);
      carry.setAttribute('stroke', BIKES[LANE_BIKE[lane]].col);
      rows.forEach((r, i) => {
        const hit = c === 1 && g > .9 && LANE_BIKE[lane] === i, due = BIKES[i].due && scanned(i);
        r.bg.setAttribute('fill', due ? '#ffe2b0' : hit ? '#c6efe2' : '#e6f3ee');
        r.due.setAttribute('opacity', due ? 1 : 0);
      });
      scan.setAttribute('opacity', c === 2 && L > .06 && L < .75 ? 1 : 0);
      scan.setAttribute('y', 528 + clamp((L - .1) / .6) * 130);
      // clock tower strikes in chapter 3
      const ck = c === 2 ? ease(clamp(L / .3)) : 0;
      hands[0].setAttribute('transform', `rotate(${c === 2 ? lerp(300, 180, ck) : c > 2 ? 180 : 300} 0 -36)`);
      hands[1].setAttribute('transform', `rotate(${c === 2 ? lerp(60, 720, ck) : c > 2 ? 0 : 60} 0 -36)`);
      rings.forEach((r, j) => {
        const f = R ? .4 : (T * .8 + j / 2) % 1;
        r.setAttribute('r', 18 + f * 50); r.setAttribute('opacity', c === 2 ? (1 - f) * .7 : 0);
      });
      // FCM fan out: 3 batches
      const pr = b => c > 3 ? 1 : c < 3 ? 0 : clamp((L * 1.15 - .05 - b * .3) / .28);
      bRows.forEach((r, b) => {
        r.g.setAttribute('opacity', c === 3 ? 1 : c > 3 ? .9 : 0);
        r.bar.setAttribute('width', 140 * pr(b));
        r.t.textContent = `batch ${b + 1} · ${r.n}` + (pr(b) >= 1 ? ' ✓' : '');
      });
      tRings.forEach((r, j) => {
        const f = R ? .5 : (T * .7 + j / 3) % 1, on = c === 3 && L > .03 && L < .95;
        r.setAttribute('r', 10 + f * 110); r.setAttribute('opacity', on ? (1 - f) * .6 : 0);
      });
      HOUSES.forEach(([hx, hy], h) => {
        const b = Math.min(2, Math.floor(h / 4)), qh = clamp(pr(b) * 1.4 - (h % 4) * .1), hs = houses[h], ok = h !== DEAD;
        const pu = pulses[h], fly = c === 3 && qh > 0 && qh < 1;
        pu.setAttribute('opacity', fly ? 1 : 0);
        if (fly) pu.setAttribute('transform', `translate(${lerp(TOWER[0], hx, qh)},${lerp(TOWER[1], hy - 14, qh) - Math.sin(qh * Math.PI) * 70})`);
        const lit = qh >= 1 && ok;
        hs.win.forEach(w => w.setAttribute('fill', lit ? '#ffd36b' : '#bfe3e0'));
        hs.bell.setAttribute('opacity', lit && c === 3 ? 1 : 0);
        const pf = R ? .5 : (T * 1.2 + h * .13) % 1;
        hs.ping.setAttribute('r', 16 + pf * 22); hs.ping.setAttribute('opacity', lit && c === 3 ? (1 - pf) * .7 : 0);
      });
      dead.setAttribute('opacity', c === 3 && pr(1) * 1.4 - .3 >= 1 ? 1 : 0);
      // phones
      const ovA = c === 4 ? clamp((L - .04) * 5) : 0;
      ov.setAttribute('opacity', ovA ? 1 : 0); ovBg.setAttribute('opacity', .8 * ovA);
      phones.forEach((ph, i) => {
        const a = c === 4 ? clamp((L - .08 - i * .1) * 5) : 0, buzz = !R && a >= 1 && (t % 1.4) < .45 && !(i === 2 && L > .6);
        ph.g.setAttribute('opacity', a);
        ph.inner.setAttribute('transform', `translate(${buzz ? Math.sin(t * 80) * 3 : 0},${(1 - a) * 40})`);
      });
      waves.forEach((w, i) => w.setAttribute('transform', `translate(0,500) scale(1,${R ? 1 : .55 + .45 * Math.abs(Math.sin(t * (i === 1 ? 3 : 6) + i))})`));
      const fa = c === 4 ? clamp((L - .5) * 8) * (1 - clamp((L - .68) * 8)) : 0;
      finger.setAttribute('opacity', fa);
      fRing.setAttribute('r', 14 + clamp((L - .56) / .1) * 18);
      const bk = c === 4 ? clamp((L - .66) * 8) : 0;
      book.setAttribute('opacity', bk); card3.setAttribute('opacity', 1 - bk);
    }
  };
})();
