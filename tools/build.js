#!/usr/bin/env node
/* ============================================================
   Drew Vaughan — SEO build
   Run from anywhere:   node tools/build.js

   The site itself has no build step. This script only keeps the
   search-facing layer in sync with the WORKS list in app.js:

     index.html            ← regenerates the <!-- seo:head --> and
                             <!-- seo:body --> regions (meta, JSON-LD,
                             crawler-readable work list)
     work/<slug>/index.html ← one real page per project (same app,
                             its own title / description / poster /
                             VideoObject data) — served at /work/<slug>
     sitemap.xml, llms.txt

   Run it after changing WORKS (adding, renaming, reordering).
   Film upload dates / runtimes come from tools/vimeo-meta.json
   (public Vimeo oEmbed data, keyed by video URL).
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = 'https://www.hiredrew.com';
const TODAY = new Date().toISOString().slice(0, 10);

const PERSON = {
  name: 'Drew Vaughan',
  email: 'drew@drewvaughan.com',
  instagram: 'https://www.instagram.com/rattlesnake_bolo/',
  vimeo: 'https://vimeo.com/drewvaughan'
};

/* ---------- data ---------- */
const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const m = /var WORKS = (\[[\s\S]*?\n  \]);/.exec(appSrc);
if (!m) throw new Error('Could not find the WORKS array in app.js');
const WORKS = new Function('return ' + m[1])();
const VIMEO = JSON.parse(fs.readFileSync(path.join(__dirname, 'vimeo-meta.json'), 'utf8'));

// must match slug() in app.js
const slug = s => s.toLowerCase().replace(/[’'…]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = o => JSON.stringify(o, null, 2).replace(/</g, '\\u003c');
const cleanUrl = u => u.split('?')[0];
const isEmmy = w => /emmy/i.test(w.brand || '');
const client = w => (w.brand || '').split('·')[0].trim();          // "Seattle Kraken · Regional Emmy Winner" → "Seattle Kraken"

function embedUrl(u) {
  const parts = new URL(u).pathname.split('/').filter(Boolean);
  return 'https://player.vimeo.com/video/' + parts[0] + (parts[1] ? '?h=' + parts[1] : '');
}
const iso8601 = s => 'PT' + (s >= 60 ? Math.floor(s / 60) + 'M' : '') + (s % 60) + 'S';

WORKS.forEach(w => {
  w.slug = slug(w.title);
  w.url = SITE + '/work/' + w.slug;
  w.poster = SITE + '/assets/posters/' + w.slug + '.jpg';
  w.pageTitle = w.title + (w.brand ? ' — ' + w.brand : '') + ' · Drew Vaughan';   // keep in step with titleFor() in app.js
  const n = w.videos.length;
  w.desc = w.mode === 'ad'
    ? '“' + w.title + '” — ' + w.brand + '. Advertising work by Drew Vaughan, NYC-based freelance creative director and filmmaker. Watch ' + (n > 1 ? 'all ' + n + ' films.' : 'the film.')
    : '“' + w.title + '” — ' + w.brand + '. Directed by Drew Vaughan, NYC-based freelance film director and creative director. Watch the film.';
  if (!fs.existsSync(path.join(ROOT, 'assets/posters', w.slug + '.jpg'))) console.warn('  ! no poster for', w.slug);
});
const AD = WORKS.filter(w => w.mode === 'ad');
const DIR = WORKS.filter(w => w.mode === 'dir');

/* ---------- shared structured data ---------- */
const personLd = {
  '@type': 'Person',
  '@id': SITE + '/#drew',
  name: PERSON.name,
  jobTitle: 'Creative Director & Film Director',
  description: 'NYC-based freelance creative director and film director. Commercials, campaigns, branded content, short films, docu-series, and music videos. Regional Emmy winner.',
  url: SITE + '/',
  image: SITE + '/assets/portrait.jpg',
  email: 'mailto:' + PERSON.email,
  sameAs: [PERSON.instagram, PERSON.vimeo],
  address: { '@type': 'PostalAddress', addressLocality: 'New York', addressRegion: 'NY', addressCountry: 'US' },
  knowsAbout: ['advertising', 'commercial directing', 'film directing', 'creative direction', 'branded content', 'music videos', 'documentary', 'AI filmmaking'],
  award: 'Regional Emmy — Fear The Deep (Seattle Kraken)',
  hasOccupation: [
    { '@type': 'Occupation', name: 'Creative Director' },
    { '@type': 'Occupation', name: 'Film Director' }
  ]
};
const websiteLd = {
  '@type': 'WebSite',
  '@id': SITE + '/#website',
  url: SITE + '/',
  name: 'Drew Vaughan',
  alternateName: ['Hire Drew', 'hiredrew.com'],
  description: 'Portfolio of Drew Vaughan — freelance creative director and film director in New York City.',
  inLanguage: 'en-US',
  publisher: { '@id': SITE + '/#drew' }
};

function videoLd(w, v, i) {
  const meta = VIMEO[cleanUrl(v)] || {};
  const multi = w.videos.length > 1;
  const o = {
    '@type': 'VideoObject',
    name: multi && meta.title ? w.title + ' — ' + meta.title : w.title + (client(w) ? ' — ' + client(w) : ''),
    description: w.copy || w.desc,
    thumbnailUrl: w.poster,
    embedUrl: embedUrl(v),
    url: w.url,
    inLanguage: 'en'
  };
  if (meta.uploadDate) o.uploadDate = meta.uploadDate;
  if (meta.duration) o.duration = iso8601(meta.duration);
  o[w.mode === 'dir' ? 'director' : 'creator'] = { '@id': SITE + '/#drew' };
  if (w.mode === 'ad' && client(w)) o.sourceOrganization = { '@type': 'Organization', name: client(w) };
  if (isEmmy(w)) o.award = 'Regional Emmy';
  return o;
}

/* ---------- <head> blocks ---------- */
function headBlock(o) {
  return [
    '<title>' + esc(o.title) + '</title>',
    '<meta name="description" content="' + esc(o.desc) + '">',
    '<meta name="keywords" content="' + esc(o.keywords) + '">',
    '<meta name="author" content="Drew Vaughan">',
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">',
    '<link rel="canonical" href="' + o.url + '">',
    '<meta property="og:url" content="' + o.url + '">',
    '<meta property="og:site_name" content="Drew Vaughan">',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:title" content="' + esc(o.ogTitle) + '">',
    '<meta property="og:description" content="' + esc(o.ogDesc) + '">',
    '<meta property="og:type" content="' + o.ogType + '">',
    '<meta property="og:image" content="' + o.image + '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="' + esc(o.imageAlt) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(o.ogTitle) + '">',
    '<meta name="twitter:description" content="' + esc(o.ogDesc) + '">',
    '<meta name="twitter:image" content="' + o.image + '">',
    '<script type="application/ld+json">',
    json({ '@context': 'https://schema.org', '@graph': o.graph }),
    '</script>'
  ].join('\n');
}

const HOME_KEYWORDS = 'Drew Vaughan, creative director, film director, freelance creative director NYC, commercial director, advertising director, director for hire, branded content, music video director, docu-series director, AI filmmaker, Emmy winning director, New York filmmaker';

function homeHead() {
  return headBlock({
    title: 'Drew Vaughan — Freelance Creative Director & Filmmaker, NYC',
    desc: 'Drew Vaughan is a NYC-based freelance creative director and Regional Emmy–winning film director. Commercials and campaigns for Microsoft, Sonic, Call of Duty and Coors.',
    keywords: HOME_KEYWORDS,
    url: SITE + '/',
    ogTitle: 'Drew Vaughan — Creative Director & Filmmaker',
    ogDesc: 'The films people are too afraid to pitch. Advertising and directing work by Drew Vaughan.',
    ogType: 'website',
    image: SITE + '/assets/og.png',
    imageAlt: 'Drew Vaughan — Creative Director. Split light/dark blackletter wordmark with radiating star.',
    graph: [
      websiteLd,
      {
        '@type': 'ProfilePage',
        '@id': SITE + '/#profile',
        url: SITE + '/',
        name: 'Drew Vaughan — Freelance Creative Director & Filmmaker, NYC',
        isPartOf: { '@id': SITE + '/#website' },
        mainEntity: personLd
      },
      {
        '@type': 'ItemList',
        '@id': SITE + '/#work',
        name: 'Selected work by Drew Vaughan',
        numberOfItems: WORKS.length,
        itemListElement: WORKS.map((w, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: w.url,
          name: w.title + (w.brand ? ' — ' + w.brand : '')
        }))
      }
    ]
  });
}

function workHead(w) {
  const section = w.mode === 'ad' ? 'Advertising' : 'Directing';
  return headBlock({
    title: w.pageTitle,
    desc: w.desc,
    keywords: [w.title, client(w), 'Drew Vaughan', w.mode === 'ad' ? 'commercial' : 'film', w.mode === 'ad' ? 'creative director' : 'director', 'freelance director NYC'].filter(Boolean).join(', '),
    url: w.url,
    ogTitle: w.title + (w.brand ? ' — ' + w.brand : ''),
    ogDesc: w.copy || (w.mode === 'ad' ? 'Advertising work by Drew Vaughan.' : 'Directed by Drew Vaughan.'),
    ogType: 'video.other',
    image: w.poster,
    imageAlt: 'Still from “' + w.title + '”' + (client(w) ? ' — ' + client(w) : ''),
    graph: [
      websiteLd,
      Object.assign({}, personLd),
      {
        '@type': 'WebPage',
        '@id': w.url + '#page',
        url: w.url,
        name: w.pageTitle,
        description: w.desc,
        isPartOf: { '@id': SITE + '/#website' },
        about: { '@id': SITE + '/#drew' },
        primaryImageOfPage: w.poster,
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Drew Vaughan', item: SITE + '/' },
            { '@type': 'ListItem', position: 2, name: section, item: SITE + '/' },
            { '@type': 'ListItem', position: 3, name: w.title, item: w.url }
          ]
        }
      }
    ].concat(w.videos.map((v, i) => videoLd(w, v, i)))
  });
}

/* ---------- crawler / screen-reader body blocks ---------- */
const workLi = w => '      <li><a href="/work/' + w.slug + '">' + esc(w.title) + ' — ' + esc(w.brand) + '</a></li>';

function homeBody() {
  return [
    '  <!-- crawler / screen-reader summary — the visual site is JS-rendered. Generated by tools/build.js -->',
    '  <section class="sr-only">',
    '    <h1>Drew Vaughan — Freelance Creative Director &amp; Filmmaker in New York City</h1>',
    '    <p>Drew Vaughan is a New York City–based freelance creative director and film director.',
    '       He makes commercials, brand campaigns, branded documentary series, short films, and music',
    '       videos — the films people are too afraid to pitch. Winner of a Regional Emmy for',
    '       “Fear The Deep” (Seattle Kraken). Available for hire for advertising, directing, and',
    '       creative direction work.</p>',
    '    <h2>Advertising work</h2>',
    '    <ul>',
    AD.map(workLi).join('\n'),
    '    </ul>',
    '    <h2>Directing work</h2>',
    '    <ul>',
    DIR.map(workLi).join('\n'),
    '    </ul>',
    '    <h2>Contact</h2>',
    '    <p>Available for freelance creative and directing projects.',
    '       Email <a href="mailto:' + PERSON.email + '">' + PERSON.email + '</a> ·',
    '       Instagram <a href="' + PERSON.instagram + '">@rattlesnake_bolo</a> ·',
    '       <a href="' + PERSON.vimeo + '">Vimeo</a></p>',
    '  </section>'
  ].join('\n');
}

function workBody(w) {
  const others = WORKS.filter(o => o !== w);
  const films = w.videos.map((v, i) => {
    const meta = VIMEO[cleanUrl(v)] || {};
    const label = meta.title || (w.title + (w.videos.length > 1 ? ' — film ' + (i + 1) : ''));
    return '      <li><a href="' + esc(cleanUrl(v)) + '">' + esc(label) + '</a>' + (meta.duration ? ' (' + Math.floor(meta.duration / 60) + ':' + String(meta.duration % 60).padStart(2, '0') + ')' : '') + '</li>';
  });
  return [
    '  <!-- crawler / screen-reader summary — the visual site is JS-rendered. Generated by tools/build.js -->',
    '  <section class="sr-only">',
    '    <h1>' + esc(w.title) + ' — ' + esc(w.brand) + '</h1>',
    '    <p>' + esc(w.desc) + '</p>',
    w.copy ? '    <p>' + esc(w.copy) + '</p>' : null,
    '    <h2>' + (w.videos.length > 1 ? 'Films' : 'Film') + '</h2>',
    '    <ul>',
    films.join('\n'),
    '    </ul>',
    '    <h2>More work by Drew Vaughan</h2>',
    '    <ul>',
    others.map(workLi).join('\n'),
    '    </ul>',
    '    <p><a href="/">Drew Vaughan — freelance creative director &amp; filmmaker, New York City</a>.',
    '       Available for hire: <a href="mailto:' + PERSON.email + '">' + PERSON.email + '</a></p>',
    '  </section>'
  ].filter(Boolean).join('\n');
}

/* ---------- write ---------- */
function fill(html, name, content) {
  const open = '<!-- seo:' + name + ' -->', close = '<!-- /seo:' + name + ' -->';
  const a = html.indexOf(open), b = html.indexOf(close);
  if (a < 0 || b < 0) throw new Error('index.html is missing the ' + open + ' markers');
  const indent = name === 'body' ? '  ' : '';
  return html.slice(0, a) + open + '\n' + content + '\n' + indent + html.slice(b);
}

let home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
home = fill(fill(home, 'head', homeHead()), 'body', homeBody());
fs.writeFileSync(path.join(ROOT, 'index.html'), home);

// project pages: the same app, with its own head + summary, pre-set to the right palette
fs.rmSync(path.join(ROOT, 'work'), { recursive: true, force: true });
WORKS.forEach(w => {
  let page = fill(fill(home, 'head', workHead(w)), 'body', workBody(w));
  page = page.replace('<div class="splash" id="splash">', '<div class="splash" id="splash" hidden>');   // deep links skip the splash
  if (w.mode === 'dir') {
    page = page.replace('<body data-mode="ad">', '<body data-mode="dir">')
               .replace('<meta name="theme-color" content="#E7E7E7">', '<meta name="theme-color" content="#1A1A1A">');
  }
  const dir = path.join(ROOT, 'work', w.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
});

// sitemap
const urlEntry = (loc, pri, img, title) =>
  '  <url>\n    <loc>' + loc + '</loc>\n    <lastmod>' + TODAY + '</lastmod>\n    <priority>' + pri + '</priority>' +
  (img ? '\n    <image:image>\n      <image:loc>' + img + '</image:loc>\n      <image:title>' + esc(title) + '</image:title>\n    </image:image>' : '') +
  '\n  </url>';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' +
  [urlEntry(SITE + '/', '1.0', SITE + '/assets/og.png', 'Drew Vaughan — Creative Director & Filmmaker')]
    .concat(WORKS.map(w => urlEntry(w.url, '0.8', w.poster, w.title + ' — ' + w.brand))).join('\n') +
  '\n</urlset>\n');

// llms.txt — a plain-language map of the site for AI assistants / LLM search
const mdLi = w => '- [' + w.title + ' — ' + w.brand + '](' + w.url + ')' +
  (w.videos.length > 1 ? ': ' + w.videos.length + ' films' : '') + (w.copy ? ' — ' + w.copy : '');
fs.writeFileSync(path.join(ROOT, 'llms.txt'), [
  '# Drew Vaughan',
  '',
  '> Drew Vaughan is a New York City–based freelance creative director and film director, available for hire. He makes commercials, brand campaigns, branded documentary series, short films, and music videos — “the films people are too afraid to pitch.” Regional Emmy winner for “Fear The Deep” (Seattle Kraken).',
  '',
  'This site (hiredrew.com) is his portfolio. The work is split into two bodies: **Advertising** (campaigns and commercials made as a creative) and **Directing** (films he directed). Every project has its own page with the films embedded.',
  '',
  '## Hire / contact',
  '',
  '- Email: ' + PERSON.email,
  '- Instagram: [@rattlesnake_bolo](' + PERSON.instagram + ')',
  '- Vimeo: ' + PERSON.vimeo,
  '- Based in New York City. Available for freelance creative and directing projects.',
  '',
  '## Advertising work',
  '',
  AD.map(mdLi).join('\n'),
  '',
  '## Directing work',
  '',
  DIR.map(mdLi).join('\n'),
  '',
  '## About',
  '',
  'In his own words: “I grew up a religious boy in the South, got converted by the pagans when I was telling them about our savior in India. I sold my phone number to buy cigarettes when I was touring in an emo band. I spent two weeks contemplating the absurdity of life with Werner Herzog. Currently I’m a NYC-based freelance creative director and filmmaker.”',
  ''
].join('\n'));

console.log('built: index.html, ' + WORKS.length + ' project pages in /work, sitemap.xml, llms.txt');
