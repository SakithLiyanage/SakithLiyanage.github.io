const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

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
document.fonts.load('850 80px "Roboto Flex"').then(() => $$('.name').forEach(stretch)).catch(() => {});

/* ---------- scroll: ground colour, rail, nav, card deck ---------- */
const journey = $('.journey'), steps = $$('.step'), railBox = $('.rail'), rail = $$('.rail a'), nav = $('.nav'), cases = $$('.case');
const navLinks = $$('.nav nav a'), marks = navLinks.map((a) => $(a.hash));
let tops = [], lastY = scrollY, queued = false;
const measureSteps = () => { const j = journey.getBoundingClientRect().top + scrollY; tops = steps.map((s) => s.offsetTop + j); };
// 0 at the hero, then n when section n reaches the top; sections may differ in height
const progress = () => {
  if (!tops.length || scrollY <= 0) return 0;
  const i = tops.findIndex((t) => scrollY < t);
  if (i < 0) return tops.length;
  const from = i ? tops[i - 1] : 0;
  return i + (scrollY - from) / (tops[i] - from || 1);
};
function onScroll() {
  queued = false;
  const at = Math.round(progress());
  journey.style.setProperty('--ground', at ? steps[at - 1].style.getPropertyValue('--g') : '#14040b');
  railBox.classList.toggle('on', progress() > 0.6 && progress() < 5.5);
  rail.forEach((a, i) => a.toggleAttribute('aria-current', i === at - 1));
  if (Math.abs(scrollY - lastY) > 6) { nav.classList.toggle('away', scrollY > lastY && scrollY > innerHeight * 0.6); lastY = scrollY; }
  let cur = -1;
  marks.forEach((m, i) => { if (m && m.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
  navLinks.forEach((a, i) => a.toggleAttribute('aria-current', i === cur));
  if (!reduced && innerWidth > 860) {
    const r = cases.map((c) => c.getBoundingClientRect());
    cases.forEach((c, i) => { const n = r[i + 1]; if (n) c.style.setProperty('--s', (1 - 0.07 * clamp(1 - (n.top - 86) / innerHeight, 0, 1)).toFixed(4)); });
  }
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { measureSteps(); onScroll(); });
measureSteps(); onScroll();

/* ---------- the 3D tower arrives after the words ---------- */
let tower = null;
const startStack = () => import('./stack3d.js')
  .then((m) => { tower = m.mountStack($('.stage canvas'), { progress, reduced }); })
  .catch((e) => console.warn('3D scene unavailable, page continues without it.', e));
if ('requestIdleCallback' in window) requestIdleCallback(startStack, { timeout: 1200 }); else setTimeout(startStack, 200);

/* a real request to this site, timed, while the tower shows it travelling */
const ping = $('#ping'), pong = $('#pong');
ping.addEventListener('click', async () => {
  ping.disabled = true; pong.textContent = '';
  const shown = tower ? tower.send() : Promise.resolve(), t0 = performance.now();
  let line;
  try {
    const r = await fetch('site.webmanifest', { cache: 'no-store' }); await r.text();
    line = `${r.status} ${r.ok ? 'OK' : 'error'}. This site answered in ${Math.max(1, Math.round(performance.now() - t0))} ms.`;
  } catch { line = 'No answer. You may be offline.'; }
  await shown; pong.textContent = line; ping.disabled = false;
});

/* headings rise word by word; screenshots open and lean toward the pointer */
if (!reduced) {
  const show = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { threshold: 0.25 });
  $$('.band h2').forEach((h) => {
    if ($('.name', h)) return;
    const words = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...words.flatMap((w, i) => {
      const o = document.createElement('span'), s = document.createElement('span');
      o.className = 'w'; s.textContent = w; s.style.setProperty('--n', i); o.append(s); return i ? [' ', o] : [o];
    }));
    h.classList.add('rise'); show.observe(h);
  });
  $$('.shot').forEach((s) => { s.classList.add('open'); show.observe(s); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) cases.forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const b = c.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      c.style.setProperty('--ry', `${(x * 16).toFixed(2)}deg`); c.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`);
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
  });
}

/* ---------- index: search, filter, preview ---------- */
const items = $$('.index li'), search = $('#projectSearch'), more = $('#moreProjects'), none = $('.none');
let filter = 'all', all = false;
function list(animate = true) {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = items.filter((li) => (filter === 'all' || li.dataset.tags.split(' ').includes(filter)) && words.every((w) => li.dataset.find.includes(w)));
  const browsing = filter === 'all' && !words.length;
  const shown = browsing && !all ? hits.slice(0, 12) : hits;
  items.forEach((li) => { li.hidden = !shown.includes(li); li.classList.remove('in'); });
  if (animate) { void items[0].offsetWidth; shown.forEach((li, i) => { li.style.setProperty('--n', Math.min(i, 14)); li.classList.add('in'); }); }
  $('.count').textContent = `Showing ${shown.length} of ${items.length}`;
  none.hidden = shown.length > 0;
  more.hidden = !browsing; more.textContent = all ? 'Show fewer' : `Show all ${items.length}`; more.setAttribute('aria-expanded', all);
}
search.addEventListener('input', () => list());
more.addEventListener('click', () => { all = !all; list(); if (!all) $('#index').scrollIntoView(); });
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.filter; $$('.filters button').forEach((o) => o.setAttribute('aria-pressed', o === b)); list();
}));
list(false);

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const peek = $('.peek'), img = $('img', peek);
  let mx = 0, my = 0, cx = 0, cy = 0, live = false;
  const move = () => {
    cx += (mx - cx) * (reduced ? 1 : 0.16); cy += (my - cy) * (reduced ? 1 : 0.16);
    peek.style.transform = `translate(${cx}px, ${cy}px) rotate(${clamp((mx - cx) / 14, -9, 9)}deg)`;
    if (live) requestAnimationFrame(move);
  };
  const box = $('.index');
  box.addEventListener('pointermove', (e) => {
    mx = Math.min(e.clientX + 28, innerWidth - 350); my = clamp(e.clientY - 240, 10, innerHeight - 230);
    const li = e.target.closest('li'), src = li && li.dataset.img;
    if (src && img.getAttribute('src') !== src) img.src = src;
    peek.classList.toggle('on', !!src);
    if (!live) { live = true; cx = mx; cy = my; move(); }
  });
  box.addEventListener('pointerleave', () => { live = false; peek.classList.remove('on'); });
}

/* ---------- jump to anything ---------- */
const dlg = $('#jump'), jin = $('input', dlg), jul = $('ul', dlg);
const jumps = [
  ...[['Stack', '#tech-skills'], ['Selected work', '#portfolio'], ['All projects', '#index'], ['Experience', '#experience'], ['Awards and certificates', '#awards'], ['About', '#about'], ['Services', '#services'], ['Contact', '#contact']].map(([t, h]) => ({ t, h, k: 'Section' })),
  { t: 'Download CV', h: 'img/resume.pdf', k: 'PDF', n: 1 },
  { t: 'Email Sakith', h: 'mailto:sakithchanlaka2004@gmail.com', k: 'Email' },
  { t: 'WhatsApp', h: 'https://api.whatsapp.com/send?phone=94769092755', k: 'Chat', n: 1 },
  ...items.map((li) => { const a = $('a', li); return a ? { t: $('h3', li).textContent, h: a.getAttribute('href'), k: a.textContent, n: a.target } : null; }).filter(Boolean),
];
let sel = 0;
function jumpList() {
  const q = jin.value.toLowerCase().trim();
  jul.replaceChildren(...jumps.filter((j) => j.t.toLowerCase().includes(q)).map((j) => {
    const li = document.createElement('li'), a = document.createElement('a'), k = document.createElement('span');
    a.href = j.h; a.textContent = j.t; k.textContent = j.k; a.append(k);
    if (j.n) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    a.addEventListener('click', () => dlg.close()); li.append(a); return li;
  }));
  if (!jul.children.length) { const li = document.createElement('li'); li.textContent = 'Nothing by that name.'; li.style.padding = '14px'; jul.append(li); }
  sel = 0; mark();
}
const mark = () => $$('a', jul).forEach((a, i) => { a.setAttribute('aria-selected', i === sel); if (i === sel) a.scrollIntoView({ block: 'nearest', behavior: 'instant' }); });
const openJump = () => { if (dlg.open) return; jin.value = ''; dlg.showModal(); jumpList(); };
$('#cmdTrigger').addEventListener('click', openJump);
addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openJump(); } });
jin.addEventListener('input', jumpList);
jin.addEventListener('keydown', (e) => {
  const as = $$('a', jul); if (!as.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + as.length) % as.length; mark(); }
  if (e.key === 'Enter') { e.preventDefault(); as[sel].click(); }
});
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });

/* ---------- terminal ---------- */
const CMD = {
  help: 'whoami      who I am and what I do now\nstack       languages, frameworks, cloud\nprojects    the main builds\nexperience  work history\neducation   SLIIT and school\nawards      Dean\'s List and hackathons\ngithub      repositories and contributions\nneofetch    the short version\ncontact     email, phone, LinkedIn\nclear       clear the screen',
  whoami: 'Sakith Liyanage (G.L.S. Chanlaka), Software Engineer\nrole:    Data Management Systems (Division 2)\ndegree:  BSc (Hons) Software Engineering, SLIIT (GPA 3.55)\nfocus:   full-stack web, Spring Boot, .NET 8, Flutter, AI',
  stack: 'Languages:  Java, TypeScript, JS, C#, Kotlin, Python, Dart\nFrontend:   React 18, Next.js, Vite, Tailwind, Framer Motion\nBackend:    Spring Boot, ASP.NET Core (.NET 8), Node/Express, Prisma\nCloud/DB:   PostgreSQL, MongoDB, RabbitMQ, Docker, Kubernetes, AWS',
  projects: 'Solvance     solar microgrid trading (.NET, React, Android)\nHEART        mobile robustness testing (Qwen2-VL, React)\nBizPilot AI  WhatsApp AI for small businesses (TS, Prisma, Groq, Flutter)\nBuildMart    25 CWE security fixes and Google OAuth 2.0\nPress Ctrl+K to open any of the 38.',
  experience: 'Data Management Systems (Pvt) Ltd, Division 2\nSoftware Engineer, full-time (hybrid), Aug 2025 to present\nEnterprise full-stack apps, REST APIs and databases',
  education: 'SLIIT, 2023 to 2027: BSc (Hons) IT, Software Engineering\nCumulative GPA 3.55, Dean\'s List 3 times (SGPA > 3.70)\nMahinda Rajapaksha College, 2016 to 2022: President, Commerce Society',
  awards: 'Dean\'s List, 3 times, SLIIT\n1st Runners-Up, SLIIT MS Club Mini Hackathon 2025\nTop 10 Finalist, ReviveNation CodeFest 2025 (e-Grama)',
  github: 'github.com/SakithLiyanage\n42 public repos, 1,650+ contributions in the past year, 2,700+ in total',
  neofetch: 'sakith@colombo\nOS:      Full-Stack Engineer (Sri Lanka)\nKernel:  Spring Boot, .NET 8, Node.js, React/Next\nUptime:  5+ years coding (since May 2021)\nGitHub:  42 repos, 1,650+ contributions a year\nStatus:  200 OK, open to collaborations',
  contact: 'Email:    sakithchanlaka2004@gmail.com\nPhone:    +94 76 909 2755\nLinkedIn: linkedin.com/in/sakith-chanlaka\nGitHub:   github.com/SakithLiyanage',
};
CMD.skills = CMD.stack; CMD.ls = Object.keys(CMD).join('  ');
const out = $('.term output'), tin = $('.term input'), past = [];
let back = 0;
function run(raw) {
  const c = raw.trim().toLowerCase(); if (!c) return;
  past.push(c); back = past.length;
  if (c === 'clear') { out.replaceChildren(); return; }
  const b = document.createElement('b'); b.textContent = `$ ${raw.trim()}\n`;
  out.append(b, (Object.hasOwn(CMD, c) ? CMD[c] : `Command not found: ${c}. Try help.`) + '\n\n');
  out.scrollTop = out.scrollHeight;
}
tin.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { run(tin.value); tin.value = ''; }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); back = clamp(back + (e.key === 'ArrowUp' ? -1 : 1), 0, past.length); tin.value = past[back] || ''; }
});
$$('.term .quick button').forEach((b) => b.addEventListener('click', () => run(b.textContent)));
run('whoami');

/* ---------- contact ---------- */
$$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
  setTimeout(() => { b.textContent = 'Copy'; }, 1800);
}));
const form = $('form'), status = $('.status');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const b = $('button', form); b.disabled = true; status.textContent = 'Sending…';
  try {
    const r = await fetch('https://formsubmit.co/ajax/sakithchanlaka2004@gmail.com', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
    if (!r.ok) throw new Error(r.status);
    status.textContent = 'Message sent. I will get back to you soon.'; form.reset();
  } catch { status.textContent = 'That did not send. Please email sakithchanlaka2004@gmail.com instead.'; }
  b.disabled = false;
});

const clock = $('#liveClock'), fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Colombo', hour: '2-digit', minute: '2-digit' });
const tickClock = () => { clock.textContent = fmt.format(new Date()); };
tickClock(); setInterval(tickClock, 15000);
const today = new Date();
$$('[data-now]').forEach((b) => b.style.setProperty('--b', Math.min(2028, today.getFullYear() + today.getMonth() / 12 + today.getDate() / 365)));

/* play the one video only while it is on screen */
const vio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause(); }));
$$('.shot video').forEach((v) => vio.observe(v));
