import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECTS, SITE_ORIGIN, type Project } from '../src/data/content.ts';
import { renderCvHtml } from '../../backend/src/cv.ts';

const DIST_DIR = join(process.cwd(), 'dist');

function esc(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function listSection(title: string, items: string[]): string {
  if (items.length === 0) return '';
  return `<section class="card"><h2>${esc(title)}</h2><ul>${items.map((item) => `<li>${esc(item)}</li>`).join('')}</ul></section>`;
}

function renderProjectPage(p: Project, prev: Project, next: Project): string {
  const url = `${SITE_ORIGIN}/projects/${p.id}/`;
  const title = `${p.title} — ${p.subtitle} | Ritesh Choubey`;
  const image = `${SITE_ORIGIN}${p.screenshot ?? '/og-card.png'}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    url,
    headline: `${p.title} — ${p.subtitle}`,
    description: p.desc,
    image,
    author: {
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#person`,
      name: 'Ritesh Choubey',
      url: `${SITE_ORIGIN}/`,
    },
    isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
  };

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(p.desc)}" />
  <link rel="canonical" href="${esc(url)}" />
  <link rel="icon" type="image/png" href="/apple-touch-icon.png" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(p.desc)}" />
  <meta property="og:url" content="${esc(url)}" />
  <meta property="og:image" content="${esc(image)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(p.desc)}" />
  <meta name="twitter:image" content="${esc(image)}" />
  <script type="application/ld+json">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #f4efe4; color: #16130e; font: 18px/1.6 Georgia, serif; }
    header, main, footer { max-width: 960px; margin: 0 auto; padding: 24px clamp(18px, 4vw, 40px); }
    nav { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; border-bottom: 2px solid #16130e; padding-bottom: 14px; font: 600 13px/1.4 ui-monospace, monospace; text-transform: uppercase; letter-spacing: 0.12em; }
    a { color: inherit; }
    .btn { display: inline-block; padding: 10px 18px; border: 2px solid #16130e; box-shadow: 4px 4px 0 #16130e; background: #fffdf6; text-decoration: none; font: 700 14px/1 Helvetica, Arial, sans-serif; margin-right: 10px; margin-bottom: 10px; }
    .btn-red { background: #e8491d; color: #fff; }
    .btn-yellow { background: #ffc531; }
    .hero { margin: 28px 0; }
    .eyebrow { font: 600 12px/1 ui-monospace, monospace; letter-spacing: 0.2em; text-transform: uppercase; color: #e8491d; }
    h1 { font: 800 clamp(40px, 8vw, 78px)/0.96 Helvetica, Arial, sans-serif; letter-spacing: -0.025em; text-transform: uppercase; margin: 12px 0; }
    h2 { font: 800 22px/1.1 Helvetica, Arial, sans-serif; text-transform: uppercase; margin: 0 0 12px; }
    .shot { width: 100%; display: block; border: 2px solid #16130e; box-shadow: 8px 8px 0 #16130e; margin: 24px 0 32px; background: #ebe2d2; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; margin: 22px 0; }
    .card { background: #fffdf6; border: 2px solid #16130e; box-shadow: 6px 6px 0 #16130e; padding: 22px; }
    .card.yellow { background: #ffc531; }
    .card.ink { background: #16130e; color: #f4efe4; }
    .tech { display: flex; flex-wrap: wrap; gap: 8px; list-style: none; padding: 0; margin: 12px 0 0; font: 600 12px/1 ui-monospace, monospace; }
    .tech li { border: 2px solid #16130e; background: #fffdf6; color: #16130e; padding: 6px 10px; border-radius: 999px; }
    ul { margin: 0; padding-left: 20px; }
    li + li { margin-top: 8px; }
    .pager { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; border-top: 2px solid #16130e; margin-top: 36px; padding-top: 20px; font: 700 15px/1.4 Helvetica, Arial, sans-serif; }
  </style>
</head>
<body>
  <header>
    <nav>
      <a href="/#work">← All projects</a>
      <a href="/">Ritesh Choubey</a>
    </nav>
  </header>
  <main>
    <article>
      <div class="hero">
        <p class="eyebrow">Case study / ${esc(p.num)} · ${esc(p.status)}</p>
        <h1>${esc(p.title)}</h1>
        <p><strong>${esc(p.subtitle)}.</strong> ${esc(p.overview)}</p>
        <div>
          ${p.live ? `<a class="btn btn-red" href="${esc(p.live)}" target="_blank" rel="noreferrer">Open live demo ↗</a>` : ''}
          ${p.github ? `<a class="btn btn-yellow" href="${esc(p.github)}" target="_blank" rel="noreferrer">View GitHub ↗</a>` : ''}
          <a class="btn" href="/#contact">Contact Ritesh</a>
        </div>
      </div>
      ${p.screenshot ? `<img class="shot" src="${esc(p.screenshot)}" alt="${esc(p.screenshotAlt ?? p.title)}" />` : ''}
      <div class="grid">
        <section class="card"><h2>The problem</h2><p>${esc(p.problem)}</p></section>
        <section class="card yellow"><h2>The solution</h2><p>${esc(p.solution)}</p></section>
      </div>
      <div class="grid">
        ${listSection('Technical implementation', p.implementation)}
        <section class="card">
          <h2>My contribution</h2>
          <p>${esc(p.contribution)}</p>
          <ul class="tech">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        </section>
      </div>
      <div class="grid">
        ${listSection('Engineering challenges', p.challenges)}
        <section class="card ink">
          <h2>Verified testing &amp; status</h2>
          <ul>${p.outcomes.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
          <p style="font-size:14px;opacity:0.86;margin-top:14px">${esc(p.verification)}</p>
        </section>
      </div>
      <div class="pager">
        <a href="/projects/${esc(prev.id)}/">← ${esc(prev.title)}</a>
        <a href="/projects/${esc(next.id)}/">${esc(next.title)} →</a>
      </div>
    </article>
  </main>
  <footer>
    <p style="font:600 12px/1.4 ui-monospace,monospace">© ${new Date().getFullYear()} Ritesh Choubey · ${esc(SITE_ORIGIN)}</p>
  </footer>
</body>
</html>`;
}

mkdirSync(DIST_DIR, { recursive: true });
const urls: string[] = [`${SITE_ORIGIN}/`];

PROJECTS.forEach((p, i) => {
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length]!;
  const next = PROJECTS[(i + 1) % PROJECTS.length]!;
  const dir = join(DIST_DIR, 'projects', p.id);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), renderProjectPage(p, prev, next), 'utf8');
  urls.push(`${SITE_ORIGIN}/projects/${p.id}/`);
});

// Preserve the recruiter CV route on static hosting without starting the API.
mkdirSync(join(DIST_DIR, 'api', 'cv'), { recursive: true });
writeFileSync(join(DIST_DIR, 'api', 'cv', 'index.html'), renderCvHtml(), 'utf8');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u)}</loc></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
console.log(`[seo] generated ${PROJECTS.length} project pages + sitemap.xml in dist/`);
