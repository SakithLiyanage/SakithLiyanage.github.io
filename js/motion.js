// Motion shared by the home page and the case studies.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- names set in a variable font: letters widen near the pointer,
   the others give up the room, so each line always fills its measure ---------- */
function stretch(el) {
  const rows = $$('.row', el).map((row) => {
    const text = row.textContent; row.textContent = '';
    return { row, letters: [...text].map((ch) => { const s = document.createElement('span'); s.textContent = ch === ' ' ? '\u00a0' : ch; row.append(s); return { s, t: 0.4, min: 0, max: 0 }; }) };
  });
  let W = 0, x = -1, y = -1, seen = true, raf = 0, near = 0;
  const set = (l, t) => { l.s.style.fontVariationSettings = `"wdth" ${(25 + t * 126).toFixed(1)}, "wght" 850`; };
  function measure() {
    W = el.clientWidth;
    for (const edge of ['min', 'max']) {
      rows.forEach((r) => r.letters.forEach((l) => set(l, edge === 'min' ? 0 : 1)));
      rows.forEach((r) => r.letters.forEach((l) => { l[edge] = l.s.getBoundingClientRect().width; }));
    }
    paint(performance.now(), true);
  }
  function paint(now, hard) {
    const box = el.getBoundingClientRect();
    near += ((x >= 0 ? 1 : 0) - near) * 0.08;
    rows.forEach((r, ri) => {
      const ry = (ri + 0.5) / rows.length * box.height, n = r.letters.length;
      const pull = near * Math.exp(-(((y - ry) / (box.height * 0.45)) ** 2));
      const want = r.letters.map((l, i) => {
        const c = (i + 0.5) / n;
        const idle = reduced ? 0 : 0.28 * Math.sin(now / 1500 + c * 5 + ri * 2.2);
        return idle * (1 - pull) + pull * 1.3 * Math.exp(-(((x / W - c) * n / 1.5) ** 2));
      });
      let lo = -2, hi = 2;
      for (let k = 0; k < 18; k++) {
        const o = (lo + hi) / 2;
        const sum = r.letters.reduce((a, l, i) => a + l.min + (l.max - l.min) * clamp(o + want[i], 0, 1), 0);
        if (sum > W) hi = o; else lo = o;
      }
      r.letters.forEach((l, i) => { const to = clamp(lo + want[i], 0, 1); l.t = hard ? to : l.t + (to - l.t) * 0.16; set(l, l.t); });
    });
  }
  const loop = (now) => { raf = 0; paint(now); wake(); };
  const wake = () => { if (!reduced && seen && !raf && !document.hidden) raf = requestAnimationFrame(loop); };
  el.addEventListener('pointermove', (e) => { const b = el.getBoundingClientRect(); x = e.clientX - b.left; y = e.clientY - b.top; });
  el.addEventListener('pointerleave', () => { x = -1; });
  document.addEventListener('visibilitychange', wake);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }); io.observe(el);
  let lastW = 0;
  const ro = new ResizeObserver(() => { if (el.clientWidth !== lastW) { lastW = el.clientWidth; measure(); } }); ro.observe(el);
}
export const stretchNames = () => document.fonts.load('850 80px "Roboto Flex"').then(() => $$('.name').forEach(stretch)).catch(() => {});

/* ---------- headings rise word by word ---------- */
export function riseHeadings(selector) {
  if (reduced) return;
  const show = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { threshold: 0.25 });
  $$(selector).forEach((h) => {
    if ($('.name', h)) return;
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...words.flatMap((w, i) => {
      const o = document.createElement('span'), s = document.createElement('span');
      o.className = 'w'; s.textContent = w; s.style.setProperty('--n', i); o.append(s); return i ? [' ', o] : [o];
    }));
    h.classList.add('rise'); show.observe(h);
  });
}
