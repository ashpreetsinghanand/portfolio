// Home "world": objects pop in, the avatar flies in, visits objects and opens them; category objects open a panel of projects.
(() => {
  const world = document.getElementById('world');
  if (!world) return;
  const av = document.getElementById('av'), say = document.getElementById('avSay');
  const objs = [...world.querySelectorAll('.obj')], hi = world.querySelector('.hi');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATS = {
    platform: ['Platform & CI/CD', 'How code gets from a laptop to every user, fast and safely.', [
      ['release-pipeline', 'Release pipeline', 'Dev → prod in under 10 minutes: build-once images, 4 rings, 3 AWS regions, one-command rollback.']]],
    ai: ['Applied AI & agents', 'Agents people talk to in real time.', [
      ['ai-coworkers', 'Real-time AI coworkers', 'Live voice and video agents on LiveKit, with self-hosted Whisper, Kokoro and Qwen.']]],
    cost: ['Cost & cloud', 'Spending less on AI and CI without slowing anyone down.', [
      ['cost-cutting', 'Cutting cloud and AI cost', 'A Bedrock audit that found ~$3K/month, prompt caching, spend caps and 22× cheaper CI.']]],
    stream: ['Backend & streaming', 'Event pipelines and video at EMotorad and Web3verse.', [
      ['video-streaming', 'Course video streaming', 'HLS + MPEG-DASH adaptive bitrate in an interactive Video.js player with a synced transcript.'],
      ['fcm-notifications', 'Rider notification service', 'Kafka events to FCM pushes with custom sounds for every EMotorad rider.']]],
    gtm: ['GTM data', 'The lead engine behind a North American launch.', [
      ['gtm-lead-engine', 'GTM lead engine', 'A 2.1M-lead database and 279K accounts, built from zero at ~$0.014 a lead.']]],
  };
  const HELLO = { platform: 'Ship it! 🚂', ai: 'Say hi to my agents', cost: 'Cheaper by the day 💸', stream: 'Press play ▶', gtm: '2.1M leads 🌎', stack: 'My toolbox 🧰', resume: 'Read my résumé', contact: "Let's talk ✉️" };

  // place the avatar relative to the world box
  let cur = { x: 0, y: 0 };
  const box = () => world.getBoundingClientRect();
  // travel = hop-running; `then` fires on landing and is dropped if he's sent somewhere else first
  let landT;
  const moveTo = (x, y, instant, then) => {
    clearTimeout(landT);
    const far = Math.hypot(x - cur.x, y - cur.y) > 20;
    av.classList.toggle('flip', x < cur.x - 4);
    if (instant) { av.style.transition = 'none'; requestAnimationFrame(() => (av.style.transition = '')); }
    av.style.transform = `translate(${x}px, ${y}px)`; cur = { x, y };
    if (instant || still || !far) return then && then();
    act('run');
    landT = setTimeout(() => { act('land'); then && then(); }, 1100);
  };
  // one body action at a time: run, land, yay (excited double jump with a spin)
  const act = a => { av.classList.remove('run', 'land', 'yay'); void av.offsetWidth; av.classList.add(a); };
  const yay = () => {
    act('yay');
    if (still) return;
    for (let i = 0; i < 7; i++) {
      const s = document.createElement('i'), ang = -Math.PI * (0.1 + 0.8 * i / 6);
      s.className = 'spark'; s.textContent = ['✨', '🎉', '⭐', '💫'][i % 4];
      s.style.setProperty('--dx', `${Math.cos(ang) * 70}px`); s.style.setProperty('--dy', `${Math.sin(ang) * 70}px`);
      av.appendChild(s); setTimeout(() => s.remove(), 900);
    }
  };
  const rest = () => {
    const w = box(), r = hi.getBoundingClientRect(), aw = av.offsetWidth, ah = av.offsetHeight;
    const right = r.right + aw + 16 < innerWidth;
    return right ? { x: r.right - w.left + 10, y: r.top - w.top + r.height / 2 - ah * 0.55 } // beside the card
                 : { x: r.right - w.left - aw - 10, y: r.top - w.top + r.height - ah - 6 }; // narrow screens: inside the card's right edge
  };
  const near = o => { const w = box(), r = o.getBoundingClientRect(), s = o.querySelector('svg').getBoundingClientRect(), aw = av.offsetWidth;
    const x = s.right - w.left - aw * 0.2, y = s.top - w.top - av.offsetHeight * 0.15;
    return { x: Math.min(Math.max(0, x), w.width - aw), y }; };
  const talk = (text, ms = 1800) => { say.textContent = text; say.classList.add('on'); clearTimeout(talk.t); talk.t = setTimeout(() => say.classList.remove('on'), ms); };
  const keyOf = o => o.dataset.cat || o.dataset.k;
  const MUSIC = { platform: 'release-pipeline', ai: 'ai-coworkers', cost: 'cost-cutting', stream: 'video-streaming', gtm: 'gtm-lead-engine' };
  const music = k => window.setMusic && window.setMusic(MUSIC[k] || 'home');

  let busy = false, atHome = false, backT;
  function visit(o, fromUser) {
    atHome = false;
    objs.forEach(x => x !== o && x.classList.remove('open'));
    const t = near(o);
    moveTo(t.x, t.y, still, () => {
      yay(); music(keyOf(o)); o.classList.add('open'); talk(HELLO[keyOf(o)] || 'Open me!');
      if (!fromUser) setTimeout(() => o.classList.remove('open'), 2200);
    });
  }
  function home() {
    objs.forEach(x => x.classList.remove('open'));
    if (atHome) return;
    const r = rest(); moveTo(r.x, r.y, false, () => { atHome = true; music('home'); });
  }

  // entrance: objects pop in, the avatar flies in from the right and waves
  requestAnimationFrame(() => {
    world.classList.add('go');
    const r = rest();
    moveTo(box().width + 40, r.y - 120, true);
    setTimeout(() => moveTo(r.x, r.y, false, () => { atHome = true; yay(); talk("Hi! I'm Ashpreet 👋", 2600); }), still ? 0 : 700);
  });

  objs.forEach(o => {
    o.addEventListener('mouseenter', () => { busy = true; visit(o, true); });
    o.addEventListener('focus', () => { busy = true; visit(o, true); });
    o.addEventListener('mouseleave', () => leave(o));
    o.addEventListener('blur', () => leave(o));
  });
  // leaving an object sends him running back; hovering the intro card makes him jump for joy
  function leave(o) { busy = false; o.classList.remove('open'); clearTimeout(backT); backT = setTimeout(() => !busy && home(), 500); }
  hi.addEventListener('mouseenter', () => { if (atHome && !busy) { yay(); talk("That's me! 🙌"); } });
  world.addEventListener('mouseleave', () => setTimeout(() => !busy && home(), 400));
  addEventListener('resize', () => { if (!busy) { atHome = false; home(); } });

  // idle: every few seconds the avatar opens something by itself
  if (!still) {
    let i = 0;
    setInterval(() => {
      if (busy || document.hidden || world.getBoundingClientRect().bottom < 0) return;
      const o = objs[(i = (i + 3) % objs.length)];
      visit(o, false);
      setTimeout(() => !busy && home(), 3400);
    }, 7000);
  }

  // category panel
  const dlg = document.getElementById('cat'), body = document.getElementById('catBody');
  world.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
    const [t, sub, list] = CATS[b.dataset.cat];
    body.innerHTML = `<div class="label">Category</div><h2>${t}</h2><p class="sub">${sub}</p>` + list.map(([s, n, d]) =>
      `<a class="pj" href="/projects/${s}"><b>${n}</b><span>${d}</span><br><em>Read the case study →</em></a>`).join('');
    dlg.showModal();
  }));
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();
