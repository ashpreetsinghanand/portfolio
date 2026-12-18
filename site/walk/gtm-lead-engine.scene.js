// GTM lead engine as a night map of North America: leads are stars that arrive from sources, merge, take colours, glow by fit, load into a CRM vault and get campaigns.
window.SCENE = (() => {
  const NS = 'http://www.w3.org/2000/svg', MONO = 'JetBrains Mono, monospace', SANS = 'Space Grotesk, sans-serif';
  const el = (tag, a = {}, parent) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); if (parent) parent.appendChild(n); return n; };
  const txt = (parent, s, a) => { const n = el('text', Object.assign({ 'font-family': MONO, 'font-size': 14, fill: '#e8ecf6' }, a), parent); n.textContent = s; return n; };
  const lerp = (a, b, t) => a + (b - a) * t, clamp = t => Math.max(0, Math.min(1, t)), ease = t => t * t * (3 - 2 * t);
  const fmt = n => Math.round(n).toLocaleString('en-US');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // coarse outline in lon/lat, projected onto the 1600x900 stage
  // conic-ish bend: the coasts far from 100°W sit lower, like a real map of the continent
  const P = ([lo, la]) => [330 + (lo + 168) * 8.2, 140 + (75 - la) * 9 + ((lo + 100) / 50) ** 2 * 40];
  const LAND = [
    [[-166, 68], [-156, 71.3], [-140, 69.6], [-128, 70], [-117, 68.8], [-108, 68], [-96, 68.5], [-90, 69.5], [-85, 69], [-87, 64.5], [-93, 63.5], [-94, 59], [-92.5, 57], [-88, 56], [-82.5, 55], [-80, 52], [-79, 55], [-77, 58], [-78, 60.5], [-77, 62.3], [-72, 61.8], [-69, 59], [-65, 60], [-62, 57], [-56, 52.5], [-59, 48], [-64, 48.8], [-64.5, 46], [-61, 45.5], [-66, 43.8], [-70, 43.5], [-70.5, 41.8], [-74, 40.5], [-76, 37], [-75.5, 35.5], [-78, 34], [-81, 31.5], [-80, 27], [-80.5, 25.2], [-82, 26.5], [-83, 29], [-85, 29.8], [-89, 30.3], [-90, 29], [-94, 29.6], [-97, 27.8], [-97.5, 25], [-97.7, 22], [-96, 19], [-94.5, 18.2], [-91, 18.7], [-90.4, 21], [-87, 21.5], [-87.5, 18], [-88, 16], [-84, 15.8], [-83.2, 15], [-83.6, 11], [-82, 9], [-79, 9.5], [-77.5, 8], [-80, 7.3], [-83, 8.3], [-85.7, 10], [-87.5, 13], [-91, 14], [-94, 16], [-96.5, 15.7], [-100, 17], [-105, 19.8], [-105.6, 22.6], [-108, 25.5], [-112.5, 29.5], [-114.7, 31.5], [-113.5, 29], [-110, 23], [-112, 25], [-115, 29.5], [-117, 32.5], [-120.5, 34.5], [-122.5, 37.5], [-124, 40.5], [-124.5, 43], [-124, 46.3], [-124.7, 48.4], [-123, 49], [-125, 50], [-128, 51], [-130, 54.5], [-133, 57], [-137, 58.5], [-140, 59.8], [-146, 60.6], [-150, 59.5], [-152, 58.5], [-157, 57], [-163, 55], [-157, 58.5], [-162, 58.7], [-165, 60.5], [-165, 62.5], [-164, 64.5], [-168, 65.5]],
    [[-80, 73.5], [-72, 72], [-66, 68], [-62, 66.5], [-65, 63], [-72, 63.5], [-78, 64.5], [-73, 67.5], [-82, 70], [-89, 71]],
    [[-85, 21.9], [-80, 23.2], [-75, 20.5], [-77, 19.9], [-82, 22.5]]
  ].map(poly => poly.map(P));
  const inside = (x, y) => LAND.some(poly => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; });

  const SRC = [{ n: 'Apify', x: 330, y: 470, c: '#7dd3fc' }, { n: 'Hunter', x: 880, y: 150, c: '#f9a8d4' }, { n: 'GitHub', x: 1262, y: 300, c: '#c4b5fd' }, { n: 'IPEDS', x: 1262, y: 455, c: '#5eead4' }, { n: 'CSV', x: 430, y: 700, c: '#fcd34d' }];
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
      for (let y = 160; y < 820; y += 92) el('path', { d: `M-200 ${y + 40} Q800 ${y - 50} 1800 ${y + 40}`, fill: 'none', stroke: '#8fa6ff', 'stroke-opacity': .09 }, cam);
      for (let x = 280; x < 1400; x += 180) el('path', { d: `M${x} 120 Q${x + (x - 800) * .12} 450 ${x} 800`, fill: 'none', stroke: '#8fa6ff', 'stroke-opacity': .06 }, cam);
      // the continent as a dot grid
      let d1 = '', d2 = ''; const grid = [];
      for (let y = 150; y < 780; y += 12) for (let x = 270; x < 1340; x += 12) {
        const xx = x + ((y / 12) % 2) * 6;
        if (!inside(xx, y)) continue;
        grid.push([xx, y]);
        if (rnd() < .12) d2 += `M${xx} ${y}h0`; else d1 += `M${xx} ${y}h0`;
      }
      el('path', { d: d1, stroke: '#2d4280', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, cam);
      el('path', { d: d2, stroke: '#4b67b8', 'stroke-width': 3.4, 'stroke-linecap': 'round' }, cam);
      // leads: denser in the south (US/Canada border and below)
      const lg = el('g', { filter: 'url(#gtmGlow)' }, cam);
      while (leads.length < 250) {
        const [gx, gy] = grid[Math.floor(rnd() * grid.length)];
        if (gy < 330 && rnd() < .7) continue;
        const L = { x: gx + (rnd() - .5) * 6, y: gy + (rnd() - .5) * 6, src: Math.floor(rnd() * 5), pers: Math.floor(rnd() * 5), fit: rnd() ** 1.4, a: rnd() * .78, dnc: false };
        L.sweep = clamp((L.x - 300) / 1000) * .7;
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
      [[880, 450, .78], [720, 540, .91], [1040, 560, .52]].forEach(([x, y, f]) => {
        const i = near(x, y, fits); fits.push(i); leads[i].fit = f; leads[i].hi = true;
        const g = tag(cam, 'fit ' + f.toFixed(2), f > .7 ? '#ffe2a0' : '#a7b1c8'); g.setAttribute('transform', `translate(${leads[i].x},${leads[i].y})`); tags.push(g);
      });
      const dn = leads.find(L => L.dnc && L.x > 600 && L.x < 820 && L.y > 280 && L.y < 470) || leads.find(L => L.dnc);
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
      // HUD card (bottom right, over the Atlantic)
      hud = card(world, 1098, 636, 222, 98);
      hudT = txt(hud, '', { x: 16, y: 26, fill: '#a7b6dc', 'font-size': 13 });
      hudV = txt(hud, '', { x: 16, y: 62, fill: '#ffe2a0', 'font-family': SANS, 'font-size': 30, 'font-weight': 600 });
      hudS = txt(hud, '', { x: 16, y: 84, fill: '#cfd6e8', 'font-size': 13 });
      // persona legend (bottom left, over the Pacific)
      legend = card(world, 280, 520, 240, 216);
      txt(legend, 'persona', { x: 16, y: 26, fill: '#a7b6dc', 'font-size': 13 });
      PERS.forEach(([n, c], i) => { el('circle', { cx: 24, cy: 46 + i * 22, r: 5, fill: c }, legend); txt(legend, n, { x: 38, y: 51 + i * 22, 'font-size': 14 }); });
      el('path', { d: 'M24 158 L30 163 L24 168 L18 163Z', fill: '#22d3ee' }, legend);
      txt(legend, '34K universities', { x: 38, y: 168, 'font-size': 14 });
      el('rect', { x: 20, y: 181, width: 9, height: 9, rx: 1.5, fill: '#fbbf24' }, legend);
      txt(legend, '244K companies', { x: 38, y: 190, 'font-size': 14 });
      // campaign funnel (same spot)
      funnel = card(world, 280, 520, 250, 216);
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
      const F = [[800, 450, 1], [900, 470, 1.28], [820, 450, 1.04], [870, 480, 1.16], [800, 450, 1], [800, 450, 1]];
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
