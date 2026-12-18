// AI coworkers as a cosy theatre at dusk: a learner presents at a podium, three AI agents sit in the front row,
// and the whole stage is one LiveKit room. Devices on the lighting rig are the voice pipeline (Whisper, LiteLLM, Qwen, Kokoro).
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg', MONO = 'JetBrains Mono, monospace', SANS = 'Space Grotesk, sans-serif';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const T = (parent, x, y, size, str, a = {}) => { const n = el('text', Object.assign({ x, y, 'font-size': size, 'font-family': MONO, fill: '#fff4e6' }, a), parent); n.textContent = str; return n; };
  const set = (n, k, v) => n.setAttribute(k, v), op = (n, v) => n.setAttribute('opacity', v);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const AMBER = '#ffc56b', INK = '#2e1a33', GREEN = '#7fe0b0';
  const AG = [{ x: 620, c: '#3fc1b0', d: '#23887b', n: 'evaluator' }, { x: 880, c: '#ff8a5c', d: '#c4573a', n: 'Q&A agent' }, { x: 1140, c: '#a493ff', d: '#6f5fd0', n: 'partner' }];
  // camera per chapter: focus x, focus y, zoom
  const CAM = [[800, 450, 1], [780, 360, 1.08], [840, 300, 1.1], [820, 370, 1.04], [840, 520, 1.08], [800, 440, 1]];
  const HEAR = 'Our Q3 plan is to lift retention by 8%.'.split(' '), SAY = 'Nice. What drove the July dip?'.split(' ');
  let root, bgc, cam, frame, live, liveDot, pill, waves = [], motes = [], bulbs = [], foot = [], cones = [], agents = [];
  let dev = {}, lever, tp, tpLen, qk, qkLen, fb, pk1, pk2, sub, subPre, subTxt, mon = [], mw = {}, mouth, arm;
  let rubric, bars = [], score, bubble, laptop, codes = [], cursor, loop, loopLen, arrows = [], fbCard;

  function device(key, cx, cy, label, w = 110, h = 80) {
    const g = el('g', { opacity: 0 }, cam);
    const halo = el('ellipse', { cx: 0, cy: 0, rx: w * .7, ry: h * .7, fill: AMBER, opacity: 0, filter: 'url(#aiBlur)' }, g);
    const box = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 14, fill: '#2c1c3a', stroke: '#6e4a78', 'stroke-width': 2.5, filter: 'url(#aiShadow)' }, g);
    const led = el('circle', { cx: w / 2 - 11, cy: -h / 2 + 11, r: 4, fill: '#6e4a78' }, g);
    T(g, 0, h / 2 - 12, key === 'fb' ? 13 : 15, label, { 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 600 });
    const icon = el('g', { stroke: '#e9d8f0', 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, g);
    dev[key] = { g, halo, box, led, cx, cy };
    return icon;
  }
  function lit(d, on, a = 1) {
    set(d.box, 'stroke', on ? AMBER : '#6e4a78'); set(d.box, 'fill', on ? '#4a2a4f' : '#2c1c3a');
    set(d.led, 'fill', on ? GREEN : '#6e4a78'); op(d.halo, on ? .35 * a : 0);
  }
  function agent(a, i) {
    const seat = el('g', { transform: `translate(${a.x},700)` }, cam);
    el('rect', { x: -60, y: -66, width: 120, height: 120, rx: 26, fill: '#7d2140' }, seat);
    el('rect', { x: -50, y: -58, width: 100, height: 8, rx: 4, fill: '#a3304f', opacity: .7 }, seat);
    const w = el('g', {}, seat), b = el('g', {}, w);
    el('ellipse', { cx: 0, cy: 40, rx: 46, ry: 8, fill: '#12061a', opacity: .4 }, b);
    el('rect', { x: -30, y: -30, width: 60, height: 66, rx: 22, fill: a.c }, b);
    el('rect', { x: -14, y: -24, width: 28, height: 14, rx: 7, fill: '#fff', opacity: .25 }, b);
    el('line', { x1: 0, y1: -96, x2: 0, y2: -110, stroke: a.d, 'stroke-width': 3 }, b);
    const bulb = el('circle', { cx: 0, cy: -113, r: 5.5, fill: a.c, filter: 'url(#aiGlow)' }, b);
    el('rect', { x: -38, y: -98, width: 76, height: 62, rx: 22, fill: a.c, stroke: a.d, 'stroke-width': 3 }, b);
    el('rect', { x: -29, y: -88, width: 58, height: 42, rx: 14, fill: '#1c1128' }, b);
    const eyes = [-12, 12].map(x => el('ellipse', { cx: x, cy: -70, rx: 5, ry: 6, fill: a.c, filter: 'url(#aiGlow)' }, b));
    const m = el('path', { d: 'M-8 -56 Q0 -50 8 -56', stroke: a.c, 'stroke-width': 2.5, fill: 'none', 'stroke-linecap': 'round' }, b);
    let raise = null;
    if (i === 0) { // clipboard
      const cb = el('g', { transform: 'translate(24,-2) rotate(-12)' }, b);
      el('rect', { x: -15, y: -19, width: 30, height: 38, rx: 3, fill: '#f6ead6', stroke: '#8a6a4a', 'stroke-width': 2 }, cb);
      el('rect', { x: -6, y: -23, width: 12, height: 7, rx: 2, fill: '#8a6a4a' }, cb);
      for (let k = 0; k < 3; k++) el('rect', { x: -9, y: -9 + k * 9, width: 18 - k * 4, height: 3, rx: 1.5, fill: a.d }, cb);
    } else if (i === 1) { // the hand that goes up for a question
      raise = el('g', {}, b);
      el('line', { x1: -26, y1: -14, x2: -32, y2: 24, stroke: a.d, 'stroke-width': 11, 'stroke-linecap': 'round' }, raise);
      el('circle', { cx: -33, cy: 30, r: 8, fill: a.c, stroke: a.d, 'stroke-width': 2 }, raise);
    } else { // laptop on the lap, seen from behind its lid
      el('path', { d: 'M-34 34 H34 L28 26 H-28 Z', fill: '#c9c2d6' }, b);
      el('rect', { x: -27, y: -4, width: 54, height: 31, rx: 4, fill: '#d8d2e4', stroke: '#9a92ad', 'stroke-width': 2 }, b);
      el('circle', { cx: 0, cy: 11, r: 4, fill: a.c, filter: 'url(#aiGlow)' }, b);
    }
    el('rect', { x: -66, y: 34, width: 132, height: 30, rx: 10, fill: '#5e1530' }, seat);
    const tag = el('g', {}, seat);
    el('rect', { x: -58, y: 70, width: 116, height: 26, rx: 13, fill: 'rgba(26,12,32,.85)', stroke: a.c, 'stroke-width': 1.5 }, tag);
    T(tag, 0, 88, 13, a.n, { 'text-anchor': 'middle', fill: a.c });
    agents.push({ w, b, bulb, eyes, m, raise, tag });
  }

  return {
    theme: { rail: '#f8f1e7', ink: INK, muted: '#6e5a68', accent: '#b23a26', stage: '#2b1838', line: 'rgba(60,30,60,.14)', card: 'rgba(255,255,255,.62)', slabel: '#f3c98b', stitle: '#fff4e6' },
    init(svg) {
      el('defs', {}, svg).innerHTML = `
<linearGradient id="aiWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24112d"/><stop offset=".65" stop-color="#4b2142"/><stop offset="1" stop-color="#6a2f47"/></linearGradient>
<linearGradient id="aiCurt" x1="0" y1="0" x2="56" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#4e0f2a"/><stop offset=".5" stop-color="#a3304f"/><stop offset="1" stop-color="#4e0f2a"/></linearGradient>
<linearGradient id="aiFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e3d2e"/><stop offset="1" stop-color="#b9774a"/></linearGradient>
<linearGradient id="aiCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2b0" stop-opacity=".5"/><stop offset="1" stop-color="#ffb35c" stop-opacity=".04"/></linearGradient>
<radialGradient id="aiPool"><stop offset="0" stop-color="#ffd59a" stop-opacity=".6"/><stop offset="1" stop-color="#ffd59a" stop-opacity="0"/></radialGradient>
<radialGradient id="aiVig" cx=".5" cy=".45" r=".78"><stop offset=".62" stop-color="#12061a" stop-opacity="0"/><stop offset="1" stop-color="#12061a" stop-opacity=".6"/></radialGradient>
<filter id="aiGlow" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="aiBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="aiShadow" x="-20%" y="-20%" width="140%" height="170%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#12061a" flood-opacity=".5"/></filter>`;
      root = el('g', {}, svg);
      // back wall (parallax layer): arch, festoon lights
      bgc = el('g', {}, root);
      el('rect', { x: -300, y: -100, width: 2200, height: 1100, fill: 'url(#aiWall)' }, bgc);
      el('path', { d: 'M360 520 V280 Q800 40 1240 280 V520', stroke: '#6e3357', 'stroke-width': 16, fill: 'none', opacity: .55 }, bgc);
      el('path', { d: 'M392 520 V292 Q800 80 1208 292 V520', stroke: '#5a2a4c', 'stroke-width': 4, fill: 'none', opacity: .6 }, bgc);
      el('path', { d: 'M250 104 Q800 150 1350 104', stroke: '#1a0d1c', 'stroke-width': 2, fill: 'none' }, bgc);
      for (let i = 0; i <= 18; i++) {
        const u = i / 18, x = (1 - u) ** 2 * 250 + 2 * (1 - u) * u * 800 + u * u * 1350, y = (1 - u) ** 2 * 104 + 2 * (1 - u) * u * 150 + u * u * 104;
        bulbs.push(el('circle', { cx: x, cy: y + 7, r: 4.5, fill: i % 3 ? '#ffd27a' : '#ff9e7a', filter: 'url(#aiGlow)' }, bgc));
      }
      cam = el('g', {}, root);
      // lighting rig with the pipeline devices
      [560, 1200].forEach(x => el('line', { x1: x, y1: 60, x2: x, y2: 240, stroke: '#1a0d1c', 'stroke-width': 3 }, cam));
      el('rect', { x: 500, y: 238, width: 760, height: 12, rx: 3, fill: '#2a1a24' }, cam);
      el('path', { d: Array.from({ length: 38 }, (_, i) => `${i ? 'L' : 'M'}${500 + i * 20} ${i % 2 ? 250 : 238}`).join(' '), stroke: '#4a3040', 'stroke-width': 2, fill: 'none' }, cam);
      fb = el('path', { d: 'M780 152 Q905 92 1030 160', stroke: '#7a6680', 'stroke-width': 2.5, 'stroke-dasharray': '6 7', fill: 'none', opacity: 0 }, cam);
      tp = el('path', { d: 'M655 190 H855', stroke: AMBER, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', filter: 'url(#aiGlow)', opacity: 0 }, cam);
      qk = el('path', { d: 'M910 230 Q1035 292 1160 230', stroke: AMBER, 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', filter: 'url(#aiGlow)', opacity: 0 }, cam);
      tpLen = tp.getTotalLength(); qkLen = qk.getTotalLength();
      [tp, qk].forEach((n, i) => set(n, 'stroke-dasharray', i ? qkLen : tpLen));
      let ic = device('wh', 600, 190, 'Whisper');
      el('rect', { x: -9, y: -32, width: 18, height: 28, rx: 9, fill: '#d9c7e8', stroke: 'none' }, ic);
      el('path', { d: 'M-16 -16 Q-16 4 0 4 Q16 4 16 -16 M0 4 V10 M-8 10 H8' }, ic);
      el('path', { d: 'M24 -26 Q32 -16 24 -6 M-24 -26 Q-32 -16 -24 -6', stroke: AMBER }, ic);
      ic = device('ll', 760, 190, 'LiteLLM');
      el('path', { d: 'M-24 -6 H24', stroke: '#6e4a78', 'stroke-width': 6 }, ic);
      [-20, 20].forEach(x => el('circle', { cx: x, cy: -30, r: 4, fill: '#e9d8f0', stroke: 'none' }, ic));
      lever = el('g', {}, ic);
      el('line', { x1: 0, y1: -8, x2: 0, y2: -32, stroke: AMBER, 'stroke-width': 5 }, lever);
      el('circle', { cx: 0, cy: -8, r: 6, fill: '#e9d8f0', stroke: 'none' }, ic);
      ic = device('qw', 910, 190, 'Qwen');
      el('rect', { x: -16, y: -32, width: 32, height: 26, rx: 5 }, ic);
      el('path', { d: 'M-8 -36 V-32 M0 -36 V-32 M8 -36 V-32 M-8 -6 V-2 M0 -6 V-2 M8 -6 V-2 M-6 -19 H6' }, ic);
      ic = device('fb', 1030, 196, 'fallback', 80, 64);
      set(dev.fb.box, 'stroke-dasharray', '5 5');
      el('rect', { x: -11, y: -24, width: 22, height: 18, rx: 4, stroke: '#8a7a90' }, ic);
      ic = device('kk', 1160, 190, 'Kokoro');
      el('circle', { cx: 0, cy: -18, r: 16, fill: '#1a1022' }, ic);
      el('circle', { cx: 0, cy: -18, r: 6, fill: '#e9d8f0', stroke: 'none' }, ic);
      el('path', { d: 'M24 -28 Q31 -18 24 -8 M-24 -28 Q-31 -18 -24 -8', stroke: AMBER }, ic);
      pk1 = el('circle', { r: 7, fill: '#fff4e6', filter: 'url(#aiGlow)', opacity: 0 }, cam);
      pk2 = el('circle', { r: 7, fill: '#fff4e6', filter: 'url(#aiGlow)', opacity: 0 }, cam);
      // presentation screen with live captions
      const scr = el('g', { filter: 'url(#aiShadow)' }, cam);
      el('rect', { x: 520, y: 270, width: 490, height: 210, rx: 10, fill: '#1b1226' }, scr);
      el('rect', { x: 530, y: 280, width: 470, height: 190, rx: 4, fill: '#fdf3e3' }, scr);
      T(scr, 552, 312, 18, 'Q3 plan · retention', { fill: INK, 'font-family': SANS, 'font-weight': 600 });
      [50, 66, 44, 84].forEach((h, i) => el('rect', { x: 560 + i * 44, y: 420 - h, width: 30, height: h, rx: 4, fill: i === 3 ? '#e0663f' : '#8a4c7a' }, scr));
      el('line', { x1: 548, y1: 421, x2: 740, y2: 421, stroke: '#c9b39a', 'stroke-width': 2 }, scr);
      [160, 130, 150, 110].forEach((w, i) => { el('circle', { cx: 790, cy: 344 + i * 22, r: 3.5, fill: '#e0663f' }, scr); el('rect', { x: 802, y: 340 + i * 22, width: w, height: 8, rx: 4, fill: '#e3d2c0' }, scr); });
      sub = el('g', { opacity: 0 }, cam);
      el('rect', { x: 530, y: 432, width: 470, height: 38, fill: 'rgba(26,12,32,.9)' }, sub);
      subPre = T(sub, 544, 456, 14, 'you ›', { fill: AMBER });
      subTxt = T(sub, 600, 456, 14, '');
      // room monitor: one small widget per chapter
      const m = el('g', { transform: 'translate(1030,300)' }, cam);
      el('rect', { x: 84, y: 168, width: 22, height: 50, fill: '#2a1a24' }, m);
      el('rect', { x: 55, y: 214, width: 80, height: 8, rx: 4, fill: '#2a1a24' }, m);
      el('rect', { x: 0, y: 0, width: 190, height: 172, rx: 14, fill: '#1c1128', stroke: '#6e4a78', 'stroke-width': 2.5, filter: 'url(#aiShadow)' }, m);
      T(m, 14, 26, 13, 'room monitor', { fill: '#c7aed0' });
      el('line', { x1: 14, y1: 38, x2: 176, y2: 38, stroke: '#3a2643' }, m);
      for (let i = 0; i < 6; i++) mon.push(el('g', { opacity: 0 }, m));
      const big = (g, s, str, fill = AMBER) => T(g, 14, s === 40 ? 118 : 112, s, str, { fill, 'font-family': SANS, 'font-weight': 600 });
      T(mon[0], 14, 64, 13, 'participants', { fill: '#c7aed0' }); mw.n = big(mon[0], 40, '1 + 0'); T(mon[0], 14, 152, 13, 'learner + agents', { fill: '#c7aed0' });
      T(mon[1], 14, 64, 13, 'silence', { fill: '#c7aed0' }); mw.sv = T(mon[1], 176, 64, 13, '0.00 s', { 'text-anchor': 'end' });
      el('rect', { x: 14, y: 76, width: 162, height: 14, rx: 7, fill: '#3a2643' }, mon[1]);
      mw.sb = el('rect', { x: 14, y: 76, width: 0, height: 14, rx: 7, fill: AMBER }, mon[1]);
      el('line', { x1: 111, y1: 70, x2: 111, y2: 96, stroke: '#fff4e6', 'stroke-width': 2, 'stroke-dasharray': '3 3' }, mon[1]);
      T(mon[1], 111, 114, 13, 'τ = 0.6 s', { 'text-anchor': 'middle', fill: '#fff4e6' });
      mw.st = T(mon[1], 14, 152, 15, 'listening…', { fill: '#c7aed0' });
      T(mon[2], 14, 64, 13, 'first healthy model', { fill: '#c7aed0' });
      T(mon[2], 14, 100, 15, '1  qwen'); mw.ok = T(mon[2], 176, 100, 15, '✓ 180ms', { 'text-anchor': 'end', fill: GREEN });
      T(mon[2], 14, 136, 15, '2  fallback', { fill: '#8a7a90' }); T(mon[2], 176, 136, 13, 'standby', { 'text-anchor': 'end', fill: '#8a7a90' });
      T(mon[3], 14, 64, 13, 'to first word', { fill: '#c7aed0' });
      el('rect', { x: 14, y: 76, width: 162, height: 16, rx: 4, fill: '#3a2643' }, mon[3]);
      mw.seg = [['#3fc1b0', 54], ['#ffc56b', 75.6], ['#ff8a5c', 32.4]].map(([f], i) => el('rect', { x: [14, 68, 143.6][i], y: 76, width: 0, height: 16, fill: f }, mon[3]));
      T(mon[3], 14, 114, 13, '250+350+150 ms', { fill: '#fff4e6' }); mw.lat = big(mon[3], 30, '0.75 s');
      set(mw.lat, 'y', 154);
      T(mon[4], 14, 64, 13, 'evaluator score', { fill: '#c7aed0' }); mw.sc = big(mon[4], 40, '0.00', AG[0].c); T(mon[4], 14, 152, 13, 'Σ w · rating', { fill: '#c7aed0' });
      T(mon[5], 14, 64, 13, 'turn', { fill: '#c7aed0' }); mw.tn = big(mon[5], 40, '1 / 20'); T(mon[5], 14, 152, 13, 'hear→think→speak', { fill: '#c7aed0' });
      // stage lights
      [[410, 280, 540], ...AG.map(a => [a.x, a.x - 90, a.x + 90])].forEach(([x, l, r], i) => cones.push(el('path', { d: `M${x - 22} 70 L${x + 22} 70 L${r} ${i ? 780 : 580} L${l} ${i ? 780 : 580} Z`, fill: 'url(#aiCone)', opacity: 0 }, cam)));
      // stage floor, lip, footlights, audience floor
      el('path', { d: 'M150 500 H1450 L1560 615 H40 Z', fill: 'url(#aiFloor)' }, cam);
      for (let i = 1; i < 6; i++) el('line', { x1: 150 - i * 18, y1: 500 + i * 19, x2: 1450 + i * 18, y2: 500 + i * 19, stroke: '#5e3326', 'stroke-width': 1.5, opacity: .5 }, cam);
      el('ellipse', { cx: 410, cy: 578, rx: 140, ry: 24, fill: 'url(#aiPool)' }, cam);
      el('rect', { x: -300, y: 645, width: 2200, height: 500, fill: '#1d0e20' }, cam);
      el('rect', { x: 0, y: 615, width: 1600, height: 30, fill: '#34172a' }, cam);
      el('line', { x1: 0, y1: 616, x2: 1600, y2: 616, stroke: '#e8a84a', 'stroke-width': 3 }, cam);
      for (let i = 0; i < 13; i++) foot.push(el('ellipse', { cx: 330 + i * 78, cy: 622, rx: 11, ry: 5, fill: '#ffd27a', filter: 'url(#aiGlow)' }, cam));
      for (let i = 0; i < 14; i++) motes.push(el('circle', { r: 1.8 + (i % 3) * .6, fill: '#ffe9c4', opacity: .5 }, cam));
      // loop arrows for chapter 6: learner → rig → monitor → floor → learner
      loop = el('path', { d: 'M470 360 Q500 248 590 238 L1180 238 Q1286 252 1284 400 Q1282 548 1150 552 L530 552 Q466 548 466 470', stroke: AMBER, 'stroke-width': 3, 'stroke-dasharray': '10 12', fill: 'none', opacity: 0 }, cam);
      loopLen = loop.getTotalLength();
      for (let i = 0; i < 6; i++) arrows.push(el('path', { d: 'M-9 -8 L9 0 L-9 8 Z', fill: AMBER, filter: 'url(#aiGlow)', opacity: 0 }, cam));
      // learner at the podium
      const ln = el('g', { transform: 'translate(410,0)' }, cam);
      el('circle', { cx: 0, cy: 378, r: 31, fill: '#3b2230' }, ln);
      el('path', { d: 'M-36 482 Q-38 420 0 414 Q38 420 36 482 Z', fill: '#e8a33d' }, ln);
      el('path', { d: 'M-12 416 L0 432 L12 416', stroke: '#b9772a', 'stroke-width': 3, fill: 'none' }, ln);
      el('circle', { cx: 0, cy: 388, r: 26, fill: '#f2c29b' }, ln);
      el('path', { d: 'M-27 386 Q-26 356 0 358 Q26 356 27 380 Q12 368 -6 372 Q-18 374 -27 386 Z', fill: '#3b2230' }, ln);
      [-9, 9].forEach(x => { el('circle', { cx: x, cy: 389, r: 2.8, fill: '#2a1a24' }, ln); el('circle', { cx: x * 1.7, cy: 398, r: 4, fill: '#f08a7a', opacity: .45 }, ln); });
      mouth = el('ellipse', { cx: 0, cy: 402, rx: 6, ry: 2, fill: '#8a3b3b' }, ln);
      arm = el('g', {}, ln);
      el('line', { x1: 28, y1: 432, x2: 66, y2: 404, stroke: '#e8a33d', 'stroke-width': 14, 'stroke-linecap': 'round' }, arm);
      el('circle', { cx: 70, cy: 401, r: 8, fill: '#f2c29b' }, arm);
      el('path', { d: 'M-55 466 H55 L45 590 H-45 Z', fill: '#5b2d45', filter: 'url(#aiShadow)' }, ln);
      el('rect', { x: -63, y: 458, width: 126, height: 13, rx: 4, fill: '#74405c' }, ln);
      el('circle', { cx: 0, cy: 516, r: 14, stroke: '#e8a84a', 'stroke-width': 2.5, fill: 'none' }, ln);
      el('path', { d: 'M-6 516 L0 508 L6 516 L0 524 Z', fill: '#e8a84a' }, ln);
      T(ln, 0, 562, 13, 'learner', { 'text-anchor': 'middle', fill: '#f3d9b0' });
      el('path', { d: 'M34 460 Q44 438 30 424', stroke: '#1a0d1c', 'stroke-width': 3, fill: 'none' }, ln);
      el('ellipse', { cx: 29, cy: 420, rx: 5, ry: 7, fill: '#3a2a34' }, ln);
      for (let i = 0; i < 7; i++) waves.push(el('path', { d: 'M-5 -13 Q7 0 -5 13', stroke: AMBER, 'stroke-width': 3.5, fill: 'none', 'stroke-linecap': 'round', opacity: 0 }, cam));
      // front row: two empty seats for depth, then the three agents
      [360, 1400].forEach(x => { el('rect', { x: x - 60, y: 634, width: 120, height: 120, rx: 26, fill: '#6a1a36' }, cam); el('rect', { x: x - 66, y: 734, width: 132, height: 30, rx: 10, fill: '#4e1028' }, cam); });
      AG.forEach(agent);
      // chapter 5 cards: rubric, follow-up question, partner's notes
      rubric = el('g', { opacity: 0 }, cam);
      el('rect', { x: -118, y: -80, width: 236, height: 144, rx: 14, fill: '#fff4e6', filter: 'url(#aiShadow)' }, rubric);
      T(rubric, -100, -54, 13, 'rubric', { fill: '#6e5a68' }); T(rubric, 100, -54, 13, 'weight', { fill: '#6e5a68', 'text-anchor': 'end' });
      [['clarity', 4, .4], ['structure', 3, .3], ['answers', 5, .3]].forEach(([n, r, w], i) => {
        const y = -28 + i * 24;
        T(rubric, -100, y + 5, 13, n, { fill: INK });
        el('rect', { x: -24, y: y - 6, width: 56, height: 11, rx: 5.5, fill: '#ead9c9' }, rubric);
        bars.push({ n: el('rect', { x: -24, y: y - 6, width: 0, height: 11, rx: 5.5, fill: AG[0].d }, rubric), w: 56 * r / 5 });
        T(rubric, 100, y + 5, 13, `${r}/5·${w}`, { fill: INK, 'text-anchor': 'end' });
      });
      el('line', { x1: -100, y1: 36, x2: 100, y2: 36, stroke: '#e3d2c0' }, rubric);
      T(rubric, -100, 56, 15, 'score', { fill: INK, 'font-family': SANS, 'font-weight': 600 });
      score = T(rubric, 100, 57, 18, '', { fill: AG[0].d, 'text-anchor': 'end', 'font-family': SANS, 'font-weight': 600 });
      bubble = el('g', { opacity: 0 }, cam);
      el('path', { d: 'M-108 -32 H108 Q122 -32 122 -18 V8 Q122 22 108 22 H12 L0 40 L-12 22 H-108 Q-122 22 -122 8 V-18 Q-122 -32 -108 -32 Z', fill: '#fff4e6', filter: 'url(#aiShadow)' }, bubble);
      T(bubble, 0, 0, 15, 'What drove the July dip?', { fill: INK, 'text-anchor': 'middle' });
      laptop = el('g', { opacity: 0 }, cam);
      el('rect', { x: -96, y: -62, width: 192, height: 114, rx: 12, fill: '#1c1128', stroke: AG[2].c, 'stroke-width': 2, filter: 'url(#aiShadow)' }, laptop);
      T(laptop, -80, -38, 13, 'partner · notes', { fill: AG[2].c });
      [150, 110, 132, 88].forEach((w, i) => codes.push({ n: el('rect', { x: -80, y: -24 + i * 18, width: 0, height: 8, rx: 4, fill: ['#a493ff', '#ffc56b', '#e9d8f0', '#3fc1b0'][i] }, laptop), w }));
      cursor = el('rect', { width: 3, height: 12, fill: '#fff4e6' }, laptop);
      // proscenium: curtains, valance (fixed framing, not moved by the camera)
      el('path', { d: 'M-20 0 H305 Q296 300 255 520 Q275 700 240 920 H-20 Z', fill: 'url(#aiCurt)' }, root);
      el('path', { d: 'M1620 0 H1295 Q1304 300 1345 520 Q1325 700 1360 920 H1620 Z', fill: 'url(#aiCurt)' }, root);
      [[248, 520], [1352, 520]].forEach(([x, y]) => el('ellipse', { cx: x, cy: y, rx: 16, ry: 9, fill: '#e8a84a' }, root));
      el('rect', { x: -20, y: -10, width: 1640, height: 78, fill: '#6b1a35' }, root);
      el('path', { d: 'M-20 68' + Array.from({ length: 21 }, (_, i) => ` Q${i * 82 + 21} 104 ${i * 82 + 62} 68`).join(''), fill: '#6b1a35', stroke: '#e8a84a', 'stroke-width': 3 }, root);
      el('line', { x1: -20, y1: 60, x2: 1620, y2: 60, stroke: '#e8a84a', 'stroke-width': 2, opacity: .7 }, root);
      el('rect', { x: -100, y: -100, width: 1800, height: 1100, fill: 'url(#aiVig)', 'pointer-events': 'none' }, root);
      // HUD: the LiveKit room frame, live dot, room pill, feedback card
      frame = el('rect', { x: 292, y: 120, width: 1016, height: 682, rx: 26, fill: 'none', stroke: AMBER, 'stroke-width': 2.5, opacity: .7, pathLength: 100, 'stroke-dasharray': 100 }, root);
      live = el('g', { opacity: 0 }, root);
      el('rect', { x: 306, y: 130, width: 222, height: 26, rx: 13, fill: 'rgba(26,12,32,.8)' }, live);
      T(live, 318, 148, 13, 'LiveKit room · WebRTC', { fill: AMBER });
      el('rect', { x: 1196, y: 130, width: 98, height: 26, rx: 13, fill: 'rgba(26,12,32,.8)' }, live);
      liveDot = el('circle', { cx: 1214, cy: 143, r: 6, fill: '#ff5a5a', filter: 'url(#aiGlow)' }, live);
      T(live, 1228, 148, 13, 'LIVE', { fill: '#fff4e6' });
      pill = el('g', { opacity: 0 }, root);
      el('rect', { x: 620, y: 172, width: 360, height: 40, rx: 20, fill: 'rgba(26,12,32,.88)', stroke: AMBER, 'stroke-width': 2 }, pill);
      T(pill, 800, 198, 17, 'room = learner + 3 agents', { fill: AMBER, 'text-anchor': 'middle' });
      fbCard = el('g', { opacity: 0 }, root);
      el('rect', { x: -248, y: -128, width: 496, height: 250, rx: 18, fill: '#fff4e6', filter: 'url(#aiShadow)' }, fbCard);
      el('rect', { x: -248, y: -128, width: 8, height: 250, rx: 4, fill: AG[0].c }, fbCard);
      T(fbCard, -216, -88, 18, 'Evaluator feedback', { fill: INK, 'font-family': SANS, 'font-weight': 600 });
      T(fbCard, 220, -88, 13, '20 turns', { fill: '#6e5a68', 'text-anchor': 'end' });
      el('line', { x1: -216, y1: -70, x2: 220, y2: -70, stroke: '#e3d2c0' }, fbCard);
      [['clarity', 4], ['structure', 3], ['answers', 5]].forEach(([n, r], i) => {
        const y = -40 + i * 30;
        T(fbCard, -216, y + 5, 14, n, { fill: INK });
        el('rect', { x: -40, y: y - 6, width: 180, height: 12, rx: 6, fill: '#ead9c9' }, fbCard);
        el('rect', { x: -40, y: y - 6, width: 36 * r, height: 12, rx: 6, fill: AG[0].d }, fbCard);
        T(fbCard, 220, y + 5, 14, `${r}/5`, { fill: INK, 'text-anchor': 'end' });
      });
      T(fbCard, -216, 66, 16, 'score', { fill: INK, 'font-family': SANS, 'font-weight': 600 });
      T(fbCard, 220, 68, 26, '0.80', { fill: '#b23a26', 'text-anchor': 'end', 'font-family': SANS, 'font-weight': 600 });
      T(fbCard, -216, 102, 13, 'Strong answers; tighten the middle.', { fill: '#6e5a68' });
    },
    update(p, t, info) {
      const c = info.chapter, L = info.local, R = info.reduced, tt = R ? 0 : t;
      set(root, 'transform', info.mobile ? 'translate(800 450) scale(.92) translate(-800 -450)' : '');
      // camera eases from the previous chapter's framing during the first 40% of a chapter
      const A = CAM[c], B = c ? CAM[c - 1] : [800, 450, 1.08], k = ease(clamp(L * 2.5));
      const cx = lerp(B[0], A[0], k), cy = lerp(B[1], A[1], k), s = lerp(B[2], A[2], k);
      set(cam, 'transform', `translate(800 450) scale(${s}) translate(${-cx} ${-cy})`);
      set(bgc, 'transform', `translate(800 450) scale(${1 + (s - 1) * .4}) translate(${-(800 + (cx - 800) * .4)} ${-(450 + (cy - 450) * .4)})`);
      // ambient: festoon twinkle, footlights, dust in the spotlight, live dot
      bulbs.forEach((b, i) => op(b, R ? .9 : .65 + .35 * Math.sin(t * 2.2 + i * 1.3)));
      foot.forEach((f, i) => op(f, R ? .85 : .7 + .3 * Math.sin(t * 3 + i * 1.7)));
      motes.forEach((m, i) => { const u = (i * .071 + tt * .03) % 1; set(m, 'cx', 330 + (i * 37) % 160 + u * 60 + Math.sin(tt + i) * 8); set(m, 'cy', 570 - u * 460); op(m, R ? 0 : .5 * Math.sin(u * Math.PI)); });
      op(liveDot, R ? 1 : .55 + .45 * Math.sin(t * 4));
      // chapter 1: the room frame draws, agents walk to their seats
      const fd = c ? 1 : ease(clamp(L * 2.2));
      set(frame, 'stroke-dashoffset', 100 * (1 - fd)); op(live, fd);
      op(pill, c === 0 ? clamp((L - .62) * 4) : 0);
      let seated = 0;
      agents.forEach((g, i) => {
        const e = c ? 1 : ease(clamp(L * 2.2 - .45 - i * .22)), walk = e < 1 ? -Math.abs(Math.sin(t * 9 + i)) * 8 : 0;
        if (e > .98) seated++;
        set(g.w, 'transform', `translate(${(1 - e) * 620} ${walk + (R ? 0 : Math.sin(t * 1.6 + i * 2) * 1.5)})`); op(g.w, clamp(e * 3)); op(g.tag, e);
        const blink = !R && (t * .45 + i * .37) % 1 < .035;
        g.eyes.forEach(n => set(n, 'ry', blink ? .8 : 6));
        const talk = (c === 3 && i === 1 && L > .28) || (c === 4 && i === 1 && L > .35 && L < .7);
        set(g.m, 'd', talk ? `M-8 -56 Q0 ${-50 + 6 * Math.abs(Math.sin((R ? L * 40 : t * 14)))} 8 -56` : 'M-8 -56 Q0 -50 8 -56');
        const active = c === 0 || c === 1 || (c === 3 && i === 1) || c === 4 || c === 5;
        op(g.bulb, active ? (R ? 1 : .6 + .4 * Math.sin(t * 3 + i)) : .35);
        if (g.raise) set(g.raise, 'transform', `rotate(${150 * (c === 4 ? ease(clamp((L - .2) * 4)) : 0)} -26 -14)`);
      });
      mw.n.textContent = `1 + ${seated}`;
      cones.forEach((n, i) => op(n, i ? (c === 0 ? .55 * (agents[i - 1] && seated >= i ? 1 : 0) : c === 4 ? .6 : .18) : (R ? .7 : .62 + .08 * Math.sin(t * 1.3))));
      // devices drop in when their chapter arrives
      const showAt = { wh: 1, ll: 2, qw: 2, fb: 2, kk: 3 };
      const cyc = Math.floor(R ? L * 8 : t * 1.4) % 4, order = ['wh', 'll', 'qw', 'kk'];
      for (const key in dev) {
        const d = dev[key], a = c > showAt[key] ? 1 : c === showAt[key] ? ease(clamp(L * 4)) : 0;
        set(d.g, 'transform', `translate(${d.cx} ${d.cy - (1 - a) * 50})`); op(d.g, (key === 'fb' ? a * .55 : a) * (c === 4 ? .3 : 1));
        let on = (key === 'wh' && c === 1) || (key === 'll' && c === 2) || (key === 'qw' && c === 2 && L > .45) || (key === 'kk' && c === 3) || (c === 5 && order[cyc] === key);
        lit(d, on);
      }
      set(lever, 'transform', `rotate(${c < 2 ? -40 : c === 2 ? lerp(-40, 40, ease(clamp((L - .2) / .2))) : 40} 0 -8)`);
      // chapter 2: sound waves to Whisper, transcript, silence timer
      const speaking = c === 1 && L < .55;
      set(mouth, 'ry', speaking ? 2 + 4 * Math.abs(Math.sin(R ? L * 50 : t * 13)) : 2);
      set(arm, 'transform', `rotate(${c === 1 || c === 0 ? Math.sin(tt * 1.5) * 6 : -6} 28 432)`);
      const wave = (x1, y1, x2, y2, on) => waves.forEach((w, i) => {
        const u = (i / waves.length + (R ? 0 : t * .45)) % 1, ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        set(w, 'transform', `translate(${lerp(x1, x2, u)} ${lerp(y1, y2, u)}) rotate(${ang}) scale(${.7 + u * .6})`);
        op(w, on ? Math.sin(u * Math.PI) * .95 : 0);
      });
      if (c === 1) wave(450, 380, 572, 236, speaking);
      else if (c === 3) wave(1120, 236, 460, 380, L > .25);
      else wave(0, 0, 1, 1, false);
      const sil = c === 1 ? clamp((L - .55) / .38) * .8 : 0, ended = sil >= .6;
      set(mw.sb, 'width', 162 * sil); set(mw.sb, 'fill', ended ? GREEN : AMBER);
      mw.sv.textContent = sil.toFixed(2) + ' s';
      mw.st.textContent = ended ? 'turn ends ✓' : speaking ? 'listening…' : 'pause…'; set(mw.st, 'fill', ended ? GREEN : '#c7aed0');
      // captions: learner's words in chapter 2, the agent's streamed reply in chapter 4
      const words = c === 1 ? HEAR.slice(0, Math.ceil(clamp(L / .5) * HEAR.length)) : c === 3 && L > .28 ? SAY.slice(0, 1 + Math.floor((L - .28) / .5 * SAY.length)) : [];
      op(sub, c === 1 || c === 3 ? 1 : 0);
      subPre.textContent = c === 3 ? 'agent ›' : 'you ›'; set(subPre, 'fill', c === 3 ? AG[1].c : AMBER);
      set(subTxt, 'x', c === 3 ? 618 : 600);
      subTxt.textContent = words.join(' ') + (c === 1 && speaking && !R && t % 1 < .5 ? ' ▍' : '');
      // chapter 3: thought path through LiteLLM to Qwen; chapter 4: Qwen to Kokoro
      const td = c < 2 ? 0 : c === 2 ? clamp(L / .5) : 1;
      op(tp, c < 2 ? 0 : c === 2 || c === 5 ? 1 : .35); set(tp, 'stroke-dashoffset', tpLen * (1 - td));
      op(fb, c >= 2 ? .8 : 0);
      const qd = c < 3 ? 0 : c === 3 ? clamp(L / .25) : 1;
      op(qk, c < 3 ? 0 : c === 3 || c === 5 ? 1 : .35); set(qk, 'stroke-dashoffset', qkLen * (1 - qd));
      const pt1 = tp.getPointAtLength(tpLen * (c === 2 ? (L < .5 ? td : (tt * .6) % 1) : 0));
      set(pk1, 'cx', pt1.x); set(pk1, 'cy', pt1.y); op(pk1, c === 2 ? 1 : 0);
      const pt2 = qk.getPointAtLength(qkLen * (c === 3 ? (L < .25 ? qd : (tt * .6) % 1) : 0));
      set(pk2, 'cx', pt2.x); set(pk2, 'cy', pt2.y); op(pk2, c === 3 ? 1 : 0);
      // monitor widgets
      mon.forEach((g, i) => op(g, i === c ? clamp(L * 5) : 0));
      op(mw.ok, c === 2 ? clamp((L - .45) * 5) : 0);
      const f = clamp(L / .3) * 162;
      mw.seg.forEach((r, i) => set(r, 'width', Math.max(0, Math.min([54, 75.6, 32.4][i], f - [0, 54, 129.6][i]))));
      op(mw.lat, c === 3 ? clamp((L - .3) * 5) : 0);
      // chapter 5: rubric fills to 0.80, a follow-up question, the partner types
      const fill = bars.map((b, i) => c === 4 ? ease(clamp((L - .15 - i * .14) / .14)) : 0);
      bars.forEach((b, i) => set(b.n, 'width', b.w * fill[i]));
      const sc = .32 * fill[0] + .18 * fill[1] + .3 * fill[2];
      score.textContent = c === 4 && L > .25 ? sc.toFixed(2) : ''; mw.sc.textContent = sc.toFixed(2);
      const pop = (g, x, y, v) => { set(g, 'transform', `translate(${x} ${y + (1 - v) * 20}) scale(${.85 + .15 * v})`); op(g, v); };
      pop(rubric, 610, 518, c === 4 ? ease(clamp(L * 5)) : 0);
      pop(bubble, 880, 540, c === 4 ? ease(clamp((L - .3) * 5)) : 0);
      pop(laptop, 1140, 522, c === 4 ? ease(clamp((L - .42) * 5)) : 0);
      const ty = c === 4 ? clamp((L - .48) / .45) * 4 : 0;
      codes.forEach((cd, i) => set(cd.n, 'width', cd.w * clamp(ty - i)));
      const ci = Math.min(3, Math.floor(ty)), cw = codes[ci].w * clamp(ty - ci);
      set(cursor, 'x', -78 + cw); set(cursor, 'y', -26 + ci * 18); op(cursor, R || t % 1 < .55 ? 1 : 0);
      // chapter 6: the loop cycles, the turn counter reaches 20, feedback slides in
      op(loop, c === 5 ? .75 : 0); set(loop, 'stroke-dashoffset', -(R ? L * 200 : t * 40));
      arrows.forEach((a, i) => {
        const u = ((R ? L * .5 : t * .09) + i / arrows.length) % 1, q = loop.getPointAtLength(u * loopLen), q2 = loop.getPointAtLength(Math.min(loopLen, u * loopLen + 2));
        set(a, 'transform', `translate(${q.x} ${q.y}) rotate(${Math.atan2(q2.y - q.y, q2.x - q.x) * 180 / Math.PI})`); op(a, c === 5 ? 1 : 0);
      });
      mw.tn.textContent = `${c === 5 ? 1 + Math.floor(clamp(L / .7) * 19) : 1} / 20`;
      const fc = c === 5 ? ease(clamp((L - .7) / .22)) : 0;
      set(fbCard, 'transform', `translate(${765 + (1 - fc) * 760} 400)`); op(fbCard, fc);
    }
  };
})();
