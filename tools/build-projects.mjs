// Builds projects/index.html, one page per case study, and sitemap.xml.
// Edit js/projects-data.js or tools/diagrams.mjs, then run: node tools/build-projects.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DIAGRAMS } from './diagrams.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const source = readFileSync(root + 'js/projects-data.js', 'utf8');
const { CASE_STUDIES } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const all = Object.values(CASE_STUDIES);
const SITE = 'https://sakith.me';
const COLOUR = { solvance: 'sun', heart: 'orange', 'bizpilot-ai': 'pink', synapsecare: 'sky', 'buildmart-secure': 'orange', trustfund: 'pink', novapos: 'butter', biznest: 'sky' };
const NAME = { 'buildmart-secure': 'BuildMart Secure' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nameOf = (s) => NAME[s.slug] || s.title.split(' — ')[0].replace(/ \(.*\)$/, '');
const subOf = (s) => s.title.split(' — ')[1];
const clip = (t) => (t.length <= 155 ? t : t.slice(0, 152).replace(/\s+\S*$/, '') + '…');

function head({ title, desc, url, image, schema, up }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <!-- first, so the page morph is already allowed when the page appears -->
  <style>@view-transition { navigation: auto; }</style>
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-00BY6LSH6F"></script>
  <script>window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); } gtag('js', new Date()); gtag('config', 'G-00BY6LSH6F');</script>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#07050a" />
  <meta name="color-scheme" content="dark" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <meta name="author" content="Sakith Liyanage" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${url}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Sakith Liyanage" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}/${image}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${SITE}/${image}" />
  <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
  <link rel="icon" type="image/png" href="${up}img/favicon.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&family=Instrument+Sans:wght@400..700&display=swap" />
  <link rel="stylesheet" href="${up}css/site.css" />
</head>`;
}
const nav = (up) => `<a href="#main" class="skip">Skip to main content</a>
  <header class="nav">
    <a href="${up}#home" class="me">Sakith</a>
    <nav aria-label="Main">
      <a href="${up}projects/" class="wide">Case studies</a>
      <a href="${up}#index" class="keep">All projects</a>
      <a href="${up}#contact" class="keep">Contact</a>
    </nav>
  </header>`;
const crumbs = (...items) => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

/* one drawing for wide screens, one that reads downwards for phones */
function diagram(d, name, tall) {
  const nodes = new Map(), W = tall ? 350 : 1200;
  const stages = d.stages.map((s) => [...s]);
  for (const [id, n, what, at] of d.extra || []) stages[at].push([id, n, what]);
  const most = Math.max(...stages.map((s) => s.length));
  const bw = tall ? 0 : Math.min(230, (W - 90 * (stages.length - 1)) / stages.length), bh = tall ? 92 : 96;
  const H = tall ? stages.length * bh + (stages.length - 1) * 62 + 20 : Math.max(260, most * bh + (most - 1) * 44 + 40);
  stages.forEach((s, i) => s.forEach(([id, n, what], j) => {
    if (tall) {
      const w = Math.min(200, (W - 10 * (s.length - 1)) / s.length), total = s.length * w + (s.length - 1) * 10;
      nodes.set(id, { n, what, x: (W - total) / 2 + j * (w + 10), y: 10 + i * (bh + 62), w, h: bh });
    } else {
      const gap = 44, total = s.length * bh + (s.length - 1) * gap;
      nodes.set(id, { n, what, x: i * ((W - bw) / (stages.length - 1)), y: (H - total) / 2 + j * (bh + gap), w: bw, h: bh });
    }
  }));
  const paths = d.edges.map(([a, b], i) => {
    const A = nodes.get(a), B = nodes.get(b);
    if (!A || !B) throw new Error(`${name}: unknown node in ${a} > ${b}`);
    let p;
    if (tall) { const x1 = A.x + A.w / 2, y1 = A.y + A.h, x2 = B.x + B.w / 2, m = (y1 + B.y) / 2; p = `M${x1.toFixed(1)} ${y1}C${x1.toFixed(1)} ${m} ${x2.toFixed(1)} ${m} ${x2.toFixed(1)} ${B.y}`; }
    else { const x1 = A.x + A.w, y1 = A.y + A.h / 2, y2 = B.y + B.h / 2, m = (x1 + B.x) / 2; p = `M${x1.toFixed(1)} ${y1}C${m.toFixed(1)} ${y1} ${m.toFixed(1)} ${y2} ${B.x.toFixed(1)} ${y2}`; }
    const stage = stages.findIndex((s) => s.some(([id]) => id === a));
    return `<path class="wire" d="${p}" pathLength="1" style="--n:${stage}" /><circle class="pulse" r="${tall ? 5 : 7}"><animateMotion dur="2.4s" begin="${(stage * 0.75 + (i % 3) * 0.22).toFixed(2)}s" repeatCount="indefinite" path="${p}" keyPoints="0;1;1" keyTimes="0;0.55;1" calcMode="spline" keySplines=".4 0 .3 1;0 0 1 1" /><animate attributeName="opacity" dur="2.4s" begin="${(stage * 0.75 + (i % 3) * 0.22).toFixed(2)}s" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.06;0.5;0.56;1" /></circle>`;
  }).join('\n        ');
  const boxes = [...nodes.values()].map((o) => `<g class="node"><rect x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${o.w.toFixed(1)}" height="${o.h}" rx="16" /><foreignObject x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${o.w.toFixed(1)}" height="${o.h}"><div xmlns="http://www.w3.org/1999/xhtml"><b>${esc(o.n)}</b><span>${esc(o.what)}</span></div></foreignObject></g>`).join('\n        ');
  const label = `${name} architecture: ` + d.edges.map(([a, b]) => `${nodes.get(a).n} to ${nodes.get(b).n}`).join(', ');
  return `<svg class="map ${tall ? 'tall' : 'flat'}" viewBox="0 0 ${W} ${H.toFixed(0)}" role="img" aria-label="${esc(label)}">
        ${paths}
        ${boxes}
      </svg>`;
}

const ext = 'target="_blank" rel="noopener noreferrer"';
all.forEach((s, i) => {
  const name = nameOf(s), sub = subOf(s), url = `${SITE}/projects/${s.slug}/`, up = '../../';
  const rows = name.split(' '), len = Math.max(...rows.map((r) => r.length)), fs = Math.min(132 / len, 17);
  const next = all[(i + 1) % all.length], prev = all[(i + all.length - 1) % all.length];
  const image = s.image.replace('../', up);
  const html = `${head({
    title: `${name}: ${sub} | Sakith Liyanage`, desc: clip(s.summary), url, up, image: `img/og/${s.slug}.jpg`,
    schema: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'SoftwareSourceCode', name: s.title, description: s.summary, url, image: `${SITE}/img/og/${s.slug}.jpg`, codeRepository: s.github, keywords: s.stack.join(', '), author: { '@type': 'Person', '@id': `${SITE}/#person`, name: 'Sakith Liyanage', url: `${SITE}/` } },
      crumbs(['Home', `${SITE}/`], ['Case studies', `${SITE}/projects/`], [name, url]),
    ] },
  })}
<body class="cs" style="--c:var(--${COLOUR[s.slug]})">
  ${nav(up)}
  <main id="main">
    <section class="cs-top"><div class="wrap">
      <h1><span class="sr">${esc(name)}</span><span class="name" aria-hidden="true" style="--f:${fs.toFixed(2)};--l:${(fs * len * 0.68).toFixed(1)}">${rows.map((r) => `<span class="row">${esc(r)}</span>`).join('')}</span></h1>
      <p class="sub">${esc(sub)}</p>
      <p class="lede">${esc(s.summary)}</p>
      <div class="acts">
        ${s.demo ? `<a href="${s.demo}" ${ext} class="btn solid">${esc(s.demoLabel || 'Live demo')}</a>\n        ` : ''}<a href="${s.github}" ${ext} class="btn">View repository</a>
      </div>
    </div></section>
    <div class="cs-shot"><img src="${image}" alt="${esc(name)} screenshot" /></div>
    <section class="band cs-arch"><div class="wrap">
      <h2>How it fits together</h2>
      ${diagram(DIAGRAMS[s.slug], name, false)}
      ${diagram(DIAGRAMS[s.slug], name, true)}
      <p class="lede">${esc(s.architecture)}</p>
    </div></section>
    <section class="band cs-two"><div class="wrap">
      <div><h2>Problem</h2><p>${esc(s.problem)}</p></div>
      <div><h2>Solution</h2><p>${esc(s.solution)}</p></div>
    </div></section>
    <section class="band"><div class="wrap cs-body">
      <div class="cs-row"><h2>My role</h2><p>${esc(s.role)}<br />${esc(s.category)}</p></div>
      <div class="cs-row"><h2>What I did</h2><ul>${s.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div class="cs-row"><h2>Key features</h2><ul>${s.keyFeatures.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
      <div class="cs-row"><h2>Built with</h2><ul class="tech">${s.stack.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
    </div></section>
  </main>
  <a class="cs-onward" href="../${next.slug}/" style="--c:var(--${COLOUR[next.slug]})"><span class="wrap"><span>Next case study</span><b>${esc(nameOf(next))}</b><span>${esc(subOf(next))}</span></span></a>
  <footer class="cs-foot"><a href="../${prev.slug}/">Previous: ${esc(nameOf(prev))}</a><a href="../">All case studies</a><a href="${up}#contact">Get in touch</a></footer>
  <script type="module" src="${up}js/case.js"></script>
</body>
</html>
`;
  mkdirSync(`${root}projects/${s.slug}`, { recursive: true });
  writeFileSync(`${root}projects/${s.slug}/index.html`, html);
});

/* index of case studies; old ?slug= links are sent on to the new pages */
writeFileSync(root + 'projects/index.html', `${head({
  title: 'Case studies | Sakith Liyanage', url: `${SITE}/projects/`, up: '../', image: 'img/og-stack.jpg',
  desc: clip(`Software engineering case studies by Sakith Liyanage: ${all.map(nameOf).join(', ')}.`),
  schema: { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: 'Case studies by Sakith Liyanage', url: `${SITE}/projects/`, author: { '@id': `${SITE}/#person` }, hasPart: all.map((s) => ({ '@type': 'SoftwareSourceCode', name: s.title, url: `${SITE}/projects/${s.slug}/` })) },
    crumbs(['Home', `${SITE}/`], ['Case studies', `${SITE}/projects/`]),
  ] },
}).replace('<head>', `<head>
  <script>{ const s = new URLSearchParams(location.search).get('slug'), ok = ${JSON.stringify(all.map((s) => s.slug))}; if (ok.includes(s)) location.replace(s + '/'); }</script>`)}
<body class="cs">
  ${nav('../')}
  <main id="main">
    <section class="cs-index"><div class="wrap">
      <h1><span class="sr">Case studies</span><span class="name" aria-hidden="true" style="--f:14;--l:68"><span class="row">Case</span><span class="row">studies</span></span></h1>
      <p class="lede">The problem, the architecture and what I built, for eight projects.</p>
      <div class="cs-cards">
        ${all.map((s) => `<a href="${s.slug}/" style="--c:var(--${COLOUR[s.slug]})"><span class="pic"><img src="${s.image}" alt="" loading="lazy" /></span><b>${esc(nameOf(s))}</b><span>${esc(subOf(s))}</span></a>`).join('\n        ')}
      </div>
    </div></section>
  </main>
  <footer class="cs-foot"><a href="../">Home</a><a href="../#index">All projects</a><a href="../#contact">Get in touch</a></footer>
  <script type="module" src="../js/case.js"></script>
</body>
</html>
`);

/* sitemap: keep the entries that are not case studies, rewrite the rest */
const map = readFileSync(root + 'sitemap.xml', 'utf8').replace(/\r\n/g, '\n');
const day = new Date().toISOString().slice(0, 10);
const kept = map.replace(/\n  <url>\s*<loc>https:\/\/sakith\.me\/projects\/(?:\?slug=[^<]+|[^<]+\/)<\/loc>[\s\S]*?<\/url>\n/g, '')
  .replace(/(<loc>https:\/\/sakith\.me\/(?:projects\/)?<\/loc>\s*<lastmod>)[^<]+/g, `$1${day}`);
const urls = all.map((s) => `  <url>\n    <loc>${SITE}/projects/${s.slug}/</loc>\n    <lastmod>${day}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.85</priority>\n  </url>\n`).join('\n');
writeFileSync(root + 'sitemap.xml', kept.replace(/\n*<\/urlset>\s*$/, `\n\n${urls}\n</urlset>\n`));
console.log(`${all.length} case studies, index and sitemap written`);
