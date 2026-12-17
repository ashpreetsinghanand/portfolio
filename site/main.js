// Sticky header border once the page scrolls
const header = document.querySelector('.top');
addEventListener('scroll', () => header && header.classList.toggle('scrolled', scrollY > 8), { passive: true });

// Fade sections in as they enter the viewport
const io = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Theme toggle; the choice is a per-visitor convenience, so storage failures are ignored
const root = document.documentElement;
try { const t = localStorage.getItem('theme'); if (t) root.dataset.theme = t; } catch {}
document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Hero card: a release walking through the 4-ring pipeline
const rings = [...document.querySelectorAll('.ring')];
const packet = document.querySelector('.packet');
const log = document.querySelector('.log');
if (rings.length && packet && log) {
  const steps = [
    ['dev1', 'build once · image sha-7f3c2a'],
    ['dev', 'semgrep + trivy · 0 critical'],
    ['staging', 'smoke tests passed · authz on all endpoints'],
    ['prod', 'promoted in 8m 41s · rollback ready'],
  ];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, ver = 41;
  const tick = () => {
    if (i === 0) { rings.forEach((r) => r.classList.remove('on')); log.innerHTML = `<div>$ release v2.${ver}.0</div>`; }
    rings[i].classList.add('on');
    packet.style.left = `calc(${12 + i * 25.3}% - 5px)`;
    log.insertAdjacentHTML('beforeend', `<div><span class="ok">✓</span> ${steps[i][0]} — ${steps[i][1]}</div>`);
    i = (i + 1) % steps.length;
    if (i === 0) ver++;
    if (!still || i !== 0) setTimeout(tick, i === 0 ? 2600 : 1100);
  };
  tick();
}
