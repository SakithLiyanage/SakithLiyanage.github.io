// Feel: loader, smooth scroll, cursor, magnetic buttons, spotlights, reveals.
// Everything here is decoration. The page works the same without it.
import { $, $$, clamp, reduced } from './motion.js';

const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const make = (cls, html) => { const d = document.createElement('div'); d.className = cls; d.setAttribute('aria-hidden', 'true'); d.innerHTML = html; document.body.append(d); return d; };

/* ---------- loader: counts up while the page settles, then lifts away ---------- */
export function loader() {
  const box = $('.loader');
  const done = () => { root.classList.add('ready'); };
  if (!box || !root.classList.contains('js-load') || root.classList.contains('seen')) { requestAnimationFrame(done); return; }
  const num = $('#loaderNum'), bar = $('.loader-bar'), t0 = performance.now();
  let loaded = false, shown = 0;
  Promise.race([Promise.all([document.fonts.ready, new Promise((r) => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })))]), new Promise((r) => setTimeout(r, 2200))])
    .then(() => { loaded = true; });
  const tick = (now) => {
    const time = clamp((now - t0) / 1500, 0, 1);
    const goal = loaded ? time : Math.min(time, 0.86);
    shown += (goal - shown) * 0.12;
    if (loaded && time >= 1 && shown > 0.995) shown = 1;
    num.textContent = Math.round(shown * 100);
    bar.style.setProperty('--p', shown.toFixed(4));
    if (shown < 1) return requestAnimationFrame(tick);
    sessionStorage.setItem('seen', '1');
    box.classList.add('out'); setTimeout(done, 380);
    setTimeout(() => box.remove(), 1500);
  };
  requestAnimationFrame(tick);
}

/* ---------- smooth scrolling (pointer devices only) ---------- */
export async function smooth() {
  if (reduced || !fine) return null;
  try {
    const { default: Lenis } = await import('https://cdn.jsdelivr.net/npm/lenis@1.3.32/dist/lenis.mjs');
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: { offset: -88 }, autoRaf: true, prevent: (n) => n.closest?.('dialog, .sa-panel, .term output') });
    window.__lenis = lenis;
    // stop under modal dialogs so the page behind stays put
    $$('dialog').forEach((d) => new MutationObserver(() => (d.open ? lenis.stop() : lenis.start())).observe(d, { attributes: true, attributeFilter: ['open'] }));
    return lenis;
  } catch (e) { return null; }
}

/* ---------- scroll progress ---------- */
export function progressBar() {
  const p = $('.progress') || make('progress', '<i></i>'), i = $('i', p);
  let q = false;
  const set = () => { q = false; const max = document.documentElement.scrollHeight - innerHeight; i.style.setProperty('--p', (max > 0 ? scrollY / max : 0).toFixed(4)); };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(set); } }, { passive: true }); set();
}

/* ---------- cursor ---------- */
export function cursor() {
  if (!fine || reduced) return;
  const c = $('.cursor') || make('cursor', '<i class="cursor-dot"></i><i class="cursor-ring"><b></b></i>');
  const dot = $('.cursor-dot', c), ring = $('.cursor-ring', c), label = $('b', ring);
  root.classList.add('has-cursor');
  let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, on = false;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!on) { on = true; rx = x; ry = y; c.classList.remove('hide'); }
    const t = e.target;
    const view = t.closest?.('.shot, .cs-cards .pic');
    const text = !view && t.closest?.('input:not([type=submit]), textarea');
    const link = !view && !text && t.closest?.('a, button, label, [role=button]');
    c.classList.toggle('view', !!view); c.classList.toggle('text', !!text); c.classList.toggle('link', !!link);
    if (view) label.textContent = 'Open';
  }, { passive: true });
  document.addEventListener('pointerleave', () => { on = false; c.classList.add('hide'); });
  addEventListener('blur', () => c.classList.add('hide'));
  const loop = () => {
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  };
  loop();
}

/* ---------- buttons lean toward the pointer ---------- */
export function magnetic(sel = '.btn, .nav button, .top, .case .acts a') {
  if (!fine || reduced) return;
  $$(sel).forEach((el) => {
    const pull = el.matches('.case .acts a') ? 0.18 : 0.3;
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      el.style.translate = `${((e.clientX - b.left - b.width / 2) * pull).toFixed(1)}px ${((e.clientY - b.top - b.height / 2) * pull).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

/* ---------- light that follows the pointer across cards ---------- */
export function spotlight() {
  if (!fine) return;
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('.spot, .case'); if (!el) return;
    const b = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - b.left}px`); el.style.setProperty('--my', `${e.clientY - b.top}px`);
  }, { passive: true });
}

/* ---------- things fade up as they arrive ---------- */
export function reveal(sel) {
  if (reduced) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$(sel).forEach((el) => {
    if (el.closest('.hero')) return;
    const sibs = [...el.parentElement.children].filter((s) => s.matches(sel));
    el.style.setProperty('--rd', Math.min(sibs.indexOf(el), 6));
    el.classList.add('reveal'); io.observe(el);
  });
}

/* ---------- a pill slides under the current nav link ---------- */
export function navPill() {
  const nav = $('.nav nav'); if (!nav) return;
  const pill = document.createElement('span'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill);
  const place = () => {
    const a = $('a[aria-current]', nav);
    if (!a || !a.offsetWidth) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1; pill.style.width = `${a.offsetWidth}px`; pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  new MutationObserver(place).observe(nav, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  addEventListener('resize', place); place();
}

/* ---------- glass knot behind "Say hello": drifts on scroll, turns where video with alpha works ---------- */
export function knot() {
  const k = $('.knot'); if (!k) return;
  const img = $('img', k);
  const safari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  // first choice: the knot rendered live in WebGL, loaded only as the contact section comes near
  const gl = !reduced && (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
  if (gl) {
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import('./knot3d.js').then((m) => m.mountKnot(k)).catch(() => k.classList.remove('gl-on'));
    }, { rootMargin: '600px' });
    near.observe(k);
  } else if (!reduced && !safari && document.createElement('video').canPlayType('video/webm; codecs="vp9"')) {
    const v = document.createElement('video');
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: img.getAttribute('src') });
    v.setAttribute('aria-hidden', 'true'); v.src = 'img/knot.webm';
    v.addEventListener('loadedmetadata', () => { v.playbackRate = 0.5; });
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!v.parentNode) { v.addEventListener('playing', () => img.remove(), { once: true }); k.append(v); } v.play().catch(() => {}); } else v.pause();
    }, { rootMargin: '100px' }).observe(k);
  }
  if (reduced) return;
  let q = false;
  const move = () => { q = false; const b = k.parentElement.getBoundingClientRect(); k.style.setProperty('--ky', `${(-b.top * 0.12).toFixed(1)}px`); };
  addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(move); } }, { passive: true });
}

/* ---------- clicking a screenshot opens its case study ---------- */
export function shotLinks() {
  $$('.case').forEach((c) => {
    const a = $('.acts a[href^="projects/"]', c), s = $('.shot', c);
    if (a && s) s.addEventListener('click', () => a.click());
  });
}

export function everything({ revealSel = '' } = {}) {
  loader(); smooth(); progressBar(); cursor(); magnetic(); spotlight(); navPill(); knot(); shotLinks();
  if (revealSel) reveal(revealSel);
}
