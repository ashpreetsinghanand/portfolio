// GTM lead engine as a night map of the world: leads are stars that arrive from sources, merge, take colours, glow by fit, load into a CRM vault and get campaigns.
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg', MONO = 'JetBrains Mono, monospace', SANS = 'Space Grotesk, sans-serif';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const txt = (parent, s, a) => { const n = el('text', Object.assign({ 'font-family': MONO, 'font-size': 14, fill: '#e8ecf6' }, a), parent); n.textContent = s; return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // coarse outline in lon/lat, projected onto the 1600x900 stage
  // plain equirectangular projection of the whole world
  const P = ([lo, la]) => [800 + lo * 4.1, 430 - la * 4.4];
  const LAND = [
    [[-166, 68], [-156, 71.3], [-140, 69.6], [-128, 70], [-117, 68.8], [-108, 68], [-96, 68.5], [-90, 69.5], [-85, 69], [-87, 64.5], [-93, 63.5], [-94, 59], [-92.5, 57], [-88, 56], [-82.5, 55], [-80, 52], [-79, 55], [-77, 58], [-78, 60.5], [-77, 62.3], [-72, 61.8], [-69, 59], [-65, 60], [-62, 57], [-56, 52.5], [-59, 48], [-64, 48.8], [-64.5, 46], [-61, 45.5], [-66, 43.8], [-70, 43.5], [-70.5, 41.8], [-74, 40.5], [-76, 37], [-75.5, 35.5], [-78, 34], [-81, 31.5], [-80, 27], [-80.5, 25.2], [-82, 26.5], [-83, 29], [-85, 29.8], [-89, 30.3], [-90, 29], [-94, 29.6], [-97, 27.8], [-97.5, 25], [-97.7, 22], [-96, 19], [-94.5, 18.2], [-91, 18.7], [-90.4, 21], [-87, 21.5], [-87.5, 18], [-88, 16], [-84, 15.8], [-83.2, 15], [-83.6, 11], [-82, 9], [-79, 9.5], [-77.5, 8], [-80, 7.3], [-83, 8.3], [-85.7, 10], [-87.5, 13], [-91, 14], [-94, 16], [-96.5, 15.7], [-100, 17], [-105, 19.8], [-105.6, 22.6], [-108, 25.5], [-112.5, 29.5], [-114.7, 31.5], [-113.5, 29], [-110, 23], [-112, 25], [-115, 29.5], [-117, 32.5], [-120.5, 34.5], [-122.5, 37.5], [-124, 40.5], [-124.5, 43], [-124, 46.3], [-124.7, 48.4], [-123, 49], [-125, 50], [-128, 51], [-130, 54.5], [-133, 57], [-137, 58.5], [-140, 59.8], [-146, 60.6], [-150, 59.5], [-152, 58.5], [-157, 57], [-163, 55], [-157, 58.5], [-162, 58.7], [-165, 60.5], [-165, 62.5], [-164, 64.5], [-168, 65.5]],
    [[-80, 73.5], [-72, 72], [-66, 68], [-62, 66.5], [-65, 63], [-72, 63.5], [-78, 64.5], [-73, 67.5], [-82, 70], [-89, 71]],
    [[-85, 21.9], [-80, 23.2], [-75, 20.5], [-77, 19.9], [-82, 22.5]],
    [[-73, 78], [-60, 82], [-30, 83], [-20, 80], [-18, 76], [-22, 70], [-32, 68], [-40, 65], [-43, 60], [-48, 61], [-52, 65], [-54, 69], [-58, 75], [-68, 76]],
    [[-24, 65.5], [-22, 66.4], [-16, 66.5], [-13.5, 65], [-18, 63.4], [-22, 63.8]],
    [[-77, 8], [-72, 12], [-63, 10.7], [-60, 8.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5], [-35, -9], [-39, -13], [-39, -18], [-41, -22], [-45, -23.5], [-48.5, -26], [-53, -34], [-57, -36], [-57, -38.5], [-62, -39], [-65, -42], [-63.5, -42.8], [-65.5, -45], [-67.5, -46.5], [-66, -48], [-69, -51], [-68.5, -53], [-71, -54], [-74, -52], [-75.5, -48], [-74, -44], [-73.5, -38], [-71.5, -32], [-70.3, -18], [-75.5, -15], [-77, -12], [-81, -6], [-80, -2], [-80, 1], [-78.5, 2.5], [-77.5, 4], [-77.5, 7]],
    [[-17, 21], [-16, 24], [-13, 27.5], [-9.5, 30], [-6, 35.8], [-1, 35.5], [3, 36.8], [10, 37.2], [11, 35], [10, 33.5], [15, 32.3], [20, 30.8], [20, 32.5], [23, 32.6], [29, 31], [32.3, 31.3], [34.5, 28], [35.5, 24], [37, 21], [38.5, 18], [42, 13], [43.5, 11.5], [51.2, 11.8], [51, 10.4], [48, 4.5], [44, -1.5], [41, -2], [39.5, -5], [39, -8], [40.5, -11], [40.5, -15.5], [35.5, -21], [35.5, -24], [32.8, -26], [32.5, -28.8], [30, -31.5], [27, -33.5], [22, -34], [18.5, -34], [18, -31], [16.5, -28.5], [14.5, -22], [11.8, -17], [13.5, -12], [12, -6], [9, -1], [9.5, 3], [6, 4.3], [2, 6.3], [-2, 4.8], [-7.5, 4.4], [-11, 6.8], [-13.5, 9.5], [-15, 11], [-17, 14.5]],
    [[49.3, -12], [50.5, -15.5], [49.5, -17], [47.2, -25], [44, -25], [43.3, -22], [44.3, -16.5], [47, -15]],
    [[-9, 43], [-9.5, 39], [-9, 37], [-6, 36.2], [-2, 36.7], [0, 39], [3, 42], [3.5, 43.3], [7, 43.6], [9, 44.3], [10.5, 43], [12.5, 41.5], [16, 38], [16, 39.5], [18.5, 40.2], [16, 41.7], [13.5, 43.6], [12.3, 45.3], [13.7, 45.6], [15.5, 43.5], [19.4, 41.8], [20, 39.5], [22, 37], [23.5, 38], [22.8, 40.5], [26, 40.8], [26, 39.5], [27.3, 37], [28, 36.6], [30.6, 36.7], [33, 36.2], [36, 36.8], [35.8, 34.6], [34.9, 32.5], [34.3, 31.2], [32.6, 30], [34.6, 28], [35, 28], [38.5, 24], [39.2, 21.5], [42.5, 16.5], [43.4, 12.7], [45, 12.8], [49, 14.2], [52.2, 15.6], [55, 17], [57.8, 19], [59.8, 22.4], [56.4, 24.8], [56.4, 26.3], [54.4, 24.3], [51.6, 24.4], [51, 26], [50, 26.8], [48.5, 28.7], [48, 30], [50.2, 30.2], [51.4, 27.9], [54.7, 26.5], [57.3, 25.8], [61.6, 25.2], [66.7, 25.4], [68.2, 23.7], [70, 21], [72.8, 21.3], [73, 19], [74.5, 15], [76, 11], [77.5, 8.1], [78.2, 8.9], [79.8, 10.3], [80.3, 13], [80, 15.5], [82.3, 16.6], [86.5, 20], [87, 21.5], [89, 21.8], [91.5, 22.6], [92.3, 20.7], [94.4, 18], [94.2, 16], [97.5, 16.5], [98.5, 13.2], [98.5, 10], [98.3, 8], [100.3, 6.4], [101.6, 2.8], [103.5, 1.3], [104.2, 1.4], [103.4, 4.8], [102.2, 6.2], [100.3, 8.4], [99.2, 9.2], [100, 12.5], [100.5, 13.5], [102.6, 12.2], [104.3, 10.5], [105, 8.6], [106.7, 10.4], [109.3, 11.7], [108.8, 15.4], [106.6, 17.5], [105.7, 19], [107.4, 21.5], [109.7, 21.5], [111, 21.4], [113.5, 22.2], [117, 23.5], [119.5, 25.5], [121.6, 28], [121.8, 30.8], [120.5, 33], [119.2, 35], [122.5, 36.9], [120.6, 37.6], [118, 38.5], [117.6, 39.2], [119.4, 39.6], [121.5, 40.9], [122.2, 39.4], [124.3, 39.9], [126.6, 37.8], [126.4, 34.5], [129.3, 35.2], [129.5, 36.9], [128.5, 38.5], [127.8, 39.8], [129.7, 40.9], [129.8, 42.4], [131.2, 42.7], [133.2, 42.8], [135.6, 43.9], [138.2, 46.7], [140.4, 48.8], [140.5, 51.2], [141.4, 53], [137.2, 54], [135.1, 54.7], [136.8, 56.5], [140.3, 57.7], [143, 59.3], [148, 59.4], [152.8, 59], [155, 59.3], [156.8, 61.6], [160, 61.8], [163.3, 62.5], [164.2, 62.3], [162.8, 61.6], [160.1, 60.5], [159.3, 58.7], [156.8, 57.8], [156, 56], [155.5, 55], [156.4, 51.2], [158.5, 52.9], [160, 54.3], [162.1, 56.1], [163.2, 57.6], [162.1, 58.2], [163.6, 59.9], [166, 60.3], [170.4, 60], [172.7, 61.3], [177.5, 62.6], [179.2, 62.3], [180, 65], [180, 68.9], [176, 69.8], [170.5, 70], [167, 69.6], [160.9, 69.4], [159.7, 70.8], [152, 70.8], [143.5, 72.8], [139.8, 71.5], [131.3, 70.8], [129.7, 71.2], [128.5, 72.8], [127.4, 73.6], [118.8, 73.6], [113.6, 73.3], [112.1, 73.8], [109.4, 73.2], [107, 73.2], [110.6, 74], [112.7, 76], [106, 77.4], [104.7, 77.7], [101, 79.5], [99.4, 78], [91, 75.6], [86.8, 74.4], [87.2, 73], [80.5, 73.6], [80.8, 72.4], [74, 72.1], [72.8, 72.2], [72.6, 69], [68.5, 68], [66.9, 69.5], [68.6, 73], [62.3, 70], [58.8, 68.9], [54.5, 68.8], [53.5, 68.2], [44.2, 68.6], [43.5, 68.5], [46.3, 66.7], [44.5, 66.1], [40, 64.5], [38, 64.3], [34.8, 65.9], [33.9, 66.8], [38.4, 66], [41.1, 66.8], [41, 67.5], [33.2, 69.3], [28.4, 70.8], [25, 71], [23, 70.2], [19, 69.8], [16, 68.6], [14.6, 67.8], [12.4, 65.9], [10.5, 64.5], [8.5, 63.5], [5, 61.9], [5, 59.4], [5.7, 58.6], [7, 58.1], [8.4, 58.3], [10.4, 59.5], [11, 58.9], [11.8, 57.4], [12.6, 56.3], [14.2, 55.4], [16.4, 56.6], [16.9, 58.7], [18.8, 60], [17.5, 61.5], [21.5, 64.9], [25.4, 65.1], [24.7, 64.3], [21.3, 62.6], [21.5, 60.7], [23.3, 59.8], [28, 60.5], [29.1, 59.9], [26.3, 59.5], [24, 58.3], [24.4, 57.4], [21.1, 56.8], [21.1, 55.7], [19.7, 54.4], [17.6, 54.9], [14.5, 54], [11, 54], [10, 54.9], [10.4, 57.7], [8.1, 56.5], [8.1, 53.5], [6.6, 53.5], [4.7, 53.1], [3.6, 51.3], [1.6, 50.9], [1, 49.6], [-1.3, 49.6], [-1.9, 48.6], [-4.6, 48.7], [-4.6, 47.9], [-1.2, 46], [-1.5, 43.4], [-4.3, 43.4], [-8, 43.7]],
    [[-5.7, 50], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-1.5, 55], [-2.1, 56], [-1.8, 57.6], [-3.8, 57.6], [-5, 58.6], [-6.2, 56.8], [-5.6, 55.3], [-3, 54.9], [-3.2, 53.4], [-4.7, 52.8], [-5.3, 51.7], [-3, 51.4], [-4.2, 51.2]],
    [[-6, 52.2], [-6.2, 53.9], [-7.6, 55.2], [-10, 54.2], [-9.7, 53], [-10.4, 51.8], [-8, 51.6]],
    [[79.9, 9.8], [81.8, 7.5], [81.2, 6.2], [80.1, 6], [79.7, 8.2]],
    [[130.6, 31.2], [131.4, 33], [132.4, 34], [135, 34.6], [136.8, 34.3], [139.9, 35], [140.9, 36.9], [141.9, 39.2], [141.4, 41.4], [140.3, 41.2], [139.9, 40], [139.4, 38.1], [136.9, 37.1], [135.5, 35.6], [132.6, 35.4], [130.2, 33.6], [129.8, 32.6]],
    [[140, 42.3], [141.4, 45.4], [145.3, 44.3], [145.5, 43.3], [143.3, 42], [141.4, 42.6]],
    [[120.1, 23], [121.5, 25.3], [122, 24.8], [120.8, 22]],
    [[119.8, 16.4], [120.6, 18.5], [122.3, 18.5], [122, 16], [124, 13], [121.5, 13.8], [120.6, 14.4]],
    [[122, 7], [124, 8.3], [126.6, 7.3], [126.3, 6.3], [125.4, 5.6], [123.7, 7.7]],
    [[109, 1.5], [110.4, -1.7], [114, -3.4], [116.2, -4], [116.6, -1.5], [118.9, 1], [117.9, 4.1], [119.2, 5.4], [116.7, 7], [113, 3.2], [111, 1.9]],
    [[95.3, 5.6], [97.5, 5.2], [100.6, 2.1], [103.8, -1], [106, -3.1], [105.8, -5.8], [104.5, -5.9], [102.6, -4.2], [100.1, -0.6], [98.6, 1.8]],
    [[105.2, -6.8], [108.5, -6.4], [112.6, -6.9], [114.6, -7.8], [114.4, -8.7], [108.3, -7.8], [106.4, -7.4]],
    [[119.4, -5.4], [120.4, -5.5], [120.9, -2.6], [121.7, -4.9], [123.2, -4.6], [121.9, -1.9], [123.3, -0.6], [121, 0.4], [124.6, 1.4], [120.2, 0.2], [119.8, -1]],
    [[131, -1], [134.1, -1.1], [138, -1.6], [141, -2.6], [144.6, -3.9], [147.6, -6.1], [147.9, -8], [150.8, -10.3], [147.1, -10.1], [144.7, -7.6], [142.6, -9.3], [141, -9.1], [139.1, -8.1], [137.6, -8.4], [138.7, -6.8], [134.2, -4], [132, -2.8]],
    [[114, -22], [114.2, -26.3], [115, -29.5], [115, -34], [118, -35], [123.5, -34], [126, -32.3], [131, -31.5], [134.3, -32.6], [137.8, -35.6], [138.4, -34.4], [140.6, -38], [143.6, -38.8], [146.3, -39], [150, -37.5], [153, -31], [153.6, -28], [153, -25.3], [150.5, -22.4], [149, -20.6], [146.3, -18.9], [145.4, -14.9], [142.5, -10.7], [141.6, -12.9], [141.1, -17], [139.3, -17.4], [135.9, -15], [136.9, -12.2], [132.6, -11.6], [130.6, -12.5], [129.4, -14.4], [126.1, -14.1], [124.2, -16.3], [122.2, -18.2], [121, -19.5], [117, -20.6]],
    [[145, -40.8], [148.3, -40.9], [148, -43.2], [146, -43.6]],
    [[172.7, -34.4], [174.3, -35.3], [175.9, -37.5], [178.5, -37.7], [177, -39.3], [175.2, -41.6], [174.6, -41.2], [174.6, -39.8], [173.8, -39.1], [174.6, -37.7]],
    [[172.6, -40.5], [174.2, -41.7], [172.7, -43.4], [171.2, -44.5], [169.3, -46.6], [166.7, -46.2], [168.3, -44.1], [171, -42.5]]
  ].map(poly => poly.map(P));
  // inland seas cut back out of the land
  const SEAS = [
    [[27.5, 42.5], [28, 45.3], [30.5, 46.5], [33.5, 44.5], [36.5, 45.3], [39.7, 47], [41.5, 42], [36, 41.5], [31, 41.2], [29, 41.1]],
    [[47, 45.5], [50, 46.5], [53, 45.3], [51.5, 41.8], [53, 40.5], [54, 37.3], [50.5, 37], [49, 38.3], [49.5, 40.5]]
  ].map(poly => poly.map(P));
  const inPoly = (x, y) => poly => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const inside = (x, y) => LAND.some(inPoly(x, y)) && !SEAS.some(inPoly(x, y));

  const SRC = [{ n: 'Apify', x: 330, y: 470, c: '#7dd3fc' }, { n: 'Hunter', x: 636, y: 262, c: '#f9a8d4' }, { n: 'GitHub', x: 1456, y: 298, c: '#c4b5fd' }, { n: 'IPEDS', x: 1456, y: 480, c: '#5eead4' }, { n: 'CSV', x: 640, y: 700, c: '#fcd34d' }];
  // where the 2.08M leads actually are: [lon, lat, share in thousands, spread in degrees]
  const HOT = [[78, 22, 485, 6], [-85, 38, 200, 8], [-118, 37, 120, 5], [112, 32, 122, 7], [-47, -15, 79, 7], [-79, 45, 57, 4], [70, 30, 53, 3], [-1, 53, 51, 2], [10, 51, 49, 3], [90, 24, 36, 2], [2, 47, 35, 3], [7, 8, 33, 3], [-4, 40, 32, 3], [110, -6, 31, 4], [-62, -34, 26, 4], [138, 36, 26, 2], [127, 37, 23, 1.5], [147, -33, 22, 4], [31, 29, 20, 2], [33, 39, 19, 3], [-74, 5, 18, 3], [-100, 21, 13, 4], [37, 0, 12, 2], [26, -28, 12, 3], [122, 13, 12, 2], [106, 16, 14, 2], [19, 52, 14, 2], [12, 43, 14, 2], [80, 7, 14, 1]];
  const HOT_SUM = HOT.reduce((a, h) => a + h[2], 0);
  const PERS = [['student', '#5eead4'], ['graduate', '#60a5fa'], ['professional', '#fbbf24'], ['recruiter', '#f472b6'], ['founder', '#a78bfa']];
  const VAULT = { x: 1205, y: 545 }, GOLD = '#ffe2a0';
  const leads = [], dups = [], stars = [], flashes = [], dncRings = [], beams = [], tags = [], marks = [];
  let world, cam, beaconG = [], vault, vaultGlow, hud, hudT, hudV, hudS, legend, funnel, bars = [], dncTag, nonDnc = [];

  function card(parent, x, y, w, h) {
    const g = el('g', { transform: `translate(${x},${y})` }, parent);
    el('rect', { width: w, height: h, rx: 12, fill: '#0d1530', 'fill-opacity': .88, stroke: '#f5c451', 'stroke-opacity': .35 }, g);
    return g;
  }
  function tag(parent, s, color) {
    const g = el('g', { opacity: 0 }, parent);
    el('line', { x1: 0, y1: 0, x2: 16, y2: -24, stroke: color, 'stroke-width': 1.5 }, g);
    el('rect', { x: 16, y: -42, width: s.length * 8.6 + 18, height: 26, rx: 13, fill: '#0d1530', stroke: color }, g);
    txt(g, s, { x: 25, y: -24, fill: color, 'font-size': 14 });
    return g;
  }

  return {
    theme: { rail: '#0f1424', ink: '#e8ecf6', muted: '#a7b1c8', accent: '#f5c451', stage: '#070b1a', card: 'rgba(255,255,255,.04)', line: 'rgba(255,255,255,.13)', slabel: '#a7b6dc', stitle: '#f3f5fb' },
    init(svg) {
      const defs = el('defs', {}, svg);
      const sky = el('radialGradient', { id: 'gtmSky', cx: .55, cy: .45, r: .75 }, defs);
      el('stop', { offset: 0, 'stop-color': '#1a2350' }, sky); el('stop', { offset: .6, 'stop-color': '#0c1230' }, sky); el('stop', { offset: 1, 'stop-color': '#050816' }, sky);
      const glow = el('filter', { id: 'gtmGlow', x: -1, y: -1, width: 3, height: 3 }, defs);
      el('feGaussianBlur', { stdDeviation: 2.4, result: 'b' }, glow);
      const m = el('feMerge', {}, glow); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
      const vg = el('linearGradient', { id: 'gtmVault', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
      el('stop', { offset: 0, 'stop-color': '#8a6a1c' }, vg); el('stop', { offset: .5, 'stop-color': '#f5c451' }, vg); el('stop', { offset: 1, 'stop-color': '#8a6a1c' }, vg);
      const halo = el('radialGradient', { id: 'gtmHalo' }, defs);
      el('stop', { offset: 0, 'stop-color': '#f5c451', 'stop-opacity': .55 }, halo); el('stop', { offset: 1, 'stop-color': '#f5c451', 'stop-opacity': 0 }, halo);
      el('rect', { width: 1600, height: 900, fill: 'url(#gtmSky)' }, svg);
      for (let i = 0; i < 90; i++) stars.push(el('circle', { cx: rnd() * 1600, cy: rnd() * 900, r: rnd() * 1.2 + .4, fill: '#cfd8ff' }, svg));
      world = el('g', {}, svg);
      cam = el('g', {}, world);
      // faint graticule
      for (let la = -60; la <= 75; la += 15) el('path', { d: `M-200 ${P([0, la])[1]} H1800`, fill: 'none', stroke: '#8fa6ff', 'stroke-opacity': la ? .07 : .14 }, cam);
      for (let lo = -180; lo <= 180; lo += 30) el('path', { d: `M${P([lo, 0])[0]} 60 V800`, fill: 'none', stroke: '#8fa6ff', 'stroke-opacity': .06 }, cam);
      // the continents as a dot grid
      let d1 = '', d2 = ''; const grid = [];
      for (let y = 60; y < 800; y += 12) for (let x = 36; x < 1570; x += 12) {
        const xx = x + ((y / 12) % 2) * 6;
        if (!inside(xx, y)) continue;
        grid.push([xx, y]);
        if (rnd() < .12) d2 += `M${xx} ${y}h0`; else d1 += `M${xx} ${y}h0`;
      }
      el('path', { d: d1, stroke: '#3a54a0', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, cam);
      el('path', { d: d2, stroke: '#5a78cc', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, cam);
      // leads: placed in proportion to where the real ones are (India, US, China first)
      const lg = el('g', { filter: 'url(#gtmGlow)' }, cam);
      while (leads.length < 250) {
        let w = rnd() * HOT_SUM, h = 0; while ((w -= HOT[h][2]) > 0) h++;
        const u = Math.max(1e-6, rnd()), v = rnd(), g = Math.sqrt(-2 * Math.log(u)) * HOT[h][3];
        const [gx, gy] = P([HOT[h][0] + g * Math.cos(6.283 * v), HOT[h][1] + g * Math.sin(6.283 * v)]);
        if (!inside(gx, gy)) continue;
        const L = { x: gx + (rnd() - .5) * 6, y: gy + (rnd() - .5) * 6, src: Math.floor(rnd() * 5), pers: Math.floor(rnd() * 5), fit: rnd() ** 1.4, a: rnd() * .78, dnc: false };
        L.sweep = clamp((L.x - 60) / 1480) * .7;
        L.dot = el('circle', { r: 2.6, fill: GOLD, opacity: 0 }, lg);
        leads.push(L);
      }
      leads.forEach((L, i) => { L.dnc = i % 13 === 5; if (!L.dnc) nonDnc.push(i); });
      for (let j = 0; j < 62; j++) {
        const t = j * 4, a = rnd() * 6.28;
        dups.push({ t, ox: Math.cos(a) * 9, oy: Math.sin(a) * 9, src: (leads[t].src + 2) % 5, a: rnd() * .78, m: .05 + .7 * j / 62, dot: el('circle', { r: 2.6, fill: GOLD, opacity: 0 }, lg) });
        flashes.push(el('circle', { r: 4, fill: 'none', stroke: '#fff7d6', 'stroke-width': 1.6, opacity: 0 }, cam));
      }
      leads.forEach(L => { if (L.dnc) dncRings.push([L, el('circle', { cx: L.x, cy: L.y, r: 7, fill: 'none', stroke: '#f87171', 'stroke-width': 1.8, opacity: 0 }, cam)]); });
      // university and company markers on the map
      for (let i = 0; i < 28; i++) {
        const L = leads[(i * 9 + 3) % leads.length], uni = i % 2 === 0, g = el('g', { transform: `translate(${L.x + 7},${L.y - 7})`, opacity: 0 }, cam);
        if (uni) el('path', { d: 'M0 -5 L6 0 L0 5 L-6 0Z', fill: '#22d3ee', stroke: '#0b1430' }, g);
        else el('rect', { x: -4, y: -4, width: 8, height: 8, rx: 1.5, fill: '#fbbf24', stroke: '#0b1430' }, g);
        marks.push(g);
      }
      for (let b = 0; b < 18; b++) beams.push(el('line', { x1: VAULT.x, y1: VAULT.y - 40, stroke: '#ffe2a0', 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: 0 }, cam));
      // fit callouts on three leads near the middle
      const near = (x, y, skip) => leads.reduce((b, L, i) => !L.dnc && !skip.includes(i) && Math.hypot(L.x - x, L.y - y) < Math.hypot(leads[b].x - x, leads[b].y - y) ? i : b, nonDnc[0]);
      const fits = [];
      [[1120, 330, .91], [830, 205, .78], [440, 260, .52]].forEach(([x, y, f]) => {
        const i = near(x, y, fits); fits.push(i); leads[i].fit = f; leads[i].hi = true;
        const g = tag(cam, 'fit ' + f.toFixed(2), f > .7 ? '#ffe2a0' : '#a7b1c8'); g.setAttribute('transform', `translate(${leads[i].x},${leads[i].y})`); tags.push(g);
      });
      const dn = leads.find(L => L.dnc && L.x > 780 && L.x < 960 && L.y > 160 && L.y < 330) || leads.find(L => L.dnc);
      dncTag = tag(cam, 'do-not-contact · skipped', '#f87171'); dncTag.setAttribute('transform', `translate(${dn.x},${dn.y})`);
      // source beacons
      SRC.forEach(s => {
        const g = el('g', { transform: `translate(${s.x},${s.y})` }, world);
        const ring = el('circle', { r: 14, fill: 'none', stroke: s.c, 'stroke-width': 1.5 }, g);
        el('circle', { r: 9, fill: s.c, filter: 'url(#gtmGlow)' }, g);
        el('circle', { r: 4, fill: '#fff' }, g);
        el('rect', { x: -38, y: 18, width: 76, height: 24, rx: 12, fill: '#0d1530', stroke: s.c, 'stroke-opacity': .6 }, g);
        txt(g, s.n, { y: 35, 'text-anchor': 'middle', fill: s.c, 'font-size': 13 });
        beaconG.push([g, ring]);
      });
      // CRM vault: a stack of three glowing discs
      vault = el('g', { transform: `translate(${VAULT.x},${VAULT.y})`, opacity: 0 }, world);
      vaultGlow = el('ellipse', { cx: 0, cy: 10, rx: 110, ry: 80, fill: 'url(#gtmHalo)' }, vault);
      el('ellipse', { cx: 0, cy: 62, rx: 70, ry: 12, fill: '#000', opacity: .35 }, vault);
      for (let k = 2; k >= 0; k--) {
        const y = -30 + k * 30;
        el('rect', { x: -55, y, width: 110, height: 26, fill: 'url(#gtmVault)' }, vault);
        el('ellipse', { cx: 0, cy: y + 26, rx: 55, ry: 11, fill: '#8a6a1c' }, vault);
        el('ellipse', { cx: 0, cy: y, rx: 55, ry: 11, fill: '#ffe7a3', stroke: '#8a6a1c' }, vault);
      }
      txt(vault, 'CRM', { y: 25, 'text-anchor': 'middle', fill: '#1b1404', 'font-family': SANS, 'font-size': 18, 'font-weight': 600 });
      // HUD card (bottom right, over the Southern Ocean)
      hud = card(world, 1098, 636, 222, 98);
      hudT = txt(hud, '', { x: 16, y: 26, fill: '#a7b6dc', 'font-size': 13 });
      hudV = txt(hud, '', { x: 16, y: 62, fill: '#ffe2a0', 'font-family': SANS, 'font-size': 30, 'font-weight': 600 });
      hudS = txt(hud, '', { x: 16, y: 84, fill: '#cfd6e8', 'font-size': 13 });
      // persona legend (bottom left, over the South Pacific)
      legend = card(world, 190, 520, 240, 216);
      txt(legend, 'persona', { x: 16, y: 26, fill: '#a7b6dc', 'font-size': 13 });
      PERS.forEach(([n, c], i) => { el('circle', { cx: 24, cy: 46 + i * 22, r: 5, fill: c }, legend); txt(legend, n, { x: 38, y: 51 + i * 22, 'font-size': 14 }); });
      el('path', { d: 'M24 158 L30 163 L24 168 L18 163Z', fill: '#22d3ee' }, legend);
      txt(legend, '34K universities', { x: 38, y: 168, 'font-size': 14 });
      el('rect', { x: 20, y: 181, width: 9, height: 9, rx: 1.5, fill: '#fbbf24' }, legend);
      txt(legend, '244K companies', { x: 38, y: 190, 'font-size': 14 });
      // campaign funnel (same spot)
      funnel = card(world, 190, 520, 250, 216);
      txt(funnel, 'campaign funnel', { x: 16, y: 26, fill: '#a7b6dc', 'font-size': 13 });
      [['sent', '9,880', 1, '#ffe2a0'], ['open', '2,470 · 25%', .25, '#5eead4'], ['click', 'tracked', .08, '#60a5fa'], ['reply', 'tracked', .03, '#a78bfa'], ['DNC', '120 skipped', .012, '#f87171']].forEach(([n, v, w, c], i) => {
        const y = 44 + i * 34;
        txt(funnel, n, { x: 16, y: y + 12, 'font-size': 13, fill: '#cfd6e8' });
        txt(funnel, v, { x: 234, y: y + 12, 'font-size': 13, fill: c, 'text-anchor': 'end' });
        el('rect', { x: 16, y: y + 18, width: 218, height: 6, rx: 3, fill: '#ffffff', opacity: .08 }, funnel);
        bars.push([el('rect', { x: 16, y: y + 18, width: 0, height: 6, rx: 3, fill: c }, funnel), Math.max(6, 218 * w)]);
      });
    },
    update(p, t, info) {
      const c = info.chapter, L = info.local, R = info.reduced;
      // camera: zoom on the merges and the fit scores, wide for loading and campaigns
      const F = [[800, 430, 1], [1000, 330, 1.28], [820, 430, 1.04], [820, 330, 1.16], [800, 430, 1], [800, 430, 1]];
      const a = F[Math.max(0, c - 1)], b = F[c], k = ease(clamp(L * 2.5));
      const fx = lerp(a[0], b[0], k), fy = lerp(a[1], b[1], k), s = lerp(a[2], b[2], k);
      cam.setAttribute('transform', `translate(800,450) scale(${s}) translate(${-fx},${-fy})`);
      world.setAttribute('transform', info.mobile ? 'translate(800,450) scale(.74) translate(-800,-450)' : '');
      stars.forEach((st, i) => st.setAttribute('opacity', R ? .5 : .25 + .45 * (.5 + .5 * Math.sin(t * (.6 + (i % 7) * .2) + i))));

      // which leads a campaign beam is reaching right now
      const hit = new Set();
      beams.forEach((bm, i) => {
        if (c !== 5) return bm.setAttribute('opacity', 0);
        // each beam runs its own staggered wave, so some are always in flight
        const v = L * 4 + i / beams.length, ph = v % 1, T = leads[nonDnc[(Math.floor(v) * 41 + i * 13) % nonDnc.length]], kk = ease(clamp(ph * 1.6));
        bm.setAttribute('x2', lerp(VAULT.x, T.x, kk)); bm.setAttribute('y2', lerp(VAULT.y - 40, T.y, kk));
        bm.setAttribute('opacity', .75 * clamp(L * 10) * (1 - clamp((ph - .8) * 5)));
        if (kk >= 1) hit.add(T);
      });

      leads.forEach((Ld, i) => {
        const d = Ld.dot, tw = R ? 1 : .82 + .18 * Math.sin(t * 2 + i * 1.7);
        let x = Ld.x, y = Ld.y, r = 2.6, fill = GOLD, op = tw;
        if (c === 0) {
          const kk = clamp((L - Ld.a) / .14), S = SRC[Ld.src];
          if (L < Ld.a) op = 0;
          else if (kk < 1) { const e = ease(kk); x = lerp(S.x, Ld.x, e); y = lerp(S.y, Ld.y, e) - Math.sin(kk * Math.PI) * 40; fill = S.c; r = 3; }
        }
        if (c >= 2) fill = c > 2 || L > Ld.sweep ? PERS[Ld.pers][1] : GOLD;
        if (c >= 3) { const g = c === 3 ? ease(clamp(L * 1.6)) : 1; r = lerp(2.6, 1.6 + Ld.fit * 4.6, g); op *= lerp(1, .3 + .7 * Ld.fit, g); }
        if (c === 4) op *= lerp(1, .55, clamp(L * 5));
        if (Ld.hi && c === 3) { r += .8; op = 1; }
        if (c === 5) { if (Ld.dnc) { op = .35; fill = '#f87171'; } if (hit.has(Ld)) { fill = '#ffffff'; r += 1.6; op = 1; } }
        d.setAttribute('cx', x); d.setAttribute('cy', y); d.setAttribute('r', r); d.setAttribute('fill', fill); d.setAttribute('opacity', op);
      });

      dups.forEach((D, j) => {
        const T = leads[D.t], d = D.dot, f = flashes[j];
        let x = T.x + D.ox, y = T.y + D.oy, op = 1, fill = GOLD, fo = 0, fr = 4;
        if (c === 0) {
          const kk = clamp((L - D.a) / .14), S = SRC[D.src];
          if (L < D.a) op = 0;
          else if (kk < 1) { const e = ease(kk); x = lerp(S.x, x, e); y = lerp(S.y, y, e) - Math.sin(kk * Math.PI) * 40; fill = S.c; }
        } else if (c === 1) {
          const kk = clamp((L - D.m) / .1);
          x = T.x + D.ox * (1 - ease(kk)); y = T.y + D.oy * (1 - ease(kk)); op = kk < 1 ? 1 : 0;
          const ff = clamp((L - D.m - .1) / .18);
          if (kk >= 1 && ff < 1) { fo = 1 - ff; fr = 3 + ff * 14; }
        } else if (c === 4) {
          // reused as particles streaming into the vault
          const ph = (L * 2.2 + j / dups.length) % 1, S = leads[(j * 7) % leads.length], e = ease(ph);
          x = lerp(S.x, VAULT.x, e); y = lerp(S.y, VAULT.y - 40, e) - Math.sin(ph * Math.PI) * 60;
          op = Math.sin(ph * Math.PI) * clamp(L * 8) * clamp((1 - L) * 8); fill = '#fff7dd';
        } else op = 0;
        d.setAttribute('cx', x); d.setAttribute('cy', y); d.setAttribute('r', c === 4 ? 3.4 : 2.6); d.setAttribute('fill', fill); d.setAttribute('opacity', op);
        f.setAttribute('cx', T.x); f.setAttribute('cy', T.y); f.setAttribute('r', fr); f.setAttribute('opacity', fo);
      });

      marks.forEach((g, i) => g.setAttribute('opacity', c === 2 ? clamp((L - .3 - i / marks.length * .4) * 6) : c > 2 ? .35 : 0));
      tags.forEach((g, i) => g.setAttribute('opacity', c === 3 ? clamp((L - .35 - i * .12) * 6) : 0));
      dncRings.forEach(([, rg]) => rg.setAttribute('opacity', c === 5 ? clamp(L * 6) : 0));
      dncTag.setAttribute('opacity', c === 5 ? clamp((L - .1) * 6) : 0);
      beaconG.forEach(([g, ring], i) => {
        g.setAttribute('opacity', c === 0 ? 1 : c === 1 ? 1 - clamp(L * 3) : 0);
        ring.setAttribute('r', R ? 16 : 14 + ((t * .8 + i * .2) % 1) * 14);
        ring.setAttribute('opacity', R ? .6 : 1 - ((t * .8 + i * .2) % 1));
      });
      vault.setAttribute('opacity', c === 4 ? clamp(L * 4) : c === 5 ? 1 : 0);
      vaultGlow.setAttribute('opacity', R ? .6 : .5 + .25 * Math.sin(t * 2.4));
      legend.setAttribute('opacity', c === 2 ? clamp(L * 4) : c === 3 ? 1 - clamp(L * 4) : 0);
      funnel.setAttribute('opacity', c === 5 ? clamp(L * 4) : 0);
      bars.forEach(([rc, w], i) => rc.setAttribute('width', c === 5 ? w * ease(clamp(L * 1.8 - .15 - i * .14)) : 0));

      const H = [
        ['cost per lead', '~$0.014', `${(2.6 * clamp(L / .9)).toFixed(2)}M raw leads`],
        ['unique leads', fmt(lerp(2600000, 2080617, ease(clamp((L - .05) * 1.3)))), 'key = lower(trim(email))'],
        ['accounts matched', fmt(278550 * ease(clamp(L * 1.4))), 'IPEDS + company domains'],
        ['fit(p) = Σ wᵢ·fᵢ(p)', L > .35 ? '0.78' : '—', 'best fits go first'],
        ['leads loaded', fmt(2080617 * ease(clamp(L * 1.2))), `${fmt(278550 * ease(clamp(L * 1.2)))} accounts`],
        ['sends', fmt(9880 * ease(clamp(L * 1.5))), 'audience ∖ DNC']
      ][c];
      if (hudT.textContent !== H[0]) hudT.textContent = H[0];
      hudV.textContent = H[1]; hudS.textContent = H[2];
    }
  };
})();
