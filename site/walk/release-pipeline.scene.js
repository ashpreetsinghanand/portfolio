// Release pipeline as a railway: a test yard, a build depot, four ring stations, a version board, an SSM depot and laptops.
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const RAIL = 640, ST = [{ x: 470, n: 'dev1' }, { x: 730, n: 'dev' }, { x: 990, n: 'staging' }, { x: 1300, n: 'prod' }];
  let cam, yard, train, cars, lamps = [], people = [], tests = [], board, boardV, sig, sigL, depot, laptops = [], blocks = [], tag, smoke = [];

  function station(g, s, i) {
    const b = el('g', { transform: `translate(${s.x},${RAIL})` }, g);
    el('rect', { x: -70, y: -120, width: 140, height: 90, rx: 6, fill: i === 3 ? '#2f3b52' : '#b9603c' }, b);
    el('path', { d: 'M-84 -118 L0 -160 L84 -118 Z', fill: i === 3 ? '#1e2738' : '#8e3f22' }, b);
    for (let w = 0; w < 3; w++) el('rect', { x: -52 + w * 38, y: -100, width: 24, height: 30, rx: 3, fill: '#fde9c9', opacity: .9 }, b);
    el('rect', { x: -90, y: -30, width: 180, height: 12, fill: '#d8cbb6' }, b);
    const sign = el('g', { transform: 'translate(0,-178)' }, b);
    el('rect', { x: -46, y: -16, width: 92, height: 26, rx: 4, fill: '#20303f' }, sign);
    el('text', { y: 3, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 15 }, sign).textContent = s.n;
    for (let k = 0; k < 2; k++) { const pp = el('g', { transform: `translate(${-60 + k * 26},-30)` }, b); people.push(pp);
      el('rect', { x: -6, y: -26, width: 12, height: 20, rx: 5, fill: ['#2f6f8f', '#c2410c', '#6d5bd0', '#3d8b6e'][(i + k) % 4] }, pp); el('circle', { cy: -32, r: 6, fill: '#b97a50' }, pp); }
    lamps.push(el('circle', { cx: 60, cy: -150, r: 9, fill: '#9aa3ad', stroke: '#20303f', 'stroke-width': 3 }, b));
    if (i === 3) ['region 1', 'region 2', 'region 3'].forEach((r, k) => {
      el('line', { x1: 90, x2: 270, y1: 30 + k * 26, y2: 30 + k * 26, stroke: '#5b4a3a', 'stroke-width': 4 }, b);
      el('text', { x: 280, y: 35 + k * 26, fill: '#5b4a3a', 'font-family': 'JetBrains Mono, monospace', 'font-size': 13 }, b).textContent = r;
    });
  }

  return {
    theme: { rail: '#f6efe3', ink: '#2b211b', muted: '#75685c', accent: '#c2410c', stage: '#f3dcc0', line: 'rgba(60,40,20,.14)', card: 'rgba(255,255,255,.6)' },
    init(svg) {
      const sky = el('linearGradient', { id: 'rpSky', x1: 0, y1: 0, x2: 0, y2: 1 }, el('defs', {}, svg));
      el('stop', { offset: 0, 'stop-color': '#f7c99a' }, sky); el('stop', { offset: 1, 'stop-color': '#fbeedd' }, sky);
      el('rect', { width: 1600, height: 900, fill: 'url(#rpSky)' }, svg);
      el('circle', { cx: 1250, cy: 190, r: 70, fill: '#fff4d6', opacity: .9 }, svg);
      for (let i = 0; i < 4; i++) smoke.push(el('ellipse', { cx: 200 + i * 360, cy: 150 + (i % 2) * 40, rx: 90, ry: 18, fill: '#fff', opacity: .55 }, svg));
      const city = el('g', { fill: '#efc9a3' }, svg);
      [[60,70,120],[140,50,170],[200,80,140],[300,60,190],[380,90,150],[1080,70,160],[1160,50,210],[1220,90,150],[1330,60,180],[1400,80,140],[1490,60,200]].forEach(([x, w, h]) => {
        el('rect', { x, y: 520 - h, width: w, height: h }, city);
        for (let wy = 520 - h + 14; wy < 500; wy += 24) for (let wx = x + 10; wx < x + w - 12; wx += 18) el('rect', { x: wx, y: wy, width: 7, height: 10, fill: '#f7dcc0' }, city);
      });
      el('path', { d: 'M0 560 Q200 470 420 540 T860 520 T1300 530 T1600 500 V900 H0Z', fill: '#e7b98c' }, svg);
      el('path', { d: 'M0 600 Q300 540 600 590 T1200 580 T1600 570 V900 H0Z', fill: '#d9a777' }, svg);
      cam = el('g', {}, svg);
      el('rect', { x: -400, y: RAIL + 10, width: 2400, height: 400, fill: '#c99566' }, cam);
      el('line', { x1: -400, x2: 2000, y1: RAIL, y2: RAIL, stroke: '#4a3a2c', 'stroke-width': 6 }, cam);
      el('line', { x1: -400, x2: 2000, y1: RAIL + 14, y2: RAIL + 14, stroke: '#4a3a2c', 'stroke-width': 6 }, cam);
      for (let x = -400; x < 2000; x += 26) el('rect', { x, y: RAIL - 4, width: 12, height: 24, fill: '#7a5a3e' }, cam);
      // test yard: 40 small test boxes, a handful light up for a PR
      yard = el('g', { transform: 'translate(430,215)' }, cam);
      el('text', { x: 0, y: -14, fill: '#5b4a3a', 'font-family': 'JetBrains Mono, monospace', 'font-size': 14 }, yard).textContent = 'test map · ~6,000 tests';
      for (let i = 0; i < 40; i++) tests.push(el('rect', { x: (i % 8) * 30, y: Math.floor(i / 8) * 30, width: 22, height: 22, rx: 4, fill: '#e9d8c2', stroke: '#b99d7f' }, yard));
      // build depot
      const dep = el('g', { transform: `translate(210,${RAIL})` }, cam);
      el('rect', { x: -80, y: -170, width: 160, height: 150, fill: '#6b7f8e' }, dep);
      el('rect', { x: -50, y: -110, width: 100, height: 90, fill: '#3b4a55' }, dep);
      el('rect', { x: -30, y: -230, width: 26, height: 70, fill: '#55666f' }, dep);
      el('text', { y: -180, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 14 }, dep).textContent = 'build once';
      [330, 600, 860, 1130, 1480, 1700].forEach((x, i) => { const tr = el('g', { transform: `translate(${x},${RAIL - 20})` }, cam);
        el('rect', { x: -5, y: -60, width: 10, height: 60, fill: '#7a5a3e' }, tr);
        el('circle', { cy: -78, r: 30 + (i % 2) * 8, fill: i % 2 ? '#7c9a5a' : '#6b8f4e' }, tr); el('circle', { cx: 16, cy: -66, r: 20, fill: '#86a865' }, tr); });
      el('rect', { x: -400, y: RAIL + 60, width: 2400, height: 26, fill: '#b9855a' }, cam);
      for (let x = -400; x < 2000; x += 90) el('rect', { x, y: RAIL + 70, width: 46, height: 6, rx: 3, fill: '#e8c79f' }, cam);
      ST.forEach((s, i) => station(cam, s, i));
      // version board
      board = el('g', { transform: 'translate(760,300)', opacity: 0 }, cam);
      el('rect', { x: -150, y: -50, width: 300, height: 100, rx: 10, fill: '#1c2530' }, board);
      el('text', { y: -16, 'text-anchor': 'middle', fill: '#9fb3c8', 'font-family': 'JetBrains Mono, monospace', 'font-size': 13 }, board).textContent = 'NEXT VERSION';
      boardV = el('text', { y: 26, 'text-anchor': 'middle', fill: '#ffd27a', 'font-family': 'JetBrains Mono, monospace', 'font-size': 34 }, board);
      // SSM depot for rollback
      depot = el('g', { transform: `translate(1300,${RAIL + 150})`, opacity: 0 }, cam);
      el('rect', { x: -120, y: -40, width: 240, height: 80, rx: 8, fill: '#2f3b52' }, depot);
      el('text', { y: -8, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 14 }, depot).textContent = 'SSM · task defs';
      el('text', { y: 20, 'text-anchor': 'middle', fill: '#9fb3c8', 'font-family': 'JetBrains Mono, monospace', 'font-size': 13 }, depot).textContent = 'v1.7.3 · v1.8.0 (immutable)';
      sig = el('g', { transform: `translate(1420,${RAIL - 150})`, opacity: 0 }, cam);
      el('rect', { x: -6, y: 0, width: 12, height: 150, fill: '#333' }, sig);
      el('rect', { x: -22, y: -60, width: 44, height: 70, rx: 8, fill: '#222' }, sig);
      sigL = el('circle', { cy: -25, r: 14, fill: '#e5484d' }, sig);
      // laptops for desktop OTA
      for (let i = 0; i < 3; i++) {
        const l = el('g', { transform: `translate(${1560 + i * 120},${RAIL - 260 + i * 70})`, opacity: 0 }, cam);
        el('rect', { x: -40, y: -28, width: 80, height: 52, rx: 4, fill: '#2b2f36' }, l);
        el('rect', { x: -34, y: -22, width: 68, height: 40, fill: '#7fd1ae' }, l);
        el('path', { d: 'M-52 26 H52 L44 34 H-44 Z', fill: '#4a4f57' }, l);
        laptops.push(l);
      }
      for (let i = 0; i < 10; i++) blocks.push(el('rect', { width: 12, height: 12, rx: 2, fill: i % 3 ? '#c2410c' : '#7fd1ae', opacity: 0 }, cam));
      // the train: engine + 3 cars, the middle car carries the image digest
      train = el('g', {}, cam); cars = [];
      const eng = el('g', {}, train);
      el('rect', { x: 0, y: -62, width: 96, height: 52, rx: 8, fill: '#c2410c' }, eng);
      el('rect', { x: 60, y: -92, width: 34, height: 32, rx: 4, fill: '#9a3412' }, eng);
      el('rect', { x: 10, y: -84, width: 18, height: 24, fill: '#3b2a20' }, eng);
      [18, 50, 80].forEach(cx => el('circle', { cx, cy: -6, r: 10, fill: '#2b211b' }, eng));
      for (let c = 0; c < 3; c++) {
        const car = el('g', { transform: `translate(${-104 * (c + 1)},0)` }, train);
        el('rect', { x: 0, y: -58, width: 96, height: 46, rx: 5, fill: c === 1 ? '#2f6f8f' : '#3d8b6e' }, car);
        [16, 80].forEach(cx => el('circle', { cx, cy: -6, r: 10, fill: '#2b211b' }, car));
        cars.push(car);
      }
      tag = el('text', { x: -208 + 48, y: -30, 'text-anchor': 'middle', fill: '#fff', 'font-family': 'JetBrains Mono, monospace', 'font-size': 15 }, train);
    },
    update(p, t, info) {
      const c = info.chapter, l = ease(clamp(info.local * 1.25));
      // camera: zoom on the yard first, then follow the train
      const camX = [0, 0, -180, -120, -520, -760][c], camS = [1.25, 1.1, 1, 1, 1.05, 1][c];
      const prevX = [0, 0, 0, -180, -120, -520][c], prevS = [1.25, 1.25, 1.1, 1, 1, 1.05][c];
      const s = lerp(prevS, camS, l), x = lerp(prevX, camX, l);
      cam.setAttribute('transform', `translate(${info.mobile ? x - 60 : x},${(1 - s) * 520}) scale(${s})`);
      smoke.forEach((m, i) => m.setAttribute('cx', (200 + i * 360 + t * (8 + i * 3)) % 1800 - 100));
      // chapter 1: only the tests a PR can break light up
      const lit = [3, 9, 12, 26];
      tests.forEach((r, i) => r.setAttribute('fill', c === 0 && lit.includes(i) ? (i === 12 && l > .7 ? '#e5484d' : '#f59e0b') : c > 0 && lit.includes(i) ? '#7fbf8e' : '#e9d8c2'));
      yard.setAttribute('opacity', c === 0 ? 1 : c === 1 ? 1 - l : 0);
      // train position by chapter
      let tx = 210;
      if (c === 0) tx = -300;
      if (c === 1) tx = lerp(-300, 300, l);
      if (c === 2) { const k = info.local * 3; const seg = Math.min(2, Math.floor(k)); tx = lerp([300, ST[0].x, ST[1].x, ST[2].x][seg] + 50, ST[seg + 1].x + 50, ease(clamp((k - seg) * 1.3))); }
      if (c === 3) tx = ST[3].x + 50;
      if (c === 4) tx = ST[3].x + 50 - Math.sin(Math.PI * clamp(info.local * 1.2)) * 140;
      if (c === 5) tx = ST[3].x + 50;
      train.setAttribute('transform', `translate(${tx},${RAIL})`);
      tag.textContent = c === 4 && info.local > .5 ? 'v1.7.3' : c >= 3 ? 'v1.8.0' : 'img 7c2e';
      cars[1].firstChild.setAttribute('fill', c === 4 && info.local > .5 ? '#6b7280' : '#2f6f8f');
      // station lamps go green as the train passes
      lamps.forEach((lm, i) => {
        let on = c > 2 || (c === 2 && tx >= ST[i].x + 40);
        let col = on ? '#30a46c' : '#9aa3ad';
        if (i === 3 && c === 4) col = info.local < .5 ? '#e5484d' : '#30a46c';
        lm.setAttribute('fill', col);
      });
      people.forEach((pp, k) => { const st = Math.floor(k / 2), on = c > 2 || (c === 2 && tx >= ST[st].x + 40);
        pp.setAttribute('transform', `translate(${-60 + (k % 2) * 26},${-30 - (on && !info.reduced ? Math.abs(Math.sin(t * 5 + k)) * 6 : 0)})`); });
      board.setAttribute('opacity', c === 3 ? clamp(info.local * 3) : 0);
      boardV.textContent = c === 3 && info.local > .45 ? 'v1.8.0' : 'v1.7.3';
      depot.setAttribute('opacity', c === 4 ? clamp(info.local * 3) : 0);
      sig.setAttribute('opacity', c === 4 ? 1 : 0);
      sigL.setAttribute('fill', c === 4 && info.local > .5 ? '#30a46c' : '#e5484d');
      laptops.forEach((lp, i) => lp.setAttribute('opacity', c === 5 ? clamp(info.local * 3 - i * .3) : 0));
      blocks.forEach((b, i) => {
        if (c !== 5) return b.setAttribute('opacity', 0);
        const k = (t * .6 + i / blocks.length) % 1, L = i % 3, sx = ST[3].x + 80, sy = RAIL - 120, ex = 1560 + L * 120, ey = RAIL - 260 + L * 70;
        b.setAttribute('x', lerp(sx, ex, k)); b.setAttribute('y', lerp(sy, ey, k) - Math.sin(k * Math.PI) * 80);
        b.setAttribute('opacity', i % 3 === 0 ? 0 : .9); // only changed blocks travel
      });
    }
  };
})();
