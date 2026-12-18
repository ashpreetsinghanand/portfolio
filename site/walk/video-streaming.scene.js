// Course video streaming as a retro film studio: a reel feeds an encoder, strips are sliced into segments, clipboards list
// the playlists, a ticket turnstile checks Firebase sign-in, and a Video.js-style TV adapts quality and syncs a transcript.
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg', P = 'video-streaming-';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const MONO = 'JetBrains Mono, monospace', SANS = 'Space Grotesk, sans-serif';
  const CREAM = '#f3e6cf', DIM = '#b9a58a', AMBER = '#f0a841', GREEN = '#3fb27f', RED = '#e0605a';
  const T = (p, x, y, s, size = 14, fill = CREAM, anchor = 'start', font = MONO, extra = {}) => { const n = el('text', Object.assign({ x, y, 'font-size': size, fill, 'text-anchor': anchor, 'font-family': font }, extra), p); n.textContent = s; return n; };
  const op = (n, v) => n.setAttribute('opacity', clamp(v).toFixed(3));
  // the quality ladder: world-A strip centre y, height, and colour per level
  const LV = [{ q: '1080p', br: 5, y: 330, h: 56, c: AMBER }, { q: '720p', br: 2.8, y: 430, h: 40, c: '#5fb3a6' }, { q: '360p', br: 0.8, y: 520, h: 26, c: RED }];
  const SX = 640, SL = 420; // strips run from x 640 for 7 tiles of 60 px (6 s each)
  const RACK = [290, 400, 500]; // rack strip centres in the screening room
  const B = 1600; // screening room sits to the right of the studio
  // throughput over chapter 5 (Mb/s), smooth steps 7.2 -> 3.6 -> 1.2
  const KEYS = [[0, 7.2], [.2, 6.9], [.34, 3.6], [.5, 3.6], [.64, 1.2], [1, 1.2]];
  const tp = u => { u = clamp(u); let i = 0; while (i < KEYS.length - 2 && u > KEYS[i + 1][0]) i++; const [a, va] = KEYS[i], [b, vb] = KEYS[i + 1]; return lerp(va, vb, ease(clamp((u - a) / (b - a)))) + .07 * (1 + Math.sin(u * 37)); };
  const r1 = v => Math.round(v * 10) / 10;
  const level = v => .8 * r1(v) >= 5 ? 0 : .8 * r1(v) >= 2.8 ? 1 : 2;
  // transcript words with start/end seconds; "contract" spans 61.20-61.65
  const WORDS = [['…so', 60.40, 60.58], ['a', 60.58, 60.70], ['smart', 60.70, 61.20], ['contract', 61.20, 61.65], ['is', 61.65, 61.80], ['just', 61.80, 62.05], ['code', 62.05, 62.40], ['that', 62.40, 62.58], ['runs', 62.58, 62.90], ['exactly', 62.90, 63.40], ['as', 63.40, 63.52], ['written…', 63.52, 63.95]];
  const CW = 10.8; // monospace advance at 18px
  let cam, dust = [], bulbs = [], reel, leader, enc = [], clips = [], labels = [], gaps = [], slicer, counter, cntN, cntF, boards = [], links = [];
  let gate, learner, legs = [], token, check, reader, arm, fbPanel, tv, scr, blur, offOv, bigPlay, pp = [], bufR, playR, knob, timeT, badge, badgeT, menu, menuHi, led, flick;
  let rack = [], rackG, adapt, graphL, graphDot, readA, readB, tiles = [], bufT, bufBar, trans, wordR = [], hiR, wordTag, playhead, cursor, ripple, seekT, studio, room;
  const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;

  function strip(defs, i) {
    const L = LV[i], top = L.y - L.h / 2, h = L.h, b = h * .18;
    const pat = el('pattern', { id: P + 'pat' + i, patternUnits: 'userSpaceOnUse', x: SX, y: top, width: 60, height: h }, defs);
    el('rect', { width: 60, height: h, fill: '#1b1511' }, pat);
    for (let k = 0; k < 5; k++) { el('rect', { x: 4 + k * 12, y: b * .2, width: 6, height: b * .6, rx: 1, fill: '#e9dcc4', opacity: .75 }, pat); el('rect', { x: 4 + k * 12, y: h - b * .8, width: 6, height: b * .6, rx: 1, fill: '#e9dcc4', opacity: .75 }, pat); }
    const fh = h - 2 * b - 2;
    el('rect', { x: 3, y: b + 1, width: 54, height: fh, rx: 2, fill: `url(#${P}frame)` }, pat);
    el('circle', { cx: 40, cy: b + 1 + fh * .35, r: fh * .18, fill: '#fff3cf', opacity: .9 }, pat);
    el('path', { d: `M3 ${b + 1 + fh} L22 ${b + 1 + fh * .45} L36 ${b + 1 + fh * .75} L46 ${b + 1 + fh * .55} L57 ${b + 1 + fh} Z`, fill: '#6b2f1f', opacity: .85 }, pat);
    const cp = el('clipPath', { id: P + 'clip' + i }, defs);
    clips.push(el('rect', { x: SX - 10, y: top - 4, width: 0, height: h + 8 }, cp));
  }

  function tvBuild(p) {
    tv = el('g', {}, p);
    el('ellipse', { cx: 200, cy: 345, rx: 230, ry: 14, fill: '#000', opacity: .35 }, tv);
    [[70, 40], [330, 360]].forEach(([a, b]) => el('path', { d: `M${a} 280 L${b} 335`, stroke: '#3a2a1e', 'stroke-width': 8, 'stroke-linecap': 'round' }, tv));
    el('path', { d: 'M170 -26 L105 -92 M230 -26 L300 -98', stroke: '#8a7a68', 'stroke-width': 3 }, tv);
    el('circle', { cx: 105, cy: -92, r: 5, fill: AMBER }, tv); el('circle', { cx: 300, cy: -98, r: 5, fill: AMBER }, tv);
    el('rect', { x: -28, y: -28, width: 456, height: 310, rx: 24, fill: `url(#${P}wood)`, stroke: '#2a1c12', 'stroke-width': 3 }, tv);
    el('rect', { x: -10, y: -10, width: 420, height: 270, rx: 14, fill: '#0b0908' }, tv);
    for (let i = 0; i < 9; i++) el('rect', { x: 20 + i * 12, y: 266, width: 6, height: 10, rx: 2, fill: '#2a1c12' }, tv);
    led = el('circle', { cx: 392, cy: 271, r: 5, fill: RED }, tv);
    T(tv, 200, 276, 'VIDEO.JS', 13, '#e9d2ad', 'middle', SANS, { 'letter-spacing': 3 });
    const cp = el('clipPath', { id: P + 'scr' }, tv.ownerSVGElement.querySelector('defs'));
    el('rect', { width: 400, height: 250, rx: 8 }, cp);
    const s = el('g', { 'clip-path': `url(#${P}scr)` }, tv);
    scr = el('g', { filter: `url(#${P}blur)` }, s);
    el('rect', { width: 400, height: 250, fill: `url(#${P}slide)` }, scr);
    T(scr, 26, 48, 'Smart contracts 101', 18, CREAM, 'start', SANS, { 'font-weight': 600 });
    T(scr, 26, 70, 'Lesson 4 · deploying', 13, '#e6c48c');
    [92, 112, 132, 152].forEach((y, i) => { el('circle', { cx: 30, cy: y, r: 3, fill: AMBER }, scr); el('rect', { x: 40, y: y - 3, width: [150, 120, 170, 96][i], height: 6, rx: 3, fill: '#c9b89c', opacity: .7 }, scr); });
    el('circle', { cx: 318, cy: 108, r: 30, fill: '#e8b48a' }, scr);
    el('path', { d: 'M288 100 Q318 62 348 100 Q340 82 318 80 Q296 82 288 100Z', fill: '#3a2418' }, scr);
    el('path', { d: 'M262 220 Q262 150 318 148 Q374 150 374 220Z', fill: '#c2562d' }, scr);
    el('rect', { width: 400, height: 250, fill: `url(#${P}scan)` }, s);
    flick = el('rect', { width: 400, height: 250, fill: '#fff4dc', opacity: 0 }, s);
    offOv = el('g', {}, s);
    el('rect', { width: 400, height: 250, fill: '#120f0d' }, offOv);
    el('rect', { x: 186, y: 92, width: 28, height: 24, rx: 4, fill: '#6a5a48' }, offOv);
    el('path', { d: 'M191 92 V84 a9 9 0 0 1 18 0 V92', fill: 'none', stroke: '#6a5a48', 'stroke-width': 4 }, offOv);
    T(offOv, 200, 146, 'Sign in to watch', 15, DIM, 'middle');
    bigPlay = el('g', { transform: 'translate(200,108)' }, s);
    el('rect', { x: -38, y: -25, width: 76, height: 50, rx: 10, fill: 'rgba(43,51,63,.8)', stroke: '#fff', 'stroke-width': 2.5 }, bigPlay);
    el('path', { d: 'M-9 -13 L15 0 L-9 13Z', fill: '#fff' }, bigPlay);
    const bar = el('g', {}, s);
    el('rect', { y: 216, width: 400, height: 34, fill: 'rgba(20,24,30,.9)' }, bar);
    pp.push(el('path', { d: 'M12 225 L26 233 L12 241Z', fill: '#fff' }, bar), el('path', { d: 'M12 225 h4 v16 h-4Z M21 225 h4 v16 h-4Z', fill: '#fff' }, bar));
    el('rect', { x: 38, y: 231, width: 196, height: 5, rx: 2.5, fill: 'rgba(255,255,255,.2)' }, bar);
    bufR = el('rect', { x: 38, y: 231, width: 0, height: 5, rx: 2.5, fill: 'rgba(255,255,255,.5)' }, bar);
    playR = el('rect', { x: 38, y: 231, width: 0, height: 5, rx: 2.5, fill: AMBER }, bar);
    knob = el('circle', { cx: 38, cy: 233.5, r: 5, fill: '#fff' }, bar);
    timeT = T(bar, 242, 238, '0:00', 13, '#fff');
    badge = el('rect', { x: 334, y: 223, width: 58, height: 20, rx: 4, fill: AMBER }, bar);
    badgeT = T(bar, 363, 238, 'auto', 13, '#1a1410', 'middle', MONO, { 'font-weight': 600 });
    menu = el('g', {}, s);
    el('rect', { x: 320, y: 132, width: 74, height: 80, rx: 5, fill: 'rgba(20,24,30,.94)' }, menu);
    menuHi = el('rect', { x: 324, y: 136, width: 66, height: 22, rx: 3, fill: AMBER, opacity: .9 }, menu);
    LV.forEach((L, i) => T(menu, 357, 152 + i * 24, L.q, 13, '#fff', 'middle'));
  }

  return {
    theme: { rail: '#f7f2ea', ink: '#231d18', muted: '#695c4f', accent: '#a64b07', stage: '#1a1512', card: 'rgba(255,255,255,.66)', line: 'rgba(40,30,20,.15)', slabel: '#e9c48a', stitle: '#fbf3e6' },
    init(svg) {
      const defs = el('defs', {}, svg);
      const grad = (id, stops, a = { x1: 0, y1: 0, x2: 0, y2: 1 }, tag = 'linearGradient') => { const g = el(tag, Object.assign({ id: P + id }, a), defs); stops.forEach(([o, c, so = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': so }, g)); };
      grad('bg', [[0, '#2a201a'], [.6, '#1a1411'], [1, '#110d0b']]);
      grad('beam', [[0, '#ffd890', .32], [1, '#ffd890', 0]], { x1: 1, y1: 0, x2: 0, y2: 1 });
      grad('glow', [[0, '#ffcf80', .35], [1, '#ffcf80', 0]], { cx: .5, cy: .5, r: .5 }, 'radialGradient');
      grad('floor', [[0, '#3a2a1f'], [1, '#1c1410']]);
      grad('frame', [[0, '#f6c46e'], [1, '#c9612f']]);
      grad('wood', [[0, '#7a4f31'], [1, '#4a2d1b']]);
      grad('metal', [[0, '#5e5650'], [1, '#2f2a26']]);
      grad('slide', [[0, '#24323f'], [1, '#141c24']]);
      grad('curtain', [[0, '#5e1c1c'], [.5, '#8a2c25'], [1, '#4a1515']], { x1: 0, y1: 0, x2: 1, y2: 0 });
      grad('pipe', [[0, '#fff', .28], [.5, '#fff', .05], [1, '#fff', .2]]);
      const sc = el('pattern', { id: P + 'scan', patternUnits: 'userSpaceOnUse', width: 4, height: 4 }, defs);
      el('rect', { width: 4, height: 1, fill: '#000', opacity: .22 }, sc);
      const wall = el('pattern', { id: P + 'wall', patternUnits: 'userSpaceOnUse', width: 80, height: 900 }, defs);
      el('rect', { width: 80, height: 900, fill: '#241b16' }, wall); el('rect', { width: 3, height: 900, fill: '#1a1310' }, wall);
      const f = el('filter', { id: P + 'blur', x: -.05, y: -.05, width: 1.1, height: 1.1 }, defs);
      blur = el('feGaussianBlur', { stdDeviation: 0 }, f);
      const sh = el('filter', { id: P + 'sh', x: -.2, y: -.2, width: 1.4, height: 1.5 }, defs);
      el('feDropShadow', { dx: 0, dy: 8, stdDeviation: 8, 'flood-color': '#000', 'flood-opacity': .5 }, sh);
      LV.forEach((_, i) => strip(defs, i));

      el('rect', { width: 1600, height: 900, fill: `url(#${P}bg)` }, svg);
      cam = el('g', {}, svg);
      el('rect', { x: -800, y: 0, width: 5000, height: 660, fill: `url(#${P}wall)` }, cam);
      el('rect', { x: -800, y: 640, width: 5000, height: 400, fill: `url(#${P}floor)` }, cam);
      el('rect', { x: -800, y: 636, width: 5000, height: 6, fill: '#4f3a2a' }, cam);

      // ---------- studio (world A) ----------
      studio = el('g', {}, cam);
      el('ellipse', { cx: 620, cy: 420, rx: 520, ry: 300, fill: `url(#${P}glow)` }, studio);
      // shelf of film cans
      el('rect', { x: 120, y: 214, width: 150, height: 8, fill: '#4a3424' }, studio);
      [150, 190, 232].forEach((x, i) => { el('ellipse', { cx: x, cy: 200, rx: 18, ry: 14, fill: ['#7d6a55', '#5e7068', '#8a5a3a'][i] }, studio); el('ellipse', { cx: x, cy: 196, rx: 6, ry: 4, fill: '#2a201a' }, studio); });
      // reel on its stand
      el('path', { d: 'M330 420 L282 600 M330 420 L378 600', stroke: '#3a2f28', 'stroke-width': 10 }, studio);
      el('ellipse', { cx: 330, cy: 606, rx: 70, ry: 10, fill: '#000', opacity: .4 }, studio);
      reel = el('g', {}, studio);
      el('circle', { r: 96, fill: '#2b2420', stroke: '#5c4d40', 'stroke-width': 6 }, reel);
      el('circle', { r: 70, fill: '#3c302a' }, reel);
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; el('circle', { cx: Math.cos(a) * 52, cy: Math.sin(a) * 52, r: 17, fill: '#16110e' }, reel); }
      el('circle', { r: 12, fill: '#8d7a66' }, reel);
      T(studio, 330, 552, '30:00 lesson', 14, DIM, 'middle');
      // film leader into the encoder
      el('path', { d: 'M330 324 C420 300 440 380 472 405', fill: 'none', stroke: '#1b1511', 'stroke-width': 18 }, studio);
      leader = el('path', { d: 'M330 324 C420 300 440 380 472 405', fill: 'none', stroke: '#e9dcc4', 'stroke-width': 4, 'stroke-dasharray': '5 7', opacity: .6 }, studio);
      // encoder machine
      const e = el('g', { filter: `url(#${P}sh)` }, studio);
      el('rect', { x: 470, y: 290, width: 170, height: 280, rx: 14, fill: `url(#${P}metal)`, stroke: '#1a1512', 'stroke-width': 3 }, e);
      for (let k = 0; k < 6; k++) el('rect', { x: 490 + k * 22, y: 304, width: 12, height: 30, rx: 4, fill: '#1e1a17' }, e);
      el('rect', { x: 488, y: 346, width: 134, height: 28, rx: 5, fill: '#120f0d' }, e);
      T(e, 555, 366, 'ENCODER', 14, AMBER, 'middle', SANS, { 'letter-spacing': 2, 'font-weight': 600 });
      [[520, 420], [590, 420]].forEach(([x, y]) => { el('circle', { cx: x, cy: y, r: 22, fill: '#f3e6cf' }, e); el('circle', { cx: x, cy: y, r: 3, fill: '#222' }, e); enc.push(el('line', { x1: x, y1: y, x2: x, y2: y - 17, stroke: RED, 'stroke-width': 2.5, 'stroke-linecap': 'round' }, e)); });
      for (let k = 0; k < 3; k++) enc.push(el('circle', { cx: 510 + k * 45, cy: 474, r: 7, fill: LV[k].c }, e));
      el('rect', { x: 488, y: 500, width: 134, height: 52, rx: 6, fill: '#1e1a17' }, e);
      T(e, 555, 522, 'ffmpeg · ABR', 13, DIM, 'middle');
      T(e, 555, 542, 'ladder ×3', 13, DIM, 'middle');
      const on = el('g', { transform: 'translate(555,252)' }, studio);
      el('rect', { x: -52, y: -16, width: 104, height: 30, rx: 6, fill: '#2a1d16', stroke: '#5c4030' }, on);
      enc.push(T(on, 0, 5, 'ON AIR', 14, '#5c4030', 'middle', SANS, { 'font-weight': 600, 'letter-spacing': 2 }));
      // three strips
      LV.forEach((L, i) => {
        const top = L.y - L.h / 2, g = el('g', { 'clip-path': `url(#${P}clip${i})` }, studio);
        el('rect', { x: SX, y: top, width: SL, height: L.h, fill: `url(#${P}pat${i})`, stroke: '#0e0b09', 'stroke-width': 1 }, g);
        gaps.push([]);
        for (let k = 1; k < 7; k++) gaps[i].push(el('rect', { x: SX + k * 60 - 2, y: top - 3, width: 4, height: L.h + 6, fill: '#100c0a', opacity: 0 }, g));
        labels.push(T(studio, SX + 4, top - 10, `${L.q} · ${L.br} Mb/s`, 14, L.c, 'start', MONO, { 'font-weight': 600 }));
      });
      // slicer
      slicer = el('g', { opacity: 0 }, studio);
      el('rect', { x: -4, y: 270, width: 8, height: 280, fill: '#9a8a78' }, slicer);
      el('path', { d: 'M-16 262 h32 v14 h-32Z', fill: '#4b3f36' }, slicer);
      el('path', { d: 'M-2 280 L10 290 L10 540 L-2 550Z', fill: '#e8eef2', opacity: .85 }, slicer);
      const br = el('g', { opacity: 0 }, studio); slicer.br = br;
      el('path', { d: `M${SX + 180} 286 v-6 h60 v6`, fill: 'none', stroke: AMBER, 'stroke-width': 2 }, br);
      T(br, SX + 210, 272, '6 s', 14, AMBER, 'middle');
      counter = el('g', { transform: 'translate(850,628)', opacity: 0 }, studio);
      el('rect', { x: -190, y: -42, width: 380, height: 84, rx: 12, fill: '#120e0b', stroke: '#4f3a2a', 'stroke-width': 2 }, counter);
      cntN = T(counter, 0, -8, '⌈1800 s / 6 s⌉ = 300 segments per level', 14, CREAM, 'middle');
      cntF = T(counter, 0, 22, '× 3 levels = 900 files', 15, AMBER, 'middle', MONO, { 'font-weight': 600 });
      // playlists on clipboards
      [['master.m3u8 (HLS)', 230, k => `${LV[k].q}.m3u8 · ${LV[k].br * 1000}k`], ['lesson.mpd (DASH)', 424, k => `Rep ${LV[k].q} · ${LV[k].br}M`]].forEach(([title, y, row], b) => {
        const g = el('g', { opacity: 0, filter: `url(#${P}sh)` }, studio);
        el('rect', { x: 1110, y, width: 236, height: 168, rx: 10, fill: '#6b4a2f' }, g);
        el('rect', { x: 1120, y: y + 12, width: 216, height: 148, rx: 4, fill: '#f6eedd' }, g);
        el('rect', { x: 1190, y: y - 8, width: 76, height: 22, rx: 6, fill: '#a39280', stroke: '#5d5145' }, g);
        T(g, 1132, y + 40, title, 14, '#3a2a1e', 'start', MONO, { 'font-weight': 600 });
        el('line', { x1: 1132, x2: 1324, y1: y + 50, y2: y + 50, stroke: '#cbb89a' }, g);
        for (let k = 0; k < 3; k++) {
          const ry = y + 76 + k * 28;
          el('circle', { cx: 1138, cy: ry - 5, r: 4, fill: LV[k].c }, g);
          T(g, 1150, ry, row(k), 13, '#3a2a1e');
          links.push(el('path', { d: `M1112 ${ry - 5} C1090 ${ry - 5} 1090 ${LV[k].y} ${SX + SL + 4} ${LV[k].y}`, fill: 'none', stroke: LV[k].c, 'stroke-width': 2.5, 'stroke-dasharray': '1', pathLength: 1, 'stroke-dashoffset': 1 }, studio));
        }
        boards.push(g);
      });
      boards.push(T(studio, 1228, 630, 'Video.js reads either:', 13, DIM, 'middle'), T(studio, 1228, 652, 'Safari → HLS · others → DASH', 13, CREAM, 'middle'));
      boards.forEach(g => g.setAttribute('opacity', 0));
      // archway into the screening room
      const arch = el('g', { transform: 'translate(1600,0)' }, cam);
      el('rect', { x: -70, y: 180, width: 140, height: 460, fill: '#0f0b09' }, arch);
      el('path', { d: 'M-90 640 V200 Q0 120 90 200 V640', fill: 'none', stroke: '#5c4030', 'stroke-width': 14 }, arch);
      el('rect', { x: -84, y: 120, width: 168, height: 34, rx: 6, fill: '#2a1d16', stroke: AMBER }, arch);
      T(arch, 0, 143, 'SCREENING', 14, AMBER, 'middle', SANS, { 'letter-spacing': 3, 'font-weight': 600 });

      // ---------- screening room (world B) ----------
      room = el('g', { transform: `translate(${B},0)` }, cam);
      el('ellipse', { cx: 1100, cy: 360, rx: 420, ry: 300, fill: `url(#${P}glow)` }, room);
      [[140, 1], [1460, -1]].forEach(([x, d]) => el('path', { d: `M${x - 60 * d} 0 H${x + 70 * d} Q${x + 30 * d} 300 ${x + 90 * d} 640 H${x - 60 * d} Z`, fill: `url(#${P}curtain)` }, room));
      for (let i = 0; i < 26; i++) bulbs.push(el('circle', { cx: 300 + i * 40, cy: 128, r: 5, fill: AMBER }, room));
      // turnstile gate with Firebase reader
      gate = el('g', {}, room);
      fbPanel = el('g', { transform: 'translate(560,262)' }, gate);
      el('rect', { x: -150, y: -42, width: 300, height: 84, rx: 12, fill: '#120e0b', stroke: '#4f3a2a', 'stroke-width': 2 }, fbPanel);
      const key = el('g', { transform: 'translate(-112,-6)' }, fbPanel);
      el('circle', { r: 13, fill: 'none', stroke: '#ffa000', 'stroke-width': 6 }, key);
      el('path', { d: 'M12 0 H44 M34 0 V12 M42 0 V9', stroke: '#ffa000', 'stroke-width': 6, 'stroke-linecap': 'round' }, key);
      T(fbPanel, 20, -8, 'Firebase Auth', 16, CREAM, 'middle', SANS, { 'font-weight': 600 });
      T(fbPanel, 20, 22, 'signedIn(u) ∧ enrolled(u,v)', 13, DIM, 'middle');
      el('line', { x1: 560, y1: 304, x2: 560, y2: 452, stroke: '#4f3a2a', 'stroke-width': 2, 'stroke-dasharray': '4 6' }, gate);
      el('rect', { x: 524, y: 470, width: 72, height: 140, rx: 8, fill: `url(#${P}metal)`, stroke: '#1a1512', 'stroke-width': 2 }, gate);
      reader = el('rect', { x: 536, y: 452, width: 48, height: 20, rx: 4, fill: RED }, gate);
      arm = el('g', { transform: 'translate(596,520)' }, gate);
      el('rect', { x: 0, y: -5, width: 110, height: 10, rx: 5, fill: '#c9b89c' }, arm);
      el('rect', { x: 690, y: 470, width: 20, height: 140, rx: 6, fill: '#3a312b' }, gate);
      learner = el('g', {}, gate);
      el('ellipse', { cx: 0, cy: 608, rx: 30, ry: 6, fill: '#000', opacity: .4 }, learner);
      legs = [0, 1].map(() => { const lg = el('g', { transform: 'translate(0,540)' }, learner); el('rect', { x: -6, y: 0, width: 12, height: 64, rx: 6, fill: '#2f3b52' }, lg); return lg; });
      el('rect', { x: -22, y: 470, width: 44, height: 78, rx: 16, fill: '#c2562d' }, learner);
      el('circle', { cx: 0, cy: 448, r: 20, fill: '#e8b48a' }, learner);
      el('path', { d: 'M-20 446 Q-18 422 2 424 Q20 424 20 442 Q8 432 -20 446Z', fill: '#3a2418' }, learner);
      token = el('g', {}, room);
      el('rect', { x: -26, y: -16, width: 52, height: 32, rx: 5, fill: '#f6eedd', stroke: AMBER, 'stroke-width': 2 }, token);
      T(token, 0, 5, 'token', 13, '#3a2a1e', 'middle');
      check = el('g', { transform: 'translate(640,438)' }, room);
      el('circle', { r: 20, fill: GREEN }, check);
      el('path', { d: 'M-9 0 L-2 7 L10 -7', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, check);
      // adapt: rack of strips, pipe, bandwidth graph
      adapt = el('g', { opacity: 0 }, room);
      rackG = el('g', {}, adapt);
      LV.forEach((L, i) => {
        const g = el('g', { transform: `translate(${300 - SX},${RACK[i] - L.y})` }, rackG);
        el('rect', { x: SX, y: L.y - L.h / 2, width: 180, height: L.h, fill: `url(#${P}pat${i})` }, g);
        const o = el('rect', { x: SX - 3, y: L.y - L.h / 2 - 3, width: 186, height: L.h + 6, rx: 4, fill: 'none', stroke: L.c, 'stroke-width': 3 }, g);
        rack.push([g, o]);
        T(adapt, 300, RACK[i] - L.h / 2 - 9, `${L.q} · ${L.br} Mb/s`, 13, L.c);
      });
      el('rect', { x: 500, y: 378, width: 380, height: 44, rx: 22, fill: '#0e0b09', stroke: '#6a5a48', 'stroke-width': 3 }, adapt);
      for (let i = 0; i < 6; i++) tiles.push(el('rect', { width: 30, height: 22, rx: 3, opacity: 0 }, adapt));
      el('rect', { x: 500, y: 378, width: 380, height: 44, rx: 22, fill: `url(#${P}pipe)` }, adapt);
      [500, 870].forEach(x => el('rect', { x: x - 6, y: 372, width: 16, height: 56, rx: 4, fill: '#6a5a48' }, adapt));
      const gp = el('g', {}, adapt);
      el('rect', { x: 500, y: 164, width: 344, height: 160, rx: 10, fill: '#120e0b', stroke: '#4f3a2a', 'stroke-width': 2 }, gp);
      T(gp, 516, 186, 'throughput (Mb/s)', 13, DIM);
      [[6.25, '1080p fits'], [3.5, '720p fits'], [1, '360p fits']].forEach(([v, s], i) => {
        const y = 310 - v * 14;
        el('line', { x1: 516, x2: 828, y1: y, y2: y, stroke: LV[i].c, 'stroke-dasharray': '4 5', opacity: .55 }, gp);
        T(gp, 828, y - 5, s, 13, LV[i].c, 'end');
      });
      graphL = el('polyline', { points: '', fill: 'none', stroke: CREAM, 'stroke-width': 3, 'stroke-linejoin': 'round' }, gp);
      graphDot = el('circle', { r: 6, fill: AMBER, stroke: '#120e0b', 'stroke-width': 2 }, gp);
      readA = T(adapt, 690, 458, '', 14, CREAM, 'middle');
      readB = T(adapt, 690, 482, '', 15, AMBER, 'middle', MONO, { 'font-weight': 600 });
      bufT = T(adapt, 1100, 588, 'buffer', 13, DIM, 'end');
      el('rect', { x: 1110, y: 578, width: 160, height: 12, rx: 6, fill: '#2a201a' }, adapt);
      bufBar = el('rect', { x: 1110, y: 578, width: 0, height: 12, rx: 6, fill: GREEN }, adapt);
      // the TV / Video.js player
      tvBuild(room);
      // transcript
      trans = el('g', { opacity: 0 }, room);
      el('rect', { x: 370, y: 478, width: 860, height: 122, rx: 14, fill: '#f6eedd', filter: `url(#${P}sh)` }, trans);
      hiR = el('rect', { y: 526, height: 30, rx: 6, fill: AMBER }, trans);
      let x = 410; const WY = 548;
      WORDS.forEach(([w]) => { const n = T(trans, x, WY, w, 18, '#3a2a1e'); wordR.push([x, x + w.length * CW, n]); x += (w.length + 1) * CW; });
      playhead = el('line', { y1: 516, y2: 566, stroke: RED, 'stroke-width': 3, 'stroke-linecap': 'round' }, trans);
      wordTag = T(trans, 0, 514, '', 13, '#7a3e08', 'middle', MONO, { 'font-weight': 600 });
      T(trans, 1210, 588, 'transcript · word timings', 13, '#8a7a68', 'end');
      seekT = el('g', { opacity: 0 }, room);
      el('rect', { x: 1052, y: 330, width: 178, height: 34, rx: 8, fill: AMBER }, seekT);
      T(seekT, 1141, 352, 'seek → 61.20 s', 14, '#1a1410', 'middle', MONO, { 'font-weight': 600 });
      ripple = el('circle', { r: 0, fill: 'none', stroke: AMBER, 'stroke-width': 3, opacity: 0 }, room);
      cursor = el('path', { d: 'M0 0 L0 26 L7 20 L12 31 L17 29 L12 18 L21 18Z', fill: '#fff', stroke: '#1a1410', 'stroke-width': 2, opacity: 0 }, room);
      // seats in the foreground
      let d = '';
      for (let sx = -700; sx < 4000; sx += 74) d += `M${sx} 900 V812 Q${sx} 790 ${sx + 22} 790 H${sx + 46} Q${sx + 68} 790 ${sx + 68} 812 V900Z`;
      el('path', { d, fill: '#140f0c' }, cam);
      // projector beam and dust over everything
      el('path', { d: 'M1700 -40 L1500 -40 L-100 900 L700 900Z', fill: `url(#${P}beam)` }, svg);
      for (let i = 0; i < 26; i++) dust.push(el('circle', { r: 1 + (i % 3) * .8, fill: '#ffe7b8', opacity: .5 }, svg));
    },
    update(p, t, info) {
      const c = info.chapter, lo = info.local, id = info.reduced ? 0 : t;
      // camera: focus point and zoom per chapter, eased from the previous chapter
      const F = [[700, 440, 1.1], [800, 450, 1], [830, 440, .95], [B + 820, 420, .95], [B + 820, 410, .95], [B + 800, 420, 1.05]];
      const a = F[Math.max(0, c - 1)], b = F[c], k = c ? ease(clamp(lo * 2.2)) : 1;
      const fx = lerp(a[0], b[0], k) + (info.mobile && c === 0 ? 60 : 0), fy = lerp(a[1], b[1], k), s = lerp(a[2], b[2], k) * (info.mobile ? .78 : 1);
      cam.setAttribute('transform', `translate(800,450) scale(${s}) translate(${-fx},${-fy})`);
      dust.forEach((d, i) => { const u = ((i * .137 + id * (.012 + (i % 5) * .004)) % 1); d.setAttribute('cx', 1600 - u * 1500 + Math.sin(i * 7 + id * .5) * 30 + (i % 4) * 60); d.setAttribute('cy', u * 900 * .95 + (i % 6) * 10); });

      // ch1 encode: reel spins, strips come out of the encoder
      const run = c === 0 ? lo : 1;
      reel.setAttribute('transform', `translate(330,420) rotate(${(id * 40 + run * 300) % 360})`);
      leader.setAttribute('stroke-dashoffset', -(id * 30 + run * 120));
      enc.forEach((n, i) => { if (i < 2) n.setAttribute('transform', `rotate(${-60 + 120 * (c === 0 ? lo : .5) + Math.sin(id * 3 + i) * 12},${[520, 590][i]},420)`); });
      enc.slice(2, 5).forEach((n, i) => op(n, c > 0 || lo > .2 + i * .2 ? .5 + .5 * Math.abs(Math.sin(id * 2 + i)) : .2));
      enc[5].setAttribute('fill', c === 0 && lo > .05 ? RED : '#5c4030');
      clips.forEach((r, i) => r.setAttribute('width', (SL + 20) * (c === 0 ? ease(clamp(lo * 1.6 - i * .22)) : 1)));
      labels.forEach((n, i) => op(n, c === 0 ? lo * 3 - i * .6 : 1));
      // ch2 segment: slicer sweeps and leaves 6 s cuts
      const sx = SX + SL * ease(clamp(lo * 1.3));
      op(slicer, c === 1 ? Math.min(1, lo * 6, (1 - lo) * 6) : 0);
      slicer.setAttribute('transform', `translate(${sx},0)`);
      op(slicer.br, c === 1 ? lo * 4 : 0);
      gaps.forEach(row => row.forEach((g, j) => op(g, c > 1 || (c === 1 && sx >= SX + (j + 1) * 60) ? 1 : 0)));
      op(counter, c === 1 ? lo * 3 : 0);
      const nSeg = Math.round(300 * ease(clamp(lo * 1.3)));
      cntN.textContent = `⌈1800 s / 6 s⌉ = ${nSeg} segments per level`;
      cntF.textContent = `× 3 levels = ${nSeg * 3} files`;
      // ch3 playlists: clipboards drop in and link rows to strips
      boards.forEach((g, i) => { const v = c === 2 ? ease(clamp(lo * 3 - (i > 1 ? 1.4 : i * .6))) : c > 2 ? 1 : 0; op(g, v); if (i < 2) g.setAttribute('transform', `translate(0,${(1 - v) * -40})`); });
      links.forEach((n, i) => n.setAttribute('stroke-dashoffset', 1 - (c === 2 ? ease(clamp(lo * 2.2 - .3 - (i % 3) * .15 - Math.floor(i / 3) * .4)) : c > 2 ? 1 : 0)));

      // marquee bulbs chase
      bulbs.forEach((n, i) => op(n, info.reduced ? .9 : .35 + .65 * ((Math.floor(id * 4) + i) % 3 === 0)));
      // ch4 sign in
      const g3 = c === 3 ? lo : c > 3 ? 1 : 0;
      op(gate, c < 4 ? 1 : c === 4 ? 1 - lo * 5 : 0);
      const walkIn = ease(clamp(g3 / .3)), walkOut = ease(clamp((g3 - .62) / .3));
      const lx = c < 3 ? 300 : walkOut > 0 ? lerp(470, 780, walkOut) : lerp(300, 470, walkIn);
      const walking = (walkIn > 0 && walkIn < 1) || (walkOut > 0 && walkOut < 1);
      learner.setAttribute('transform', `translate(${lx},0)`);
      op(learner, 1 - clamp((g3 - .9) * 10));
      legs.forEach((lg, i) => lg.setAttribute('transform', `translate(${i ? 6 : -6},540) rotate(${walking ? Math.sin(lx * .12) * 22 * (i ? 1 : -1) : 0})`));
      const tk = ease(clamp((g3 - .3) / .15));
      token.setAttribute('transform', `translate(${lerp(lx + 30, 560, tk)},${lerp(500, 432, tk)})`);
      op(token, c === 3 ? (g3 > .28 ? 1 - clamp((g3 - .6) * 8) : 0) : 0);
      const ok = g3 > .47;
      reader.setAttribute('fill', ok ? GREEN : RED);
      const ck = ease(clamp((g3 - .47) / .08));
      check.setAttribute('transform', `translate(640,438) scale(${ck})`);
      op(check, c === 3 ? 1 : 0);
      arm.setAttribute('transform', `translate(596,520) rotate(${-90 * ease(clamp((g3 - .55) / .1))})`);
      // TV: placement, power and content
      const tvM = c === 5 ? ease(clamp(lo * 4)) : 0;
      tv.setAttribute('transform', `translate(${lerp(900, 600, tvM)},${lerp(196, 178, tvM)}) scale(${lerp(1, .98, tvM)})`);
      const power = c < 3 ? 0 : c === 3 ? clamp((g3 - .7) / .15) : 1;
      op(offOv, 1 - power);
      led.setAttribute('fill', power > .5 ? GREEN : RED);
      op(flick, info.reduced ? 0 : power * (.03 + .03 * Math.sin(id * 23) * Math.sin(id * 7)));
      op(bigPlay, c === 3 ? power : 0);
      const playing = c > 3;
      op(pp[0], playing ? 0 : 1); op(pp[1], playing ? 1 : 0);

      // ch5 adapt
      op(adapt, c === 4 ? clamp((lo - .15) * 5) : 0);
      const v = tp(c === 4 ? lo : c > 4 ? 1 : 0), L = c === 4 ? level(v) : -1;
      let pts = '';
      for (let i = 0; i <= 40; i++) { const u = i / 40 * (c === 4 ? lo : 0); pts += `${516 + u * 312},${310 - tp(u) * 14} `; }
      graphL.setAttribute('points', pts);
      graphDot.setAttribute('cx', 516 + (c === 4 ? lo : 0) * 312); graphDot.setAttribute('cy', 310 - v * 14);
      const rv = r1(v);
      readA.textContent = `${rv.toFixed(1)} Mb/s × 0.8 = ${(rv * .8).toFixed(2)}`;
      if (L >= 0) readB.textContent = `→ ${LV[L].q} (${LV[L].br} Mb/s ≤ ${(rv * .8).toFixed(2)})`;
      rack.forEach(([g, o], i) => { op(g, i === L ? 1 : .4); op(o, i === L ? 1 : 0); });
      const segs = lo * 16;
      tiles.forEach((r, kk) => {
        const j = Math.floor(segs) - kk, pr = (segs - j) / 6;
        if (c !== 4 || j < 0 || pr > 1) return op(r, 0);
        const lv = level(tp(j / 16)), bob = Math.sin(id * 3 + j) * 2;
        const x = pr < .2 ? lerp(482, 512, pr / .2) : lerp(512, 860, (pr - .2) / .8), y = pr < .2 ? lerp(RACK[lv], 400, ease(pr / .2)) : 400;
        r.setAttribute('x', x - 15); r.setAttribute('y', y - 11 + bob); r.setAttribute('fill', LV[lv].c);
        op(r, pr > .9 ? (1 - pr) * 10 : 1);
      });
      blur.setAttribute('stdDeviation', L === 2 ? 1.6 : L === 1 ? .5 : 0);
      op(menu, c === 4 ? 1 : 0);
      if (L >= 0) menuHi.setAttribute('y', 136 + L * 24);
      badgeT.textContent = L >= 0 ? LV[L].q : c === 5 ? '720p' : 'auto';
      badge.setAttribute('fill', L >= 0 ? LV[L].c : AMBER);
      const buf = 12 + 4 * Math.sin(lo * 9 + 1);
      bufBar.setAttribute('width', 160 * buf / 20);
      bufT.textContent = `buffer ${buf.toFixed(0)} s`;

      // ch6 transcript: playhead sweeps words, a click seeks back to "contract"
      op(trans, c === 5 ? clamp((lo - .1) * 6) : 0);
      const clickAt = .8, tPlay = c < 5 ? (c === 4 ? 40 + lo * 18 : 0) : lo < clickAt ? lerp(60.40, 63.95, clamp((lo - .1) / .5)) : 61.20 + (lo - clickAt) * 1.0;
      let wi = WORDS.findIndex(([, s0, e0]) => s0 <= tPlay && tPlay < e0); if (wi < 0) wi = tPlay < 60.4 ? 0 : WORDS.length - 1;
      const [x0, x1, wn] = wordR[wi], [, s0, e0] = WORDS[wi], fr = clamp((tPlay - s0) / (e0 - s0));
      hiR.setAttribute('x', x0 - 5); hiR.setAttribute('width', x1 - x0 + 10);
      wordR.forEach(([, , n], i) => n.setAttribute('font-weight', i === wi ? 700 : 400));
      playhead.setAttribute('x1', lerp(x0, x1, fr)); playhead.setAttribute('x2', lerp(x0, x1, fr));
      wordTag.setAttribute('x', (x0 + x1) / 2); wordTag.textContent = `${s0.toFixed(2)}–${e0.toFixed(2)} s`;
      timeT.textContent = c > 3 ? fmt(tPlay) : '0:00';
      const pf = c > 3 ? tPlay / 1800 * 6 : 0; // shortcut: progress bar shows a zoomed window so a 3 s seek is visible
      const pw = 196 * clamp(pf);
      playR.setAttribute('width', pw); knob.setAttribute('cx', 38 + pw);
      bufR.setAttribute('width', c > 3 ? Math.min(196, pw + 196 * buf / 300) : 0);
      const cw = wordR[3], tx = (cw[0] + cw[1]) / 2, mv = ease(clamp((lo - .6) / .18));
      cursor.setAttribute('transform', `translate(${lerp(1180, tx, mv)},${lerp(650, 556, mv)})`);
      op(cursor, c === 5 ? clamp((lo - .58) * 10) : 0);
      const rp = clamp((lo - clickAt) / .12);
      ripple.setAttribute('cx', tx); ripple.setAttribute('cy', 542); ripple.setAttribute('r', 6 + rp * 30);
      op(ripple, c === 5 && lo > clickAt ? 1 - rp : 0);
      op(seekT, c === 5 ? clamp((lo - clickAt) * 8) : 0);
    }
  };
})();
