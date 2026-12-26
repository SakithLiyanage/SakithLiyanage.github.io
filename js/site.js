import { $, $$, clamp, reduced, riseHeadings, stretchNames } from './motion.js';
import { everything } from './fx.js';

stretchNames();
everything({ revealSel: '.band .eyebrow, .band .lede, .tools, .trace, .jobs article, .awards li, .certs li, .portrait, .nums div, .chart, .term, .does li, .contact-kicker, .ways li, .contact form, .idea .acts, .idea-art' });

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
  journey.style.setProperty('--ground', at ? steps[at - 1].style.getPropertyValue('--g') : '#07050a');
  railBox.classList.toggle('on', progress() > 0.6 && progress() < 5.5);
  rail.forEach((a, i) => a.toggleAttribute('aria-current', i === at - 1));
  if (Math.abs(scrollY - lastY) > 6) { nav.classList.toggle('away', scrollY > lastY && scrollY > innerHeight * 0.6); lastY = scrollY; }
  let cur = -1;
  marks.forEach((m, i) => { if (m && m.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
  navLinks.forEach((a, i) => a.toggleAttribute('aria-current', i === cur));
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => { measureSteps(); onScroll(); });
measureSteps(); onScroll();

/* ---------- project gallery: panels swing past on a ring, resting on each one ---------- */
const deck = $('.deck'), deckBar = $('.orbit-bar i'), ring = matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');
let turn = 0, deckOn = false, deckRaf = 0;
const deckAt = () => { const b = deck.getBoundingClientRect(); return clamp(-b.top / (b.height - innerHeight), 0, 1) * (cases.length - 1); };
function spin() {
  deckRaf = 0;
  if (!ring.matches) return;
  const raw = deckAt(), i = Math.floor(raw), f = clamp((raw - i - 0.22) / 0.56, 0, 1), goal = i + f * f * (3 - 2 * f);
  turn += (goal - turn) * 0.14;
  cases.forEach((c, n) => {
    const d = n - turn, far = Math.abs(d);
    c.style.transform = `translate3d(${(d * 74).toFixed(2)}vw, 0, ${(-far * 460).toFixed(0)}px) rotateY(${(-d * 46).toFixed(2)}deg)`;
    c.style.opacity = clamp(1.9 - far, 0, 1).toFixed(3); c.style.zIndex = 20 - Math.round(far * 2);
    c.style.pointerEvents = far < 0.5 ? 'auto' : 'none';
    // a playing video halves the frame rate, so it only runs while its panel rests in front
    const v = c.querySelector('video');
    if (v && v.paused === (deckOn && far < 0.02)) { if (v.paused) v.play().catch(() => {}); else v.pause(); }
  });
  deckBar.style.transform = `scaleX(${((turn + 1) / cases.length).toFixed(4)})`;
  if (deckOn) deckRaf = requestAnimationFrame(spin);
}
const deckIO = new IntersectionObserver(([e]) => { deckOn = e.isIntersecting; if (deckOn && !deckRaf) spin(); }, { rootMargin: '200px' });
deckIO.observe(deck);
ring.addEventListener('change', () => { if (ring.matches) spin(); else cases.forEach((c) => { c.style.transform = c.style.opacity = c.style.zIndex = c.style.pointerEvents = ''; }); });
// keyboard users: focusing a link brings its panel to the front
cases.forEach((c, n) => c.addEventListener('focusin', () => {
  if (!ring.matches || !c.matches(':has(:focus-visible)') || Math.abs(n - turn) < 0.5) return;
  scrollTo({ top: deck.getBoundingClientRect().top + scrollY + (deck.offsetHeight - innerHeight) * n / (cases.length - 1), behavior: 'instant' });
}));
// the clicked project's screenshot becomes the picture on its case study page
cases.forEach((c) => c.addEventListener('click', (e) => { if (e.target.closest('a[href^="projects/"]')) $('.shot > *', c).style.viewTransitionName = 'shot'; }));
addEventListener('pageshow', () => cases.forEach((c) => { $('.shot > *', c).style.viewTransitionName = ''; }));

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

/* figures count up once */
if (!reduced) {
  const count = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    count.unobserve(e.target);
    const final = e.target.textContent, n = +final.replace(/\D/g, ''), t0 = performance.now();
    e.target.style.minWidth = `${e.target.offsetWidth}px`;
    const step = (now) => {
      const k = clamp((now - t0) / 1300, 0, 1), v = Math.round(n * (1 - (1 - k) ** 4));
      e.target.textContent = k < 1 ? v.toLocaleString('en-US') : final;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('.nums dd').forEach((d) => count.observe(d));
}

/* headings rise word by word; screenshots open and lean toward the pointer */
if (!reduced) {
  const show = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); } }), { threshold: 0.25 });
  riseHeadings('.band h2');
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
const items = $$('.index li'), search = $('#projectSearch'), more = $('#moreProjects'), none = $('.none'), box = $('.index');
let filter = 'all', all = false;
// every project gets a cover for the grid; the two without a screenshot get their initials on a colour of their own
items.forEach((li) => {
  const t = document.createElement('div'), name = $('h3', li).textContent, src = li.dataset.img;
  t.className = 'thumb'; t.setAttribute('aria-hidden', 'true');
  t.style.setProperty('--hue', [...name].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7));
  if (src) { const i = new Image(); i.src = src; i.alt = ''; i.loading = 'lazy'; i.decoding = 'async'; t.append(i); }
  else {
    // "TuneLink: Music…" becomes TL, "Employee Management System (.NET 8)" becomes EMS
    const words = name.split(/[:(]/)[0].trim().split(/\s+/), b = document.createElement('b');
    b.textContent = (words.length > 1 ? words.map((w) => w[0]).join('') : words[0].replace(/[^A-Z]/g, '')).slice(0, 3);
    t.append(b);
  }
  li.prepend(t);
});
// cards glide to their new places when the filter, search or layout changes
const morph = (change) => {
  if (reduced || !document.startViewTransition) return change(true);
  items.forEach((li, i) => { li.style.viewTransitionName = `card-${i}`; li.style.viewTransitionClass = 'card'; });
  document.documentElement.classList.add('vt-cards');
  document.startViewTransition(() => change(false)).finished.finally(() => {
    items.forEach((li) => { li.style.viewTransitionName = ''; });
    document.documentElement.classList.remove('vt-cards');
  });
};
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
let typing = 0;
search.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(() => morph(list), 120); });
more.addEventListener('click', () => { all = !all; if (all) morph(list); else { list(); $('#index').scrollIntoView(); } });
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.filter; $$('.filters button').forEach((o) => o.setAttribute('aria-pressed', o === b)); morph(list);
}));
const setView = (v) => {
  box.classList.toggle('grid', v === 'grid');
  $$('.views button').forEach((o) => o.setAttribute('aria-pressed', o.dataset.view === v));
  try { localStorage.setItem('view', v); } catch {}
};
let saved = 'grid'; try { saved = localStorage.getItem('view') || 'grid'; } catch {}
setView(saved);
$$('.views button').forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') !== 'true') morph(() => setView(b.dataset.view)); }));
list(false);

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const peek = $('.peek'), img = $('img', peek);
  let mx = 0, my = 0, cx = 0, cy = 0, live = false;
  const move = () => {
    cx += (mx - cx) * (reduced ? 1 : 0.16); cy += (my - cy) * (reduced ? 1 : 0.16);
    peek.style.transform = `translate(${cx}px, ${cy}px) rotate(${clamp((mx - cx) / 14, -9, 9)}deg)`;
    if (live) requestAnimationFrame(move);
  };
  box.addEventListener('pointermove', (e) => {
    mx = Math.min(e.clientX + 28, innerWidth - 350); my = clamp(e.clientY - 240, 10, innerHeight - 230);
    // the grid already shows every cover, so the floating preview is only for the list
    const li = !box.classList.contains('grid') && e.target.closest('li'), src = li && li.dataset.img;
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
const vio = new IntersectionObserver((es) => es.forEach((e) => { if (ring.matches) return; if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause(); }));
$$('.shot video').forEach((v) => vio.observe(v));

/* ---------- marquee: two rows that run faster, and turn round, with the scroll ---------- */
const marquee = $('.marquee');
if (marquee && !reduced) {
  marquee.classList.add('driven');
  const tracks = $$('.marquee-track', marquee).map((el, i) => ({ el, x: 0, w: 1, dir: i ? 1 : -1 }));
  const measure = () => tracks.forEach((t) => { t.w = t.el.scrollWidth / 2 || 1; if (t.dir > 0) t.x = -t.w / 2; });
  let vel = 0, way = 1, prevY = scrollY, prevT = 0, live = false, raf = 0;
  const roll = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - prevT) / 1000 || 0); prevT = now;
    const dy = scrollY - prevY; prevY = scrollY;
    vel += (dy - vel) * 0.12; if (Math.abs(dy) > 0.5) way = Math.sign(dy);
    const speed = 42 + Math.min(Math.abs(vel), 80) * 22, skew = clamp(-vel * 0.18, -10, 10);
    tracks.forEach((t) => {
      t.x += t.dir * way * speed * dt;
      t.x = ((t.x % t.w) + t.w) % t.w - t.w;
      t.el.style.transform = `translate3d(${t.x.toFixed(1)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
    });
    if (live) raf = requestAnimationFrame(roll);
  };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live && !raf) { prevT = performance.now(); prevY = scrollY; raf = requestAnimationFrame(roll); } }).observe(marquee);
  document.fonts.ready.then(measure); addEventListener('resize', measure); measure();
}

/* ---------- manifesto: each word lights as the reader reaches it ---------- */
const man = $('.manifesto');
if (man) {
  const words = [], text = $('.manifesto-text', man);
  const split = (node) => [...node.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return split(n);
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part); return; }
      const s = document.createElement('span'); s.className = 'mw'; s.textContent = part; words.push(s); frag.append(s);
    });
    n.replaceWith(frag);
  });
  split(text);
  const bar = document.createElement('div'); bar.className = 'manifesto-bar'; bar.setAttribute('aria-hidden', 'true'); bar.innerHTML = '<i></i>';
  text.after(bar);
  if (!reduced) {
    let q = false;
    const light = () => {
      q = false;
      const b = man.getBoundingClientRect(), k = clamp((innerHeight * 0.35 - b.top) / (b.height - innerHeight * 0.9), 0, 1);
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
      bar.style.setProperty('--p', k.toFixed(3)); man.style.setProperty('--ox', `${(20 + k * 30).toFixed(1)}%`);
    };
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(light); } }, { passive: true });
    addEventListener('resize', light); light();
  }
}

/* ---------- services: a vertical label for each closed panel ---------- */
$$('.does li').forEach((li) => {
  const v = document.createElement('span'); v.className = 'svc-v'; v.setAttribute('aria-hidden', 'true'); v.textContent = $('h3', li).textContent; li.append(v);
});

/* ---------- awards lean toward the pointer ---------- */
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  $$('.awards li').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const b = c.getBoundingClientRect();
      c.style.setProperty('--ry', `${(((e.clientX - b.left) / b.width - 0.5) * 14).toFixed(2)}deg`);
      c.style.setProperty('--rx', `${(-((e.clientY - b.top) / b.height - 0.5) * 12).toFixed(2)}deg`);
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  /* footer: a light follows the pointer across the big name */
  const mark = $('.wordmark'), foot = mark && mark.closest('footer');
  if (foot) {
    let gx = -999, gy = -999, cx = -999, cy = -999, on = false;
    const glide = () => {
      cx += (gx - cx) * 0.14; cy += (gy - cy) * 0.14;
      mark.style.setProperty('--wx', `${cx.toFixed(1)}px`); mark.style.setProperty('--wy', `${cy.toFixed(1)}px`);
      if (on || Math.abs(gx - cx) > 1) requestAnimationFrame(glide);
    };
    foot.addEventListener('pointermove', (e) => {
      const b = mark.getBoundingClientRect(); gx = e.clientX - b.left; gy = e.clientY - b.top;
      if (!on) { on = true; if (cx < -900) { cx = gx; cy = gy; } requestAnimationFrame(glide); }
    });
    foot.addEventListener('pointerleave', () => { on = false; gy = -600; });
  }
}

/* ---------- section labels decode, like a terminal settling ---------- */
if (!reduced) {
  const glyphs = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>_#*+';
  const decode = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    decode.unobserve(e.target);
    const node = [...e.target.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const final = node.textContent, at = [...final].map((_, i) => i / final.length * 520 + Math.random() * 380), t0 = performance.now();
    const step = (now) => {
      const t = now - t0;
      node.textContent = [...final].map((ch, i) => (ch === ' ' || t >= at[i] ? ch : glyphs[(Math.random() * glyphs.length) | 0])).join('');
      if (t < 920) requestAnimationFrame(step); else node.textContent = final;
    };
    requestAnimationFrame(step);
  }), { threshold: 1 });
  $$('.band .eyebrow, .manifesto .eyebrow').forEach((e) => decode.observe(e));
}

/* ---------- 3D renders play only while they are on screen ---------- */
const v3 = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting && !reduced) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
}), { rootMargin: '150px' });
$$('video.v3d').forEach((v) => v3.observe(v));

/* ---------- the portrait turns over ---------- */
const portrait = $('.portrait'), flipBtn = $('.flip-btn');
if (portrait && flipBtn) {
  const label = $('span', flipBtn);
  flipBtn.addEventListener('click', () => {
    const on = portrait.classList.toggle('flipped');
    flipBtn.setAttribute('aria-pressed', on); label.textContent = on ? 'Back to the photo' : 'See me in 3D';
    const v = $('.back video', portrait); if (on && v && !reduced) v.play().catch(() => {});
  });
}

/* ---------- pointer depth: cards lean, renders drift ---------- */
if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const lean = (el, maxX, maxY, extra) => {
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      el.style.setProperty('--ry', `${((x - 0.5) * maxY).toFixed(2)}deg`); el.style.setProperty('--rx', `${(-(y - 0.5) * maxX).toFixed(2)}deg`);
      if (extra) extra(el, x, y);
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg'); if (extra) extra(el, 0.5, 0.5); });
  };
  // archive covers: the card tilts, the light follows, the picture slides the other way
  items.forEach((li) => lean(li, 8, 10, (el, x, y) => {
    if (!box.classList.contains('grid')) return;
    el.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`);
    el.style.setProperty('--px', `${((0.5 - x) * 14).toFixed(1)}px`); el.style.setProperty('--py', `${((0.5 - y) * 10).toFixed(1)}px`);
  }));
  if (portrait) lean(portrait, 10, 14);
  const idea = $('.idea'), tilt = $('.idea-tilt');
  if (idea && tilt) {
    idea.addEventListener('pointermove', (e) => {
      const b = idea.getBoundingClientRect();
      tilt.style.setProperty('--ry', `${(((e.clientX - b.left) / b.width - 0.5) * 30).toFixed(2)}deg`);
      tilt.style.setProperty('--rx', `${(-((e.clientY - b.top) / b.height - 0.5) * 22).toFixed(2)}deg`);
    });
    idea.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }
  const desk = $('.float3d.desk'), career = $('.career');
  if (desk) career.addEventListener('pointermove', (e) => {
    desk.style.setProperty('--fx', `${((e.clientX / innerWidth - 0.5) * -30).toFixed(1)}px`);
    desk.style.setProperty('--fy', `${((e.clientY / innerHeight - 0.5) * -20).toFixed(1)}px`);
  });
}
