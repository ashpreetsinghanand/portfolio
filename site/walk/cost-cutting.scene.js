// Cost cutting as a plumbing blueprint where water is money: two source tanks feed pipes into a glass tank called "the bill".
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const seg = (v, a, b) => ease(clamp((v - a) / (b - a)));
  const F = 'JetBrains Mono, monospace', G = 'Space Grotesk, sans-serif';
  const LINE = '#d6ecff', CY = '#6fd3ff', AMB = '#ffb547', LEAK = '#ff8a65', OK = '#7ee0a5', PIPE = '#0f3a68';
  const T = (p, s, x, y, size, a = {}) => { const n = el('text', Object.assign({ x, y, fill: LINE, 'font-family': F, 'font-size': size }, a), p); n.textContent = s; return n; };
  const op = (n, v) => n.setAttribute('opacity', v);
  const BX = 1110, BW = 190, BT = 200, BB = 720; // the bill tank
  const LEVEL = [0.86, 0.75, 0.65, 0.57, 0.5, 0.36];
  const CAM = [[800, 450, 1], [805, 420, 1.03], [805, 430, 1.03], [805, 465, 1.03], [805, 485, 1.03], [805, 450, 1.02]]; // x stays centred so both tanks and the bill stay in frame
  let cam, P = {}, bill, wave, pours = [], bubbles = [], meters = [], leaks = [], mag, cards = [], cnt, landed;
  let loop, split, smallL, bigL, share, valve, valveBody, tube, tubeFill, ceil, ciThick, ciThin, ciCache, ciCnt, dial, needle, stamp, readout, sheet, lights = [];
  let reduced = false;

  function pipe(par, d, W, rev) {
    const g = el('g', {}, par), base = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    el('path', Object.assign({}, base, { stroke: 'rgba(0,10,30,.35)', 'stroke-width': W + 8, transform: 'translate(5,7)' }), g);
    el('path', Object.assign({}, base, { stroke: LINE, 'stroke-width': W + 5 }), g);
    el('path', Object.assign({}, base, { stroke: PIPE, 'stroke-width': W }), g);
    const w = el('path', Object.assign({}, base, { stroke: AMB, 'stroke-width': W * 0.6, 'stroke-dasharray': '12 10', opacity: .95 }), g);
    return { g, w, W, dir: rev ? -1 : 1 };
  }
  function flow(p, rate, t) {
    p.w.setAttribute('stroke-width', Math.max(0.01, p.W * 0.72 * Math.sqrt(rate)));
    op(p.w, rate > 0.03 ? 0.95 : 0);
    p.w.setAttribute('stroke-dashoffset', reduced ? 0 : (-t * 70 * p.dir) % 22);
  }
  function tank(par, x, y, w, h, label, lvl) {
    const g = el('g', {}, par);
    el('rect', { x: x + 6, y: y + 8, width: w, height: h, rx: 10, fill: 'rgba(0,10,30,.35)' }, g);
    el('rect', { x, y, width: w, height: h, rx: 10, fill: 'rgba(111,211,255,.07)', stroke: LINE, 'stroke-width': 3 }, g);
    el('rect', { x: x + 3, y: y + h * (1 - lvl), width: w - 6, height: h * lvl - 3, rx: 7, fill: 'url(#ccWater)' }, g);
    el('line', { x1: x + 12, x2: x + 12, y1: y + 14, y2: y + h - 14, stroke: '#fff', 'stroke-width': 3, opacity: .25, 'stroke-linecap': 'round' }, g);
    T(g, label, x + w / 2, y - 14, 17, { 'text-anchor': 'middle', 'font-family': G, 'font-weight': 600 });
    for (let i = 0; i < 4; i++) bubbles.push({ n: el('circle', { r: 2 + (i % 3), fill: '#fff', opacity: .5 }, g), x: x + 22 + i * (w - 40) / 3, y0: y + h - 8, y1: y + h * (1 - lvl) + 8, s: 0.25 + i * 0.07 });
    return g;
  }
  function meter(par, x, y, read) {
    const g = el('g', { opacity: 0 }, par);
    el('line', { x1: 0, x2: 0, y1: 0, y2: 22, stroke: LINE, 'stroke-width': 3 }, g);
    el('rect', { x: -12, y: 16, width: 24, height: 10, rx: 2, fill: LINE }, g);
    el('circle', { r: 19, fill: '#0b2c52', stroke: LINE, 'stroke-width': 3 }, g);
    for (let a = -120; a <= 120; a += 40) { const r = a * Math.PI / 180; el('line', { x1: Math.sin(r) * 13, y1: -Math.cos(r) * 13, x2: Math.sin(r) * 16, y2: -Math.cos(r) * 16, stroke: CY, 'stroke-width': 1.5 }, g); }
    const nd = el('line', { x1: 0, y1: 0, x2: 0, y2: -13, stroke: AMB, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, g);
    lights.push(el('circle', { cx: 14, cy: -14, r: 3.5, fill: OK }, g));
    const r = T(g, read, 0, -30, 14, { 'text-anchor': 'middle', fill: AMB });
    meters.push({ g, x, y, nd, r });
  }
  function card(par, x, y, w, h, lines) {
    const g = el('g', { opacity: 0 }, par);
    el('rect', { x: x + 4, y: y + 6, width: w, height: h, rx: 8, fill: 'rgba(0,10,30,.4)' }, g);
    el('rect', { x, y, width: w, height: h, rx: 8, fill: 'rgba(9,34,66,.92)', stroke: CY, 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }, g);
    const ts = lines.map((s, i) => T(g, s, x + 14, y + 25 + i * 22, i ? 14 : 16, { fill: i ? LINE : AMB }));
    cards.push(g);
    return ts;
  }

  return {
    theme: { rail: '#eef3f8', ink: '#0f2340', muted: '#4a5d78', accent: '#b45309', stage: '#0b2c52', card: 'rgba(255,255,255,.72)', line: 'rgba(15,35,64,.16)', slabel: '#9cc7ef', stitle: '#ffffff' },
    init(svg) {
      const defs = el('defs', {}, svg);
      const bg = el('radialGradient', { id: 'ccBg', cx: .5, cy: .45, r: .75 }, defs);
      el('stop', { offset: 0, 'stop-color': '#13457c' }, bg); el('stop', { offset: 1, 'stop-color': '#071d38' }, bg);
      const wg = el('linearGradient', { id: 'ccWater', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
      el('stop', { offset: 0, 'stop-color': '#ffc768', 'stop-opacity': .85 }, wg); el('stop', { offset: 1, 'stop-color': '#d9822b', 'stop-opacity': .75 }, wg);
      const gl = el('linearGradient', { id: 'ccGlass', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
      el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': .14 }, gl); el('stop', { offset: .3, 'stop-color': '#fff', 'stop-opacity': .02 }, gl); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': .08 }, gl);
      const sm = el('pattern', { id: 'ccGrid', width: 40, height: 40, patternUnits: 'userSpaceOnUse' }, defs);
      el('path', { d: 'M40 0H0V40', fill: 'none', stroke: '#8fc2ff', 'stroke-width': .6, opacity: .16 }, sm);
      const big = el('pattern', { id: 'ccGrid2', width: 200, height: 200, patternUnits: 'userSpaceOnUse' }, defs);
      el('path', { d: 'M200 0H0V200', fill: 'none', stroke: '#8fc2ff', 'stroke-width': 1.2, opacity: .2 }, big);
      const glow = el('filter', { id: 'ccGlow', x: -.5, y: -.5, width: 2, height: 2 }, defs);
      el('feGaussianBlur', { stdDeviation: 6 }, glow);

      el('rect', { width: 1600, height: 900, fill: 'url(#ccBg)' }, svg);
      el('rect', { width: 1600, height: 900, fill: 'url(#ccGrid)' }, svg);
      el('rect', { width: 1600, height: 900, fill: 'url(#ccGrid2)' }, svg);
      el('rect', { x: 250, y: 120, width: 1100, height: 740, fill: 'none', stroke: LINE, 'stroke-width': 1.5, opacity: .25 }, svg);
      // title block, like a drawing sheet
      const tb = el('g', { opacity: .7 }, svg);
      el('rect', { x: 1040, y: 790, width: 300, height: 58, fill: 'rgba(7,29,56,.6)', stroke: LINE, 'stroke-width': 1.2 }, tb);
      el('line', { x1: 1040, x2: 1340, y1: 818, y2: 818, stroke: LINE, 'stroke-width': 1 }, tb);
      T(tb, 'DWG · MONEY PLUMBING', 1052, 810, 13, { fill: CY });
      sheet = T(tb, 'SHEET 1/6 · MEASURE', 1052, 838, 13);

      cam = el('g', {}, svg);
      // sources and the bill
      tank(cam, 290, 220, 110, 150, 'LLM calls', .72);
      tank(cam, 290, 590, 110, 140, 'CI builds', .7);
      // pipes (drawn before the bill so they tuck under its wall)
      P.agentA = pipe(cam, 'M450 300 V470 H700', 10);
      P.agentB = pipe(cam, 'M700 470 H1112', 10);
      P.mainA = pipe(cam, 'M400 300 H690', 14);
      P.mainB = pipe(cam, 'M690 300 H830', 14);
      P.straight = pipe(cam, 'M830 300 H1112', 14);
      split = el('g', { opacity: 0 }, cam);
      P.small = pipe(split, 'M830 300 C870 300 860 240 900 240 H1112', 8);
      P.big = pipe(split, 'M830 300 C870 300 860 370 900 370 H1112', 18);
      el('circle', { cx: 830, cy: 300, r: 17, fill: PIPE, stroke: LINE, 'stroke-width': 3 }, split);
      el('path', { d: 'M820 290 L840 310 M840 290 L820 310', stroke: AMB, 'stroke-width': 3 }, split);
      el('line', { x1: 830, x2: 830, y1: 283, y2: 262, stroke: LINE, 'stroke-width': 3 }, split);
      el('rect', { x: 814, y: 254, width: 32, height: 8, rx: 3, fill: LINE }, split);
      T(split, 'small model', 950, 226, 14, { fill: CY });
      T(split, 'big model', 950, 352, 14, { fill: CY });
      // prompt cache loop
      loop = el('g', { opacity: 0 }, cam);
      P.up = pipe(loop, 'M690 300 V214', 9);
      P.down = pipe(loop, 'M610 214 V300', 9);
      el('rect', { x: 586, y: 152, width: 128, height: 62, rx: 10, fill: 'rgba(111,211,255,.1)', stroke: LINE, 'stroke-width': 3 }, loop);
      el('rect', { x: 589, y: 176, width: 122, height: 35, rx: 7, fill: 'url(#ccWater)' }, loop);
      T(loop, 'prompt cache', 650, 143, 14, { 'text-anchor': 'middle', fill: CY });
      el('path', { d: 'M650 186 m-10 0 a10 10 0 1 1 4 8 M640 186 l-4 -6 M640 186 l6 -3', fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, loop);
      // CI: thick Windows pipe swapped for a thin Linux spot pipe with a layer cache
      ciThick = el('g', {}, cam);
      P.ciW = pipe(ciThick, 'M400 660 H1112', 30);
      T(ciThick, 'Windows · on-demand', 470, 706, 14, { fill: CY });
      ciThin = el('g', { opacity: 0 }, cam);
      P.ciL = pipe(ciThin, 'M400 660 H1112', 10);
      T(ciThin, 'Linux · spot', 470, 696, 14, { fill: CY });
      ciCache = el('g', { opacity: 0 }, cam);
      P.ciC = pipe(ciCache, 'M785 618 V658', 7, true);
      el('rect', { x: 740, y: 560, width: 90, height: 58, rx: 8, fill: 'rgba(111,211,255,.1)', stroke: LINE, 'stroke-width': 3 }, ciCache);
      el('rect', { x: 743, y: 578, width: 84, height: 37, rx: 6, fill: 'rgba(111,211,255,.45)' }, ciCache);
      T(ciCache, 'layer cache', 785, 550, 14, { 'text-anchor': 'middle', fill: CY });
      // AI agent label, cap tube and relief valve
      T(cam, 'AI agent', 470, 502, 14, { fill: CY });
      tube = el('g', { opacity: 0 }, cam);
      el('rect', { x: 627, y: 380, width: 28, height: 82, rx: 6, fill: 'rgba(111,211,255,.08)', stroke: LINE, 'stroke-width': 2.5 }, tube);
      tubeFill = el('rect', { x: 630, y: 458, width: 22, height: 0, rx: 4, fill: 'url(#ccWater)' }, tube);
      ceil = el('line', { x1: 604, x2: 678, y1: 396, y2: 396, stroke: LEAK, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, tube);
      T(tube, '$40/day', 598, 401, 14, { 'text-anchor': 'end', fill: LEAK });
      valve = el('g', { transform: 'translate(700,470)', opacity: 0 }, cam);
      valveBody = el('path', { d: 'M-16 -12 L16 12 V-12 L-16 12 Z', fill: PIPE, stroke: LINE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, valve);
      el('path', { d: 'M0 -12 V-22 M-6 -24 l12 -4 M-6 -30 l12 -4 M-6 -36 l12 -4', stroke: LINE, 'stroke-width': 2.2, fill: 'none' }, valve);

      // the bill
      bill = el('g', {}, cam);
      el('rect', { x: BX + 8, y: BT + 10, width: BW, height: BB - BT, rx: 14, fill: 'rgba(0,10,30,.4)' }, bill);
      el('rect', { x: BX, y: BT, width: BW, height: BB - BT, rx: 14, fill: 'rgba(111,211,255,.06)' }, bill);
      for (let i = 0; i < 5; i++) pours.push(el('rect', { x: BX + 2, width: 4, fill: AMB, opacity: 0 }, bill));
      P.water = el('rect', { x: BX + 3, width: BW - 6, rx: 10, fill: 'url(#ccWater)' }, bill);
      wave = el('path', { fill: '#ffd58a', opacity: .9 }, bill);
      el('rect', { x: BX, y: BT, width: BW, height: BB - BT, rx: 14, fill: 'url(#ccGlass)', stroke: LINE, 'stroke-width': 3.5 }, bill);
      for (let y = BT + 40; y < BB; y += 52) el('line', { x1: BX + BW, x2: BX + BW + (y % 104 ? 8 : 14), y1: y, y2: y, stroke: LINE, 'stroke-width': 2 }, bill);
      for (let i = 0; i < 6; i++) bubbles.push({ n: el('circle', { r: 2 + (i % 3), fill: '#fff', opacity: .5 }, bill), x: BX + 24 + i * 28, y0: BB - 10, y1: 0, s: 0.18 + i * 0.05, bill: true });
      T(bill, 'the bill', BX + BW / 2, BT - 16, 18, { 'text-anchor': 'middle', 'font-family': G, 'font-weight': 600 });
      readout = T(bill, '', BX + BW / 2, 0, 16, { 'text-anchor': 'middle', fill: '#0b2c52', 'font-weight': 600, opacity: 0 });

      // chapter 1: meters, leaks, magnifier and a findings counter
      meter(cam, 520, 268, '$720/d'); meter(cam, 560, 438, '$62/d'); meter(cam, 540, 626, '$0.18/push');
      [[565, 300], [780, 300], [610, 470], [940, 470], [660, 660], [990, 660]].forEach(([x, y], i) => {
        const r = [300, 470, 660].indexOf(y), k = (r + (r % 2 ? (1050 - x) / 620 : (x - 430) / 620)) / 3;
        const g = el('g', { transform: `translate(${x},${y})` }, cam);
        const drop = el('path', { d: 'M0 0 q-5 8 0 11 q5 -3 0 -11 Z', fill: AMB }, g);
        const mk = el('g', { opacity: 0 }, g);
        el('circle', { r: 20, fill: 'none', stroke: LEAK, 'stroke-width': 2.5, filter: 'url(#ccGlow)' }, mk);
        el('circle', { r: 20, fill: 'none', stroke: LEAK, 'stroke-width': 2.5 }, mk);
        T(mk, '!', 0, -26, 16, { 'text-anchor': 'middle', fill: LEAK, 'font-weight': 600 });
        leaks.push({ drop, mk, k, off: i * 0.37, y0: i % 3 ? 14 : 18 });
      });
      mag = el('g', { opacity: 0 }, cam);
      el('line', { x1: 22, y1: 22, x2: 46, y2: 46, stroke: LINE, 'stroke-width': 7, 'stroke-linecap': 'round' }, mag);
      el('circle', { r: 30, fill: 'rgba(111,211,255,.16)', stroke: LINE, 'stroke-width': 4 }, mag);
      el('path', { d: 'M-18 -8 a20 20 0 0 1 12 -12', stroke: '#fff', 'stroke-width': 3, fill: 'none', opacity: .7 }, mag);
      cnt = card(cam, 700, 530, 300, 68, ['0 findings · ~$0/mo', 'ranked by saving ÷ effort']);
      landed = cnt[1];
      // per-chapter callouts
      card(cam, 750, 140, 300, 68, ['−75% on every repeat', 'billed ≈ new + 0.1 × cached']);
      share = card(cam, 880, 392, 230, 68, ['overflow 98.5%', 'cheap calls spill to big']);
      card(cam, 600, 512, 290, 68, ['$1,850 → ≤$1,200/mo', 'cap: 30 × $40 a day']);
      ciCnt = card(cam, 850, 552, 240, 68, ['$0.18 / push', 'warm caches, spot Linux']);
      const conf = card(cam, 466, 522, 250, 68, ['$31/day → $21/day', 'same traffic, real bill']);
      // chapter 6: dial and stamp
      dial = el('g', { transform: 'translate(930,558)', opacity: 0 }, cam);
      el('circle', { r: 56, fill: '#0b2c52', stroke: LINE, 'stroke-width': 3 }, dial);
      el('path', { d: 'M-38 18 A42 42 0 1 1 38 18', fill: 'none', stroke: CY, 'stroke-width': 2, 'stroke-dasharray': '2 6' }, dial);
      needle = el('line', { x1: 0, y1: 0, x2: 0, y2: -36, stroke: AMB, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, dial);
      el('circle', { r: 5, fill: LINE }, dial);
      T(dial, '−$10/day', 0, 30, 14, { 'text-anchor': 'middle', fill: OK, 'font-weight': 600 });
      stamp = el('g', { opacity: 0 }, cam);
      const st = el('g', { transform: 'rotate(-10)' }, stamp);
      el('rect', { x: -92, y: -34, width: 184, height: 68, rx: 8, fill: 'rgba(7,29,56,.75)', stroke: OK, 'stroke-width': 4 }, st);
      el('path', { d: 'M-76 0 l12 13 l22 -26', fill: 'none', stroke: OK, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, st);
      T(st, 'CONFIRMED', 22, 6, 17, { 'text-anchor': 'middle', fill: OK, 'font-weight': 600 });
      void conf;
    },
    update(p, t, info) {
      const c = info.chapter, L = info.local, l = ease(clamp(L * 2));
      reduced = info.reduced;
      // camera eases from the previous chapter's framing
      const a = CAM[Math.max(0, c - 1)], b = CAM[c];
      let cx = lerp(a[0], b[0], c ? l : 1), cy = lerp(a[1], b[1], c ? l : 1), s = lerp(a[2], b[2], c ? l : 1);
      if (info.mobile) { s = 0.88; cy = 450; cx = 800; }
      cam.setAttribute('transform', `translate(${800 - cx * s},${450 - cy * s}) scale(${s})`);
      sheet.textContent = `SHEET ${c + 1}/6 · ${['MEASURE', 'CACHE', 'RIGHT MODEL', 'CAP', 'CHEAP CI', 'CONFIRM'][c]}`;

      // chapter 1: meters clip on, magnifier sweeps and marks leaks
      meters.forEach((m, i) => {
        const k = c ? 1 : seg(L, i * .08, .2 + i * .08);
        m.g.setAttribute('transform', `translate(${m.x},${m.y - 40 * (1 - k)})`); op(m.g, k);
        m.nd.setAttribute('transform', `rotate(${(c ? 10 : 70) - i * 20 + (reduced ? 0 : Math.sin(t * 3 + i) * 6)})`);
        op(m.r, c ? 0 : k);
      });
      const sweep = c ? 1 : clamp((L - .15) / .7);
      const row = Math.min(2, Math.floor(sweep * 3)), f = sweep * 3 - row;
      mag.setAttribute('transform', `translate(${row % 2 ? lerp(1050, 430, f) : lerp(430, 1050, f)},${[300, 470, 660][row]})`);
      op(mag, c === 0 ? seg(L, .1, .2) * (1 - seg(L, .88, .95)) : 0);
      leaks.forEach(k => {
        const fixed = c > 0;
        const d = reduced ? .4 : (t * .8 + k.off) % 1;
        k.drop.setAttribute('transform', `translate(0,${k.y0 + d * 30})`); op(k.drop, fixed ? 0 : 1 - d);
        op(k.mk, c === 0 && sweep >= k.k ? 1 : 0);
      });
      const nk = c === 0 ? seg(L, .15, .85) : 1;
      cnt[0].textContent = `${Math.round(53 * nk)} findings · ~$${Math.round(3000 * nk).toLocaleString('en-US')}/mo`;
      landed.textContent = c === 0 && L > .85 ? '$820/mo already landed' : 'ranked by saving ÷ effort';

      // chapter cards: only the current one shows
      const fade = seg(L, .08, .25);
      cards.forEach((g, i) => op(g, i === c ? (c === 0 ? seg(L, .12, .25) : fade) : 0));

      // chapter 2: cache loop
      const ck = c > 1 ? 1 : c === 1 ? seg(L, .1, .55) : 0;
      op(loop, ck);
      const after = 1 - .6 * ck;
      // chapter 3: splitter
      const sk = c > 2 ? 1 : c === 2 ? seg(L, .05, .3) : 0;
      op(split, sk); op(P.straight.g, 1 - sk);
      const pv = c > 2 ? .25 : c === 2 ? lerp(.985, .25, seg(L, .3, .85)) : .985;
      share[0].textContent = `overflow ${(pv * 100).toFixed(1)}%`;
      share[1].textContent = c === 2 && L > .85 ? '≈ $335/mo saved' : 'cheap calls spill to big';
      // chapter 4: cap
      const capK = c > 3 ? 1 : c === 3 ? seg(L, .05, .25) : 0;
      op(tube, capK); op(valve, capK);
      const fill = c > 3 ? 1 : c === 3 ? seg(L, .2, .7) : 0, capped = c > 3 || (c === 3 && L > .7);
      tubeFill.setAttribute('height', 62 * fill); tubeFill.setAttribute('y', 458 - 62 * fill);
      valveBody.setAttribute('fill', capped ? LEAK : PIPE);
      ceil.setAttribute('stroke-width', capped && !reduced ? 2.5 + Math.sin(t * 6) : 2.5);
      // chapter 5: CI swap
      const wk = c > 4 ? 1 : c === 4 ? seg(L, .1, .5) : 0;
      ciThick.setAttribute('transform', `translate(0,${wk * 40})`); op(ciThick, 1 - wk);
      ciThin.setAttribute('transform', `translate(0,${(1 - wk) * -30})`); op(ciThin, wk);
      op(ciCache, c > 4 ? 1 : c === 4 ? seg(L, .45, .7) : 0);
      const ci = c === 4 ? seg(L, .45, .85) : c > 4 ? 1 : 0;
      ciCnt[0].textContent = ci < 1 ? `$${(0.18 - 0.172 * ci).toFixed(3)} / push` : '$0.008 / push · 22×';

      // flows
      flow(P.mainA, 1, t); flow(P.up, ck, t); flow(P.down, ck, t);
      flow(P.mainB, after, t); flow(P.straight, after, t);
      flow(P.small, after, t); flow(P.big, after * pv, t);
      flow(P.agentA, 1, t); flow(P.agentB, capped ? (c === 3 ? 0 : .55) : 1, t);
      flow(P.ciW, 1, t); flow(P.ciL, 1, t); flow(P.ciC, wk, t);

      // the bill's level
      const lv = c ? lerp(LEVEL[c - 1], LEVEL[c], seg(L, c === 5 ? .1 : .3, c === 5 ? .6 : .9)) : LEVEL[0];
      const top = BB - 3 - (BB - BT - 10) * lv;
      P.water.setAttribute('y', top); P.water.setAttribute('height', BB - 3 - top);
      const ph = reduced ? 0 : t * 2;
      let d = `M${BX + 3} ${top}`;
      for (let x = 0; x <= BW - 6; x += 12) d += ` L${BX + 3 + x} ${top + Math.sin(x / 18 + ph) * 3}`;
      wave.setAttribute('d', d + ` L${BX + BW - 3} ${top + 8} L${BX + 3} ${top + 8} Z`);
      [[sk < .5 ? 300 : 240, after], [370, sk * after * pv], [470, capped ? (c === 3 ? 0 : .55) : 1], [660, 1]].forEach(([y, r], i) => {
        const on = y < top - 4 && r > .03;
        pours[i].setAttribute('y', y); pours[i].setAttribute('height', Math.max(0, top - y)); pours[i].setAttribute('width', 3 + 6 * r); op(pours[i], on ? .8 : 0);
      });
      bubbles.forEach(bb => {
        const y1 = bb.bill ? top + 10 : bb.y1, k = reduced ? .5 : (t * bb.s + bb.x * .013) % 1;
        bb.n.setAttribute('cx', bb.x + (reduced ? 0 : Math.sin(t * 2 + bb.x) * 3)); bb.n.setAttribute('cy', lerp(bb.y0, y1, k)); op(bb.n, y1 < bb.y0 ? .5 * (1 - k) : 0);
      });
      lights.forEach((n, i) => op(n, reduced || Math.sin(t * 3 + i * 2) > -.3 ? 1 : .25));

      // chapter 6: readout, dial, stamp
      const k6 = c === 5 ? seg(L, .1, .6) : 0;
      readout.setAttribute('y', top + 30); op(readout, c === 5 ? seg(L, .05, .2) : 0);
      readout.textContent = `$${Math.round(31 - 10 * k6)}/day`;
      op(dial, c === 5 ? seg(L, .05, .25) : 0);
      needle.setAttribute('transform', `rotate(${lerp(-110, 40, k6)})`);
      const sp = c === 5 ? seg(L, .6, .75) : 0;
      stamp.setAttribute('transform', `translate(${BX + BW / 2},${360}) scale(${lerp(1.6, 1, sp)})`); op(stamp, sp);
    }
  };
})();
