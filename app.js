/* ============================================================
   Drew Vaughan — Portfolio Landing
   Interactive "array" mark that doubles as a portfolio dial.
   Selector math ported 1:1 from the design handoff logic block
   (markSvgCentered / markSvgMobile / state / handlers).
   ============================================================ */
(function () {
  'use strict';

  var SVGNS = 'http://www.w3.org/2000/svg';
  function svgEl(name, attrs) {
    var el = document.createElementNS(SVGNS, name);
    if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  // rough gaussian in [-1.5, 1.5]-ish, used for clumped grain scatter
  function gaussian() { return (Math.random() + Math.random() + Math.random() - 1.5); }

  // true when a full-screen layer (splash / lightbox / contact) covers the page —
  // the background fields skip drawing to save the frames for what's visible.
  // A dismissing splash no longer counts: the page must be alive behind the fade.
  function overlayBusy() {
    return (els.splash && !els.splash.hidden && !els.splash.classList.contains('dismiss')) ||
           (els.lightbox && !els.lightbox.hidden) ||
           (els.contact && !els.contact.hidden);
  }

  /* ---- work data ----
     Advertising = real projects. Each project holds one or more Vimeo share URLs
     (played in the lightbox), optional copy, and optional photos.
     After editing this list run `node tools/build.js` — it regenerates the
     per-project pages (/work/<slug>), sitemap.xml, llms.txt and the SEO blocks. */
  var WORKS = [
    { mode: 'ad', title: 'Judgement Day', brand: 'Luma AI Dream Brief',
      videos: ['https://vimeo.com/1177881934?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/judgement-day.webp', thumbMs: 8640,
      copy: 'Submission for the Luma AI Dream Brief competition. Based off a script I wrote that, for all the right reasons, died in the presentation.' },
    { mode: 'ad', title: 'You Don’t Need…', brand: 'Microsoft Copilot',
      videos: ['https://vimeo.com/1025263470/b714c26ba6?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/you-dont-need.webp', thumbMs: 4880 },
    { mode: 'ad', title: 'Live Free', brand: 'Sonic',
      videos: ['https://vimeo.com/982126615/a1dca0a2e9?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/live-free.webp', thumbMs: 6080 },
    { mode: 'ad', title: 'Spend Your Life Living', brand: 'Northwestern Mutual',
      videos: ['https://vimeo.com/410285664?fl=pl&fe=sh',
               'https://vimeo.com/410285190?fl=pl&fe=sh',
               'https://vimeo.com/410284715?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/spend-your-life-living.webp', thumbMs: 9520 },
    { mode: 'ad', title: 'Seize Glory', brand: 'Call of Duty',
      videos: ['https://vimeo.com/175483537?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/seize-glory.webp', thumbMs: 9200 },
    { mode: 'ad', title: 'Chateau JJ', brand: 'Jimmy John’s',
      videos: ['https://vimeo.com/700975384?fl=pl&fe=sh'],
      thumb: '/assets/thumbs/chateau-jj.webp', thumbMs: 6960,
      photos: ['/assets/jj/jjs0300_HollyCowart.gif',
               '/assets/jj/jjs0201_HollyCowart.webp',
               '/assets/jj/jjs0202_HollyCowart.webp',
               '/assets/jj/jjs0203X_HollyCowart.webp',
               '/assets/jj/jjs0204_HollyCowart.webp',
               '/assets/jj/jjs0207_HollyCowart.webp',
               '/assets/jj/jjs0209_HollyCowart.webp',
               '/assets/jj/jjs0211_HollyCowart.webp',
               '/assets/jj/ChateauJeJe_MATCHES.webp',
               '/assets/jj/AS0A1304.webp',
               '/assets/jj/AS0A2811.webp',
               '/assets/jj/Alts_AS0A1629.webp',
               '/assets/jj/Alts_AS0A7528.webp',
               '/assets/jj/Alts_AS0A7568.webp'] },
    { mode: 'ad', title: 'Pay Better', brand: 'Afterpay',
      thumb: '/assets/thumbs/pay-better.webp', thumbMs: 6240,
      videos: ['https://vimeo.com/795721838?fl=pl&fe=sh',
               'https://vimeo.com/795724223?fl=pl&fe=sh',
               'https://vimeo.com/795724304?fl=pl&fe=sh',
               'https://vimeo.com/795724320?fl=pl&fe=sh',
               'https://vimeo.com/795724243?fl=pl&fe=sh'] },
    { mode: 'ad', title: 'How It’s Done', brand: 'Coors Banquet',
      thumb: '/assets/thumbs/how-its-done.webp', thumbMs: 6160,
      videos: ['https://vimeo.com/175486434?fl=pl&fe=sh',
               'https://vimeo.com/292845912?fl=pl&fe=sh',
               'https://vimeo.com/292845907?fl=pl&fe=sh',
               'https://vimeo.com/292847432?fl=pl&fe=sh',
               'https://vimeo.com/292845905?fl=pl&fe=sh'] },
    { mode: 'ad', title: 'COD Time', brand: 'Call of Duty',
      thumb: '/assets/thumbs/cod-time.webp', thumbMs: 5520,
      videos: ['https://vimeo.com/143549520?fl=pl&fe=sh',
               'https://vimeo.com/143549652?fl=pl&fe=sh',
               'https://vimeo.com/143549651?fl=pl&fe=sh',
               'https://vimeo.com/143549653?fl=pl&fe=sh',
               'https://vimeo.com/143208067?fl=pl&fe=sh'] },

    { mode: 'dir', title: 'Advice | Woman', brand: 'Experimental Short',
      videos: ['https://vimeo.com/1075509214?share=copy'],
      thumb: '/assets/thumbs/advice-woman.webp', thumbMs: 5760 },
    { mode: 'dir', title: 'Proof Of Concept 1', brand: 'Nike Running Spec',
      videos: ['https://vimeo.com/1176420506?share=copy'],
      thumb: '/assets/thumbs/proof-of-concept-1.webp', thumbMs: 5280 },
    { mode: 'dir', title: 'Advice | Elmo', brand: 'Experimental Short',
      videos: ['https://vimeo.com/1077281305?share=copy'],
      thumb: '/assets/thumbs/advice-elmo.webp', thumbMs: 6160 },
    { mode: 'dir', title: 'Climb Higher', brand: 'Branded Docu-Series',
      videos: ['https://vimeo.com/915746938?share=copy'],
      thumb: '/assets/thumbs/climb-higher.webp', thumbMs: 9120 },
    { mode: 'dir', title: 'Fear The Deep', brand: 'Seattle Kraken · Regional Emmy Winner',
      videos: ['https://vimeo.com/609952468?share=copy'],
      thumb: '/assets/thumbs/fear-the-deep.webp', thumbMs: 6320 },
    { mode: 'dir', title: 'From Ground to Glass', brand: 'High Desert Cactus Vodka',
      videos: ['https://vimeo.com/612982942?share=copy'],
      thumb: '/assets/thumbs/from-ground-to-glass.webp', thumbMs: 7360 },
    { mode: 'dir', title: 'Cured', brand: 'Slate Cycle 1 Film',
      videos: ['https://vimeo.com/1150166220?share=copy'],
      thumb: '/assets/thumbs/cured.webp', thumbMs: 8880 },
    { mode: 'dir', title: 'Don’t Let This Love Go to Waste', brand: 'Music Video · Documentary',
      videos: ['https://vimeo.com/529048431?share=copy'],
      thumb: '/assets/thumbs/dont-let-this-love-go-to-waste.webp', thumbMs: 6560 },
    { mode: 'dir', title: 'Elvis', brand: 'Beats by Dre Spec',
      videos: ['https://vimeo.com/373919041?share=copy'],
      thumb: '/assets/thumbs/elvis.webp', thumbMs: 6960 },
    { mode: 'dir', title: 'Dawes | Things Happen', brand: 'Music Video',
      videos: ['https://vimeo.com/142750236?share=copy'],
      thumb: '/assets/thumbs/dawes-things-happen.webp', thumbMs: 8560 }
  ];

  // per-project centre glyph (runes / sigils) — index into current mode's works
  var GLYPHS = ['☉','☾','✦','☿','♄','♆','⚚','†','ᚦ','ᛟ','ᚨ','ᛉ','ᛃ','◆','✠','⸸'];

  // vimeo.com/ID or vimeo.com/ID/HASH  ->  player.vimeo.com embed URL
  function vimeoEmbed(url) {
    try {
      var u = new URL(url);
      var parts = u.pathname.split('/').filter(Boolean);
      var e = 'https://player.vimeo.com/video/' + parts[0] + '?';
      if (parts[1]) e += 'h=' + parts[1] + '&';
      return e + 'dnt=1&title=0&byline=0&portrait=0&color=B5892E';
    } catch (err) { return url; }
  }

  var THEME = {
    ad:  { line: '#1A1A1A', dotFill: '#1A1A1A', dotStroke: '#E7E7E7', acc: '#B5892E' },
    dir: { line: '#E7E7E7', dotFill: '#E7E7E7', dotStroke: '#1A1A1A', acc: '#B5892E' }
  };

  /* ---- state ---- */
  var state = { idx: 0, mode: 'ad', view: 'wheel' };   // view: 'wheel' | 'galaxy'
  var entered = false;   // true once a side is chosen (or a deep link resolved) — gates hash writes

  /* ---- deep links: every project has a real URL, /work/<slug>, backed by a static
     page generated by tools/build.js (so it is indexable and unfurls with its own
     title + poster). Old hash links (#/advertising/<slug>) still resolve. ---- */
  function slug(s) {
    return s.toLowerCase().replace(/[’'…]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }
  function hashFor(w) {
    return '#/' + (w.mode === 'dir' ? 'directing' : 'advertising') + '/' + slug(w.title);
  }
  function pathFor(w) { return '/work/' + slug(w.title); }
  function titleFor(w) { return w.title + (w.brand ? ' — ' + w.brand : '') + ' · Drew Vaughan'; }
  function workFromPath(p) {
    var m = /^\/work\/([a-z0-9-]+)\/?$/.exec(p || '');
    if (!m) return null;
    for (var i = 0; i < WORKS.length; i++) {
      if (slug(WORKS[i].title) === m[1]) {
        var mode = WORKS[i].mode;
        var list = WORKS.filter(function (w) { return w.mode === mode; });
        return { mode: mode, idx: list.indexOf(WORKS[i]), viaPath: true };
      }
    }
    return null;
  }
  function workFromLocation() { return workFromPath(location.pathname) || workFromHash(location.hash); }
  function workFromHash(h) {
    var m = /^#\/(advertising|directing)\/([a-z0-9-]+)/.exec(h || '');
    if (!m) return null;
    var mode = m[1] === 'directing' ? 'dir' : 'ad';
    var list = WORKS.filter(function (w) { return w.mode === mode; });
    for (var i = 0; i < list.length; i++) {
      if (slug(list[i].title) === m[2]) return { mode: mode, idx: i };
    }
    return null;
  }

  function currentWorks() { return WORKS.filter(function (w) { return w.mode === state.mode; }); }
  function count() { return currentWorks().length; }
  function active() { var N = count(); return ((state.idx % N) + N) % N; }
  function step(d) { state.idx += d; render(); }
  function setMode(m) {
    if (state.mode !== m) {
      state.mode = m; state.idx = 0;
      rebuildMarks(); render();
      if (state.view === 'galaxy') buildGalaxy();   // re-chart the cosmos for the new body of work
    }
  }
  function select(i) {
    var N = count(), a = active(), d = ((i - a) % N + N) % N;
    if (d > N / 2) d -= N;
    state.idx += d; render();
  }

  /* ============================================================
     Corner sun mark  (port of sun(ink, ink, 58, 2))
     ============================================================ */
  // radiating-lines mark — straight black spokes from centre, no circle, no sparkle
  function buildCornerMark() {
    var cx = 110, cy = 110, N = 24, inner = 6, outer = 104, sw = 3;
    var svg = svgEl('svg', { width: 58, height: 58, viewBox: '0 0 220 220' });
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2;
      svg.appendChild(svgEl('line', {
        x1: cx + Math.cos(a) * inner, y1: cy + Math.sin(a) * inner,
        x2: cx + Math.cos(a) * outer, y2: cy + Math.sin(a) * outer,
        stroke: 'currentColor', 'stroke-width': sw
      }));
    }
    return svg;
  }

  /* ============================================================
     Desktop mark  (port of markSvgCentered, size 560)
     Rotating group; active node sits at the bottom pointer.
     ============================================================ */
  var desktop = null;
  function buildDesktopMark() {
    var size = 560, cx = 280, cy = 280, N = count(), step360 = 360 / N;
    var svg = svgEl('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size });
    svg.style.touchAction = 'none';

    var g = svgEl('g', {});
    g.style.transformOrigin = cx + 'px ' + cy + 'px';
    g.style.transition = 'transform 0.6s cubic-bezier(.2,.7,.2,1)';

    var spokes = [];
    var SP = N * 6;   // multiple of N so every 6th spoke lands exactly on a dot
    for (var i = 0; i < SP; i++) {
      var a = (i / SP) * Math.PI * 2;
      var ln = svgEl('line', {
        x1: cx + Math.cos(a) * 78,  y1: cy + Math.sin(a) * 78,
        x2: cx + Math.cos(a) * 250, y2: cy + Math.sin(a) * 250,
        'stroke-opacity': 0.45, 'stroke-width': 1
      });
      spokes.push(ln); g.appendChild(ln);
    }
    // one radial arm per work — the work "comes off" the star's edge out to its node
    var arms = [];
    for (var m = 0; m < N; m++) {
      var am = (m * step360) * Math.PI / 180;
      var arm = svgEl('line', {
        x1: cx + Math.cos(am) * 64, y1: cy + Math.sin(am) * 64,
        x2: cx + Math.cos(am) * 244, y2: cy + Math.sin(am) * 244,
        'stroke-linecap': 'round'
      });
      arm.style.transition = 'all 0.4s ease';
      arms.push(arm); g.appendChild(arm);
    }
    var dots = [];
    for (var d = 0; d < N; d++) {
      var ang = (d * step360) * Math.PI / 180;
      var dx = cx + Math.cos(ang) * 250, dy = cy + Math.sin(ang) * 250;
      var dot = svgEl('circle', { cx: dx, cy: dy, r: 5 });
      dot.style.transition = 'all 0.4s ease';
      dot.style.pointerEvents = 'none';
      dots.push(dot); g.appendChild(dot);
      // generous invisible hit-target — the visible dot is tiny and the parallax
      // shifts the wheel under the cursor, so real clicks need room to land
      var hit = svgEl('circle', { cx: dx, cy: dy, r: 20, fill: 'transparent', 'class': 'dial-dot' });
      hit.setAttribute('pointer-events', 'all');
      (function (idx, dotEl) {
        var tt = svgEl('title');
        tt.textContent = currentWorks()[idx].title;   // native tooltip on hover
        hit.appendChild(tt);
        hit.addEventListener('click', function () {
          if (idx === active()) openProject(currentWorks()[active()]);   // active dot = open it
          else select(idx);
        });
        hit.addEventListener('pointerenter', function () { if (idx !== active()) dotEl.setAttribute('r', 7); });
        hit.addEventListener('pointerleave', function () { if (idx !== active()) dotEl.setAttribute('r', 5); });
      })(d, dot);
      g.appendChild(hit);
    }
    svg.appendChild(g);

    // the sigil in the middle (static — the wheel spins around it; glyph set per project)
    var core = svgEl('g', { 'class': 'dial-core' });
    var starRing = svgEl('circle', { cx: cx, cy: cy, r: 34, fill: 'none', 'stroke-width': 1.2, 'stroke-opacity': 0.5 });
    var spark = svgEl('text', { x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 40, 'font-family': "'Noto Sans Symbols 2','Noto Sans Runic',serif" });
    spark.style.userSelect = 'none';
    core.appendChild(starRing); core.appendChild(spark);
    core.addEventListener('click', function () { openProject(currentWorks()[active()]); });   // sigil opens project
    svg.appendChild(core);

    // static gold arm — always points straight down to the pointer (does not rotate with the wheel)
    var staticArm = svgEl('line', { x1: cx, y1: cy + 64, x2: cx, y2: cy + 244, 'stroke-linecap': 'round', 'stroke-width': 2.2 });
    svg.appendChild(staticArm);

    var py = cy + 250;
    var ring = svgEl('circle', { cx: cx, cy: py, r: 17, fill: 'none', 'stroke-width': 1.5 });
    var pdot = svgEl('circle', { cx: cx, cy: py, r: 4.5 });
    svg.appendChild(ring); svg.appendChild(pdot);

    desktop = { svg: svg, group: g, spokes: spokes, arms: arms, dots: dots, ring: ring, pdot: pdot, starRing: starRing, spark: spark, staticArm: staticArm };
    bind(svg);
    return svg;
  }

  /* ============================================================
     Mobile mark  (port of markSvgMobile, size 300)
     No rotating group — each node's angle carries the rotation;
     active node lands at 3 o'clock. Outer + inner rings.
     ============================================================ */
  var mobile = null;
  function buildMobileMark() {
    var size = 300, cx = 150, cy = 150, N = count();
    var svg = svgEl('svg', { width: size, height: size, viewBox: '0 0 ' + size + ' ' + size });
    svg.style.touchAction = 'none';

    // spokes live in a rotating group so they stay aligned with the (rotating) dots
    var spokes = [];
    var spokesG = svgEl('g', {});
    spokesG.style.transformOrigin = cx + 'px ' + cy + 'px';
    spokesG.style.transition = 'transform 0.4s ease';
    var SP = N * 6;   // multiple of N so every 6th spoke lands exactly on a dot
    for (var i = 0; i < SP; i++) {
      var a = (i / SP) * Math.PI * 2;
      var ln = svgEl('line', {
        x1: cx + Math.cos(a) * 40,  y1: cy + Math.sin(a) * 40,
        x2: cx + Math.cos(a) * 128, y2: cy + Math.sin(a) * 128,
        'stroke-width': 0.6, opacity: 0.4
      });
      spokes.push(ln); spokesG.appendChild(ln);
    }
    svg.appendChild(spokesG);
    var outer = svgEl('circle', { cx: cx, cy: cy, r: 110, fill: 'none', 'stroke-width': 0.8, opacity: 0.5 });
    var inner = svgEl('circle', { cx: cx, cy: cy, r: 34, fill: 'none', 'stroke-width': 1.2 });
    svg.appendChild(outer); svg.appendChild(inner);

    // radial arm per work (positioned each render), then nodes, then the centre star
    var arms = [];
    for (var m = 0; m < N; m++) {
      var arm = svgEl('line', { 'stroke-linecap': 'round' });
      arm.style.transition = 'all 0.4s ease';
      arms.push(arm); svg.appendChild(arm);
    }
    var dots = [], hits = [];
    for (var d = 0; d < N; d++) {
      var dot = svgEl('circle', { r: 4 });
      dot.style.transition = 'all 0.4s ease';
      dot.style.pointerEvents = 'none';
      dots.push(dot); svg.appendChild(dot);
      var hit = svgEl('circle', { r: 16, fill: 'transparent', 'class': 'dial-dot' });
      hit.setAttribute('pointer-events', 'all');
      (function (idx) {
        var tt = svgEl('title');
        tt.textContent = currentWorks()[idx].title;
        hit.appendChild(tt);
        hit.addEventListener('click', function () {
          if (idx === active()) openProject(currentWorks()[active()]);
          else select(idx);
        });
      })(d);
      hits.push(hit); svg.appendChild(hit);
    }
    // static gold arm — always points straight down to the pointer (does not rotate)
    var staticArm = svgEl('line', { x1: cx, y1: cy + 36, x2: cx, y2: cy + 104, 'stroke-linecap': 'round', 'stroke-width': 2 });
    svg.appendChild(staticArm);
    // bottom pointer ring (active node rotates here, matching desktop)
    var ring = svgEl('circle', { cx: cx, cy: cy + 110, r: 13, fill: 'none', 'stroke-width': 1.5 });
    svg.appendChild(ring);
    var spark = svgEl('text', { x: cx, y: cy, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 26, 'font-family': "'Noto Sans Symbols 2','Noto Sans Runic',serif", 'class': 'dial-core' });
    spark.style.userSelect = 'none';
    spark.addEventListener('click', function () { openProject(currentWorks()[active()]); });
    svg.appendChild(spark);

    mobile = { svg: svg, spokes: spokes, spokesGroup: spokesG, outer: outer, inner: inner, arms: arms, dots: dots, hits: hits, ring: ring, spark: spark, staticArm: staticArm };
    bind(svg);
    return svg;
  }

  // (re)build both marks for the current mode's node count — call on mode switch
  function rebuildMarks() {
    els.markDesktop.innerHTML = '';
    els.markMobile.innerHTML = '';
    els.markDesktop.appendChild(buildDesktopMark());
    els.markMobile.appendChild(buildMobileMark());
  }

  /* ============================================================
     Render — update colours, rotation, active node, and text
     ============================================================ */
  // randomly assign a distinct centre glyph to each project (per mode), once
  function assignGlyphs() {
    ['ad', 'dir'].forEach(function (mode) {
      var pool = GLYPHS.slice();
      for (var i = pool.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
      }
      var k = 0;
      WORKS.forEach(function (w) { if (w.mode === mode) { w.glyph = pool[k % pool.length]; k++; } });
    });
  }

  // centre a glyph inside its ring on both axes using its measured ink box,
  // plus a small optical nudge down (symbol boxes carry descender space, so the
  // visible ink reads high when the box is centred).
  function centerGlyph(el, cx, cy, opticalDy) {
    el.setAttribute('text-anchor', 'middle');
    el.setAttribute('dominant-baseline', 'alphabetic');
    el.setAttribute('x', cx);
    el.setAttribute('y', cy);
    var b = null;
    try { b = el.getBBox(); } catch (e) {}
    if (b && b.width && b.height) {
      el.setAttribute('x', cx + (cx - (b.x + b.width / 2)));
      el.setAttribute('y', cy + (cy - (b.y + b.height / 2)) + (opticalDy || 0));
    } else {
      el.setAttribute('dominant-baseline', 'central');
    }
  }

  function render() {
    var mode = state.mode, t = THEME[mode], N = count(), stepDeg = 360 / N;
    var a = active(), rot = 90 - state.idx * stepDeg, w = currentWorks()[a];
    var glyph = w.glyph || GLYPHS[a % GLYPHS.length];

    document.body.setAttribute('data-mode', mode);

    // toggle buttons
    var adOn = mode === 'ad';
    els.toggleAd.classList.toggle('is-active', adOn);
    els.toggleDir.classList.toggle('is-active', !adOn);
    els.toggleAd.setAttribute('aria-selected', adOn ? 'true' : 'false');
    els.toggleDir.setAttribute('aria-selected', adOn ? 'false' : 'true');

    // ---- desktop mark ----
    if (desktop) {
      desktop.group.style.transform = 'rotate(' + rot + 'deg)';
      desktop.spokes.forEach(function (s) { s.setAttribute('stroke', t.line); });
      desktop.arms.forEach(function (arm) {   // rotating arms stay faint; the gold arm is static
        arm.setAttribute('stroke', t.line);
        arm.setAttribute('stroke-opacity', 0.22);
        arm.setAttribute('stroke-width', 1);
      });
      desktop.staticArm.setAttribute('stroke', t.acc);
      desktop.staticArm.setAttribute('stroke-opacity', 0.95);
      desktop.dots.forEach(function (dot, i) {
        var on = i === a;
        dot.setAttribute('r', on ? 9 : 5);
        dot.setAttribute('fill', on ? t.acc : t.dotFill);
        dot.setAttribute('stroke', t.dotStroke);
        dot.setAttribute('stroke-width', on ? 3 : 2);
      });
      desktop.ring.setAttribute('stroke', t.acc);
      desktop.pdot.setAttribute('fill', t.acc);
      desktop.starRing.setAttribute('stroke', t.acc);
      desktop.spark.setAttribute('fill', t.acc);
      desktop.spark.textContent = glyph;
      centerGlyph(desktop.spark, 280, 280, 4);
    }

    // ---- mobile mark ----
    if (mobile) {
      var cx = 150, cy = 150, r = 110;
      mobile.spokesGroup.style.transform = 'rotate(' + rot + 'deg)';   // rotate spokes with the dots
      mobile.spokes.forEach(function (s) { s.setAttribute('stroke', t.line); });
      mobile.outer.setAttribute('stroke', t.line);
      mobile.inner.setAttribute('stroke', t.acc);
      mobile.arms.forEach(function (arm, i) {   // rotating arms stay faint; the gold arm is static
        var ang = ((i * stepDeg + rot) * Math.PI) / 180;
        arm.setAttribute('x1', cx + Math.cos(ang) * 36);
        arm.setAttribute('y1', cy + Math.sin(ang) * 36);
        arm.setAttribute('x2', cx + Math.cos(ang) * 104);
        arm.setAttribute('y2', cy + Math.sin(ang) * 104);
        arm.setAttribute('stroke', t.line);
        arm.setAttribute('stroke-opacity', 0.22);
        arm.setAttribute('stroke-width', 0.9);
      });
      mobile.staticArm.setAttribute('stroke', t.acc);
      mobile.staticArm.setAttribute('stroke-opacity', 0.95);
      mobile.dots.forEach(function (dot, i) {
        var ang = ((i * stepDeg + rot) * Math.PI) / 180;
        var on = i === a;
        var px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
        dot.setAttribute('cx', px);
        dot.setAttribute('cy', py);
        dot.setAttribute('r', on ? 8 : 4);
        dot.setAttribute('fill', on ? t.acc : t.dotFill);
        dot.setAttribute('stroke', t.dotStroke);
        dot.setAttribute('stroke-width', on ? 2 : 1);
        mobile.hits[i].setAttribute('cx', px);   // hit-target follows its dot
        mobile.hits[i].setAttribute('cy', py);
      });
      mobile.ring.setAttribute('stroke', t.acc);
      mobile.spark.setAttribute('fill', t.acc);
      mobile.spark.textContent = glyph;
      centerGlyph(mobile.spark, 150, 150, 2.5);
    }

    // ---- text ----  (brand sits where the film count used to)
    var changed = els.title.textContent !== w.title;
    els.title.textContent = w.title;
    els.meta.textContent = w.brand || (w.kind ? w.kind + '  ·  ' + w.year + '  ·  ' + w.role : '');
    els.index.textContent = pad(a + 1) + ' / ' + pad(N);
    els.viewProject.href = pathFor(w);
    if (changed && els.activeWrap) {   // re-run the slide-up on every project change
      els.activeWrap.classList.remove('swap-in');
      void els.activeWrap.offsetWidth;
      els.activeWrap.classList.add('swap-in');
    }

    // keep the mobile browser chrome in step with the palette
    var tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute('content', mode === 'dir' ? '#1A1A1A' : '#E7E7E7');

    // deep link — the URL always names the active project (shareable)
    if (entered) {
      var p = pathFor(w);
      if (location.pathname !== p || location.hash) {
        try { history.replaceState(null, '', p); } catch (e) {}
      }
      document.title = titleFor(w);
    }

    scheduleThumbs();
  }

  function pad(n) { return String(n).length < 2 ? '0' + n : String(n); }


  /* ============================================================
     Interaction binding — wheel / drag / keys  (port of bind)
     ============================================================ */
  var keyBound = false;
  function bind(node) {
    if (!node || node.__ccBound) return;
    node.__ccBound = true;

    var acc = 0;
    node.addEventListener('wheel', function (e) {
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) > 110) { step(acc > 0 ? 1 : -1); acc = 0; }
    }, { passive: false });

    var dragging = false, lastA = 0, dacc = 0, vel = 0, lastT = 0;
    var downX = 0, downY = 0, captured = false, pid = null;
    function ang(e) {
      var r = node.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
    }
    node.addEventListener('pointerdown', function (e) {
      dragging = true; lastA = ang(e); vel = 0; lastT = performance.now();
      downX = e.clientX; downY = e.clientY; captured = false; pid = e.pointerId;
      // NOTE: do NOT capture the pointer here — capturing retargets the eventual
      // click to the svg, which silently swallows clicks on the dots.
    });
    node.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      if (!captured) {
        var mx = e.clientX - downX, my = e.clientY - downY;
        if (mx * mx + my * my < 36) return;         // <6px — still a click, leave it alone
        captured = true;                             // it's a drag: claim the pointer now
        try { node.setPointerCapture(pid); } catch (err) {}
        lastA = ang(e); lastT = performance.now();
        return;
      }
      var aa = ang(e), d = aa - lastA;
      if (d > Math.PI) d -= 2 * Math.PI;
      if (d < -Math.PI) d += 2 * Math.PI;
      dacc += d;
      var now = performance.now();
      vel = 0.72 * vel + 0.28 * (d / Math.max(1, now - lastT));   // smoothed rad/ms
      lastT = now;
      var stepR = (2 * Math.PI) / count();
      if (Math.abs(dacc) > stepR * 0.6) { step(dacc > 0 ? 1 : -1); dacc = 0; }
      lastA = aa;
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false; dacc = 0;
      // flick inertia — a fast release carries the wheel a few extra steps
      if (captured && performance.now() - lastT < 90 && Math.abs(vel) > 0.0016) {
        var extra = Math.round(vel * 520);
        if (extra > 4) extra = 4;
        if (extra < -4) extra = -4;
        if (extra) step(extra);
      }
      captured = false; vel = 0;
    }
    node.addEventListener('pointerup', endDrag);
    node.addEventListener('pointercancel', endDrag);

    if (!keyBound) {
      keyBound = true;
      window.addEventListener('keydown', function (e) {
        if (els.lightbox && !els.lightbox.hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
          e.preventDefault(); lightboxStep(e.key === 'ArrowRight' ? 1 : -1); return;
        }
        if (overlayBusy()) return;   // don't spin the wheel behind splash/lightbox/contact
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
        else if (e.key === 'Enter' && document.activeElement === document.body) {
          openProject(currentWorks()[active()]);
        }
      });
    }
  }

  /* ============================================================
     The Galaxy — every project of the current mode in orbit at
     once around a gold sun. Click a body = same lightbox.
     ============================================================ */
  var RINGS = [
    { cls: 'orbit-1', dur: 210, cap: 3, rev: false },
    { cls: 'orbit-2', dur: 300, cap: 3, rev: true  },
    { cls: 'orbit-3', dur: 390, cap: 6, rev: false }
  ];
  var PSIZES = [0.135, 0.105, 0.12, 0.11, 0.125, 0.1, 0.115, 0.108, 0.122, 0.112];

  function isEmmy(w) { return /emmy/i.test(w.brand || ''); }

  // brand line with the Emmy gilded gold
  function fillBrand(el, b) {
    el.innerHTML = '';
    if (/emmy/i.test(b)) {
      var parts = b.split('·');
      el.appendChild(document.createTextNode(parts[0].trim() + ' '));
      var em = document.createElement('span');
      em.className = 'emmy';
      em.textContent = '✦ ' + (parts[1] || '').trim();
      el.appendChild(em);
    } else {
      el.textContent = b;
    }
  }

  function buildPlanet(w, i, dur) {
    var p = document.createElement('button');
    p.type = 'button';
    p.className = 'planet' + (isEmmy(w) ? ' emmy' : '');
    p.style.setProperty('--dur', dur + 's');
    p.style.setProperty('--ps', (PSIZES[i % PSIZES.length] * (isEmmy(w) ? 1.2 : 1)).toFixed(3));
    p.style.setProperty('--i', i);
    p.setAttribute('aria-label', w.title + (w.brand ? ' — ' + w.brand : ''));

    var body = document.createElement('span');
    body.className = 'planet-body';
    if (w.thumb) {
      var img = document.createElement('img');
      img.src = w.thumb.replace('/thumbs/', '/thumbs/sm/');
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
      img.width = 200; img.height = 200;
      body.appendChild(img);
    }
    p.appendChild(body);

    var label = document.createElement('span');
    label.className = 'planet-label';
    var lg = document.createElement('span');
    lg.className = 'lglyph';
    lg.textContent = w.glyph || GLYPHS[i % GLYPHS.length];
    label.appendChild(lg);
    label.appendChild(document.createTextNode(w.title));
    if (isEmmy(w)) {
      var st = document.createElement('span');
      st.className = 'lstar';
      st.textContent = '✦';
      label.appendChild(st);
    }
    p.appendChild(label);

    function focusCore() {
      if (!els.galaxyCore) return;
      els.coreTitle.textContent = w.title;
      fillBrand(els.coreBrand, w.brand || '');
      els.galaxyCore.classList.add('focus');
    }
    function blurCore() { if (els.galaxyCore) els.galaxyCore.classList.remove('focus'); }
    p.addEventListener('mouseenter', focusCore);
    p.addEventListener('mouseleave', blurCore);
    p.addEventListener('focus', focusCore);
    p.addEventListener('blur', blurCore);
    p.addEventListener('click', function () {
      select(i);                                  // keep the wheel + deep link in step
      openProject(currentWorks()[active()]);
    });
    return p;
  }

  function buildGalaxy() {
    var box = els.galaxy;
    if (!box) return;
    box.innerHTML = '';
    box.classList.remove('dealt');
    var works = currentWorks();

    // the sky goes in first so the machine is drawn on top of it
    var fxCanvas = document.createElement('canvas');
    fxCanvas.className = 'cosmos-fx';
    fxCanvas.setAttribute('aria-hidden', 'true');
    box.appendChild(fxCanvas);

    var orrery = document.createElement('div');
    orrery.className = 'orrery';

    // distribute the bodies across the rings, inner → outer
    var placed = 0;
    RINGS.forEach(function (ring, ri) {
      if (placed >= works.length) return;
      var take = Math.min(ring.cap, works.length - placed);
      if (ri === RINGS.length - 1) take = works.length - placed;   // outer ring absorbs overflow
      var orbit = document.createElement('div');
      orbit.className = 'orbit ' + ring.cls + (ring.rev ? ' rev' : '');
      orbit.style.setProperty('--dur', ring.dur + 's');
      var startA = 15 + ri * 47;                                   // stagger each ring's first body
      for (var k = 0; k < take; k++) {
        var i = placed + k;
        var a = ((startA + (k / take) * 360) * Math.PI) / 180;
        var anchor = document.createElement('div');
        anchor.className = 'planet-anchor';
        anchor.style.left = (50 + 50 * Math.cos(a)).toFixed(3) + '%';
        anchor.style.top = (50 + 50 * Math.sin(a)).toFixed(3) + '%';
        anchor.appendChild(buildPlanet(works[i], i, ring.dur));
        orbit.appendChild(anchor);
      }
      orrery.appendChild(orbit);
      placed += take;
    });

    // the sun at the centre — swaps to the hovered project's title
    var core = document.createElement('div');
    core.className = 'galaxy-core';
    var idle = document.createElement('div');
    idle.className = 'core-idle';
    var sun = document.createElement('div');
    sun.className = 'core-sun';
    sun.appendChild(buildCornerMark());
    var word = document.createElement('div');
    word.className = 'core-word';
    word.textContent = 'ASTRARIVM';
    idle.appendChild(sun); idle.appendChild(word);
    var focus = document.createElement('div');
    focus.className = 'core-focus';
    var ct = document.createElement('div'); ct.className = 'core-title';
    var cb = document.createElement('div'); cb.className = 'core-brand';
    focus.appendChild(ct); focus.appendChild(cb);
    core.appendChild(idle); core.appendChild(focus);
    orrery.appendChild(core);
    els.galaxyCore = core; els.coreTitle = ct; els.coreBrand = cb;

    box.appendChild(orrery);
    // restart the bloom-in stagger
    void box.offsetWidth;
    box.classList.add('dealt');

    startCosmosFx(fxCanvas, orrery);
  }

  /* ============================================================
     COSMOS FX — the cosmographia has weather. Comets streak
     through every so often; black holes tear open at random,
     drink the grain, drag the nearby bodies off their orbits,
     and evaporate. Desktop only; still under reduced motion.
     ============================================================ */
  var cosmosRAF = null;

  function startCosmosFx(canvas, orrery) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(max-width: 760px)').matches) return;
    if (cosmosRAF) { cancelAnimationFrame(cosmosRAF); cosmosRAF = null; }

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var GOLD = '181,137,46';
    var W = 0, H = 0;
    var parts = [];                     // shared grain: comet tails + infall
    var comet = null, hole = null;
    var t0 = performance.now();
    var nextComet = t0 + 2500 + Math.random() * 4000;   // first comet arrives early
    var nextHole = t0 + 8000 + Math.random() * 8000;
    var last = t0;

    function measure() {
      if (!canvas.parentNode) return;
      var r = canvas.parentNode.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function onResize() { if (canvas.isConnected) measure(); }
    measure();
    window.addEventListener('resize', onResize);

    function grainCol() { return document.body.getAttribute('data-mode') === 'dir' ? '231,231,231' : '26,26,26'; }

    function spawnComet() {
      var side = Math.floor(Math.random() * 4), x, y;
      if (side === 0) { x = -40; y = Math.random() * H; }
      else if (side === 1) { x = W + 40; y = Math.random() * H; }
      else if (side === 2) { x = Math.random() * W; y = -40; }
      else { x = Math.random() * W; y = H + 40; }
      var tx = W * (0.25 + Math.random() * 0.5), ty = H * (0.25 + Math.random() * 0.5);
      var a = Math.atan2(ty - y, tx - x) + (Math.random() - 0.5) * 0.5;
      var sp = 0.45 + Math.random() * 0.35;                       // px per ms
      comet = { x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                curve: (Math.random() - 0.5) * 0.0011 };
    }

    function spawnHole() {
      var or = orrery.getBoundingClientRect(), gr = canvas.parentNode.getBoundingClientRect();
      var cx = or.left - gr.left + or.width / 2, cy = or.top - gr.top + or.height / 2;
      var ang = Math.random() * Math.PI * 2;
      var rad = or.width * (0.14 + Math.random() * 0.3);
      hole = { x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad,
               r: 20 + Math.random() * 16, born: performance.now(),
               life: 5200 + Math.random() * 2600,
               spin: Math.random() < 0.5 ? 1 : -1 };
    }

    function holeEnv(t) {   // swells in over .8s, evaporates over the last second
      return Math.max(0, Math.min(t / 800, 1, (hole.life - t) / 1000));
    }

    // the hole's gravity, applied to the anchors in their rotating frames
    var pulling = false;
    function pullPlanets(now) {
      if (!hole && !pulling) return;                 // calm sky — nothing to measure
      pulling = false;
      var anchors = orrery.querySelectorAll('.planet-anchor');
      var gr = canvas.parentNode.getBoundingClientRect();
      var e = hole ? holeEnv(now - hole.born) : 0;
      for (var i = 0; i < anchors.length; i++) {
        var an = anchors[i];
        if (!an.__pull) an.__pull = { x: 0, y: 0 };
        var tx = 0, ty = 0;
        if (hole && e > 0) {
          var body = an.firstChild && an.firstChild.querySelector('.planet-body');
          if (body) {
            var br = body.getBoundingClientRect();
            var px = br.left - gr.left + br.width / 2, py = br.top - gr.top + br.height / 2;
            var dx = hole.x - px, dy = hole.y - py;
            var d = Math.max(50, Math.sqrt(dx * dx + dy * dy));
            var f = Math.min(30, 140000 * e / (d * d));
            // screen-space pull rotated into the orbit's turning frame
            var th = 0, mv = getComputedStyle(an.parentNode).transform.match(/matrix\(([^)]+)\)/);
            if (mv) { var v = mv[1].split(','); th = Math.atan2(+v[1], +v[0]); }
            var ux = dx / d, uy = dy / d;
            tx = (ux * Math.cos(th) + uy * Math.sin(th)) * f;
            ty = (-ux * Math.sin(th) + uy * Math.cos(th)) * f;
          }
        }
        var pl = an.__pull;
        pl.x += (tx - pl.x) * 0.12;
        pl.y += (ty - pl.y) * 0.12;
        if (Math.abs(pl.x) < 0.05 && Math.abs(pl.y) < 0.05 && !hole) {
          if (an.style.transform) an.style.transform = '';
        } else {
          pulling = true;
          an.style.transform = 'translate(' + pl.x.toFixed(2) + 'px,' + pl.y.toFixed(2) + 'px)';
        }
      }
    }

    function frame(now) {
      if (!canvas.isConnected) {                                // rebuilt — this sky is done
        window.removeEventListener('resize', onResize);
        cosmosRAF = null;
        return;
      }
      cosmosRAF = requestAnimationFrame(frame);
      var dt = Math.min(50, now - last);
      last = now;
      if (document.hidden || els.galaxy.hidden || overlayBusy()) {
        nextComet += dt; nextHole += dt;                        // the sky waits for its audience
        if (hole) hole.born += dt;
        return;
      }
      if (Math.abs(canvas.parentNode.getBoundingClientRect().width - W) > 2) measure();
      ctx.clearRect(0, 0, W, H);
      var col = grainCol();

      /* ---- comet ---- */
      if (!comet && now > nextComet) spawnComet();
      if (comet) {
        var cs = Math.cos(comet.curve * dt), sn = Math.sin(comet.curve * dt);
        var nvx = comet.vx * cs - comet.vy * sn, nvy = comet.vx * sn + comet.vy * cs;
        comet.vx = nvx; comet.vy = nvy;
        comet.x += comet.vx * dt; comet.y += comet.vy * dt;
        for (var s = 0; s < 4; s++) {                           // shed a grain tail
          parts.push({ x: comet.x + gaussian() * 2.2, y: comet.y + gaussian() * 2.2,
                       vx: -comet.vx * 0.05 + gaussian() * 0.02, vy: -comet.vy * 0.05 + gaussian() * 0.02,
                       r: 0.4 + Math.random() * 1.1, a: 0.5 + Math.random() * 0.35,
                       decay: 0.955 + Math.random() * 0.03, gold: Math.random() < 0.22 });
        }
        ctx.fillStyle = 'rgba(' + GOLD + ',0.95)';              // hot gold head with a cross flare
        ctx.beginPath(); ctx.arc(comet.x, comet.y, 1.9, 0, 6.2832); ctx.fill();
        ctx.fillRect(comet.x - 6, comet.y - 0.4, 12, 0.8);
        ctx.fillRect(comet.x - 0.4, comet.y - 6, 0.8, 12);
        if (comet.x < -70 || comet.x > W + 70 || comet.y < -70 || comet.y > H + 70) {
          comet = null;
          nextComet = now + 6000 + Math.random() * 12000;
        }
      }

      /* ---- black hole ---- */
      if (!hole && now > nextHole) spawnHole();
      if (hole) {
        var t = now - hole.born;
        if (t > hole.life) {
          hole = null;
          nextHole = now + 12000 + Math.random() * 16000;
        } else {
          var e = holeEnv(t);
          ctx.strokeStyle = 'rgba(' + GOLD + ',' + (0.55 * e).toFixed(3) + ')';   // accretion ring
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(hole.x, hole.y, hole.r * (1 + 0.06 * Math.sin(now / 130)), 0, 6.2832); ctx.stroke();
          ctx.strokeStyle = 'rgba(' + col + ',' + (0.2 * e).toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(hole.x, hole.y, hole.r * 1.75, 0, 6.2832); ctx.stroke();
          var g = ctx.createRadialGradient(hole.x, hole.y, 0, hole.x, hole.y, hole.r * 0.92);
          g.addColorStop(0, 'rgba(4,3,2,' + (0.9 * e).toFixed(3) + ')');          // the void
          g.addColorStop(1, 'rgba(4,3,2,0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(hole.x, hole.y, hole.r * 0.92, 0, 6.2832); ctx.fill();
          for (var q = Math.round(e * 7); q > 0; q--) {                           // grain falls in
            parts.push({ hole: true, ang: Math.random() * Math.PI * 2,
                         rad: hole.r * (1.6 + Math.random() * 1.4),
                         angV: hole.spin * (0.003 + Math.random() * 0.004),
                         radV: 0.02 + Math.random() * 0.03,
                         r: 0.4 + Math.random(), a: 0.35 + Math.random() * 0.3, gold: Math.random() < 0.3 });
          }
        }
      }

      /* ---- grain field ---- */
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        if (p.hole) {
          if (!hole) { parts.splice(i, 1); continue; }
          p.rad -= p.radV * dt; p.ang += p.angV * dt;
          if (p.rad <= hole.r * 0.2) { parts.splice(i, 1); continue; }
          p.x = hole.x + Math.cos(p.ang) * p.rad;
          p.y = hole.y + Math.sin(p.ang) * p.rad;
        } else {
          p.x += p.vx * dt; p.y += p.vy * dt;
          p.a *= Math.pow(p.decay, dt / 16.7);
          if (p.a < 0.02) { parts.splice(i, 1); continue; }
        }
        ctx.fillStyle = 'rgba(' + (p.gold ? GOLD : col) + ',' + p.a.toFixed(3) + ')';
        ctx.fillRect(p.x, p.y, p.r, p.r);
      }
      if (parts.length > 900) parts.splice(0, parts.length - 900);

      pullPlanets(now);
    }

    // summon the weather on demand (debug / demo)
    window.__comet = spawnComet;
    window.__hole = spawnHole;

    cosmosRAF = requestAnimationFrame(frame);
  }

  function setView(v) {
    if (state.view === v) return;
    state.view = v;
    document.body.setAttribute('data-view', v);
    var on = v === 'galaxy';
    els.galaxy.hidden = !on;
    els.viewWheel.classList.toggle('is-active', !on);
    els.viewGalaxy.classList.toggle('is-active', on);
    els.viewWheel.setAttribute('aria-selected', on ? 'false' : 'true');
    els.viewGalaxy.setAttribute('aria-selected', on ? 'true' : 'false');
    if (on) buildGalaxy();
    else if (els.galaxy) els.galaxy.innerHTML = '';   // stop the hidden cosmos (loops + weather)
    scheduleThumbs();
    try { sessionStorage.setItem('dv-view', v); } catch (e) {}
  }

  /* ---- cursor parallax across the hero (desktop). Halo motion is left to the
         CSS gravitational swirl so it isn't overridden here. ---- */
  function bindParallax() {
    var hero = els.hero;
    var markD = els.markDesktop;
    hero.addEventListener('pointermove', function (e) {
      if (window.matchMedia('(max-width: 760px)').matches) return;
      var r = hero.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      markD.style.transform = 'translate(' + (dx * 30) + 'px,' + (dy * 30) + 'px)';
    });
    hero.addEventListener('pointerleave', function () { markD.style.transform = ''; });
  }

  /* ============================================================
     Ghost thumbnails — the active project's footage surfaces as a
     faint apparition behind the starfield, plays through twice,
     then fades away (`thumbMs` = one loop's duration). Spinning to
     another project crossfades; revisiting a project replays it.
     ============================================================ */
  var ghostHideT = null, ghostBust = 0;
  function setGhost(w) {
    var box = els.ghost;
    if (!box) return;
    var src = (w && w.thumb) || null;
    clearTimeout(ghostHideT);
    var imgs = box.querySelectorAll('img');
    if (!src) {
      imgs[0].classList.remove('on'); imgs[1].classList.remove('on');
      box.__src = null;
      return;
    }
    if (box.__src === src && box.__live) return;   // already playing this one
    box.__src = src;
    box.__live = true;
    var cur = box.__cur || 0, nxt = 1 - cur;
    imgs[nxt].src = src + '?r=' + (ghostBust++);   // bust so the two-loop play restarts on revisit
    imgs[nxt].classList.add('on');
    imgs[cur].classList.remove('on');
    box.__cur = nxt;
    if (w.thumbMs) {
      ghostHideT = setTimeout(function () {
        imgs[nxt].classList.remove('on');
        box.__live = false;
      }, w.thumbMs * 2 + 1400);   // two plays, counted past the fade-in
    }
  }

  // debounced so a fast spin doesn't thrash loads — applies once the wheel settles
  var thumbT = null;
  function scheduleThumbs() {
    clearTimeout(thumbT);
    if (!entered) return;                // still on the splash — don't pull footage nobody can see yet
    thumbT = setTimeout(function () {
      setGhost(state.view === 'galaxy' ? null : currentWorks()[active()]);
    }, 160);
  }

  /* ============================================================
     Project lightbox
     ============================================================ */
  function openProject(w) {
    if (!w) return;
    var hasContent = (w.videos && w.videos.length) || (w.photos && w.photos.length) || w.copy;
    if (!hasContent) return;
    els.lbTitle.textContent = w.title;
    els.lbBrand.textContent = w.brand || '';
    els.lbCopy.textContent = w.copy || '';
    els.lbBody.innerHTML = '';

    (w.videos || []).forEach(function (v, i) {
      var stage = document.createElement('div');
      stage.className = 'lb-stage';          // carries the scatter-grain frame
      var canvas = document.createElement('canvas');
      canvas.className = 'lb-grain';
      canvas.setAttribute('aria-hidden', 'true');
      stage.appendChild(canvas);
      var wrap = document.createElement('div');
      wrap.className = 'lb-video';
      var f = document.createElement('iframe');
      f.src = vimeoEmbed(v);
      f.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('loading', 'lazy');
      f.title = w.title + (w.videos.length > 1 ? ' — film ' + (i + 1) : '');
      wrap.appendChild(f);
      stage.appendChild(wrap);
      els.lbBody.appendChild(stage);
    });

    if (w.photos && w.photos.length) {
      var label = document.createElement('div');
      label.className = 'lb-section-label';
      label.textContent = 'Stills';
      els.lbBody.appendChild(label);
      var grid = document.createElement('div');
      grid.className = 'lb-stills';
      w.photos.forEach(function (src, pi) {
        var img = document.createElement('img');
        img.src = src; img.loading = 'lazy'; img.decoding = 'async';
        img.alt = w.title + (w.brand ? ' — ' + w.brand : '') + ', still ' + (pi + 1);
        grid.appendChild(img);
      });
      els.lbBody.appendChild(grid);
    }

    // neighbours — keep watching without going back to the wheel
    var list = currentWorks(), N = list.length, a = active();
    if (els.lbPrevTitle) els.lbPrevTitle.textContent = list[(a - 1 + N) % N].title;
    if (els.lbNextTitle) els.lbNextTitle.textContent = list[(a + 1) % N].title;

    if (els.lightbox.hidden) lastFocus = document.activeElement;
    els.lightbox.hidden = false;
    els.lightbox.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    els.lbClose.focus();
    startGrain();   // waits internally until the players have real dimensions
  }

  // step to the neighbouring project without leaving the lightbox
  function lightboxStep(d) {
    step(d);
    openProject(currentWorks()[active()]);
  }

  var lastFocus = null;
  function restoreFocus() {
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) { try { lastFocus.focus(); } catch (e) {} }
    lastFocus = null;
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    els.lbBody.innerHTML = '';   // stop playback
    document.body.style.overflow = '';
    restoreFocus();
  }

  /* ---- contact overlay ---- */
  function openContact() {
    if (!els.lightbox.hidden) { els.lightbox.hidden = true; els.lbBody.innerHTML = ''; }   // one overlay at a time
    else lastFocus = document.activeElement;
    els.contact.hidden = false;
    document.body.style.overflow = 'hidden';
    els.ccClose.focus();
  }
  function closeContact() {
    els.contact.hidden = true;
    document.body.style.overflow = '';
    restoreFocus();
  }

  // generate persistent clumped-grain particles hugging a player's edge
  function buildGrain(stage) {
    var canvas = stage.querySelector('.lb-grain');
    var video = stage.querySelector('.lb-video');
    if (!canvas || !video) return;
    var sr = stage.getBoundingClientRect(), vr = video.getBoundingClientRect();
    var W = sr.width, H = sr.height;
    if (W < 4 || H < 4) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var vx = vr.left - sr.left, vy = vr.top - sr.top, vw = vr.width, vh = vr.height;
    var perim = 2 * (vw + vh);
    var clumps = Math.max(24, Math.round(perim / 24));
    var pts = [];
    for (var c = 0; c < clumps; c++) {
      var t = Math.random() * perim, px, py, nx, ny;   // walk the border, note outward normal
      if (t < vw)            { px = vx + t;               py = vy;               nx = 0;  ny = -1; }
      else if (t < vw + vh)  { px = vx + vw;              py = vy + (t - vw);    nx = 1;  ny = 0;  }
      else if (t < 2*vw+vh)  { px = vx + vw - (t-vw-vh);  py = vy + vh;          nx = 0;  ny = 1;  }
      else                   { px = vx;                   py = vy + vh - (t-2*vw-vh); nx = -1; ny = 0; }
      var count = 5 + Math.floor(Math.random() * 42);
      var sigma = 2 + Math.random() * 9;
      for (var d = 0; d < count; d++) {
        pts.push({
          x: px + gaussian() * sigma + nx * Math.abs(gaussian()) * sigma * 1.1,
          y: py + gaussian() * sigma + ny * Math.abs(gaussian()) * sigma * 1.1,
          r: 0.28 + Math.random() * 0.85,
          base: 0.08 + Math.random() * 0.42,
          tw: 0.012 + Math.random() * 0.05,   // twinkle speed
          ph: Math.random() * Math.PI * 2
        });
      }
    }
    canvas.__grain = { ctx: ctx, W: W, H: H, pts: pts };
  }

  // one loop twinkles the grain around every player while the lightbox is open
  var grainRAF = null, grainT = 0;
  function drawGrainOnce() {
    grainT++;
    var col = document.body.getAttribute('data-mode') === 'dir' ? '231,231,231' : '26,26,26';
    var stages = els.lbBody.querySelectorAll('.lb-stage');
    for (var s = 0; s < stages.length; s++) {
      var canvas = stages[s].querySelector('.lb-grain');
      var g = canvas && canvas.__grain;
      if (!g) continue;
      g.ctx.clearRect(0, 0, g.W, g.H);
      for (var i = 0; i < g.pts.length; i++) {
        var p = g.pts[i];
        var tw = 0.5 + 0.5 * Math.sin(grainT * p.tw + p.ph);
        var a = p.base * (0.2 + 0.8 * tw);
        g.ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
        g.ctx.beginPath();
        g.ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        g.ctx.fill();
      }
    }
  }
  function grainFrame() {
    if (!els.lightbox || els.lightbox.hidden) { grainRAF = null; return; }
    drawGrainOnce();
    grainRAF = requestAnimationFrame(grainFrame);
  }
  function startGrain(retry) {
    var stages = els.lbBody.querySelectorAll('.lb-stage');
    // wait until the players have real layout dimensions
    if (stages.length && stages[0].getBoundingClientRect().width < 4 && (retry || 0) < 40) {
      requestAnimationFrame(function () { startGrain((retry || 0) + 1); });
      return;
    }
    for (var i = 0; i < stages.length; i++) buildGrain(stages[i]);
    if (grainRAF) { cancelAnimationFrame(grainRAF); grainRAF = null; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { drawGrainOnce(); return; }
    grainRAF = requestAnimationFrame(grainFrame);
  }

  /* ============================================================
     Gravity field — grain streams inward and is absorbed at the
     black-hole core behind the star.
     ============================================================ */
  function initGravity() {
    var canvas = document.getElementById('gravity');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var stage = canvas.parentNode;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, cx = 0, cy = 0, Rout = 0, coreR = 30;
    var parts = [];

    function measure() {
      var r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      if (!W || !H) return;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2;
      Rout = Math.min(W, H) / 2 * 0.98;
      coreR = Math.max(22, Rout * 0.13);
    }
    function spawn(p, initial) {
      p.a = Math.random() * Math.PI * 2;
      p.r = initial ? Rout * (0.1 + Math.random() * 0.9) : Rout * (0.9 + Math.random() * 0.14);
      p.speed = 0.16 + Math.random() * 0.2;    // coherent inward drift, everything falls in
      p.size = 0.5 + Math.random() * 1.1;
      return p;
    }
    measure();
    for (var i = 0; i < 2600; i++) parts.push(spawn({}, true));   // dense grain field
    window.addEventListener('resize', measure);

    function frame() {
      if (!W) { measure(); requestAnimationFrame(frame); return; }
      if (!reduce && (overlayBusy() || state.view === 'galaxy')) { requestAnimationFrame(frame); return; }   // covered / hidden — skip the work
      ctx.clearRect(0, 0, W, H);
      var dark = document.body.getAttribute('data-mode') === 'dir';
      var col = dark ? '231,231,231' : '26,26,26';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.r -= p.speed;        // the whole field drifts inward together
        p.a += 0.001;          // slow, uniform accretion swirl
        if (p.r <= coreR) { spawn(p); continue; }  // absorbed → respawn at the rim
        var x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r;
        var alpha = Math.min(0.5, (p.r - coreR) / 60) * Math.min(1, (Rout - p.r) / 40);
        if (alpha <= 0.02) continue;
        ctx.fillStyle = 'rgba(' + col + ',' + alpha.toFixed(3) + ')';
        ctx.fillRect(x, y, p.size, p.size);
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ============================================================
     Ambient grain — the same fine grain, scattered across the whole
     page and gently twinkling, so the empty space isn't so vacant.
     ============================================================ */
  function initAmbient() {
    var canvas = document.getElementById('ambient');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, t = 0, dots = [];
    function makeDots() {
      dots = [];
      var n = Math.min(2600, Math.floor(W * H / 620));
      for (var i = 0; i < n; i++) {
        var star = Math.random() < 0.17;            // ~1 in 6 is a twinkling sparkle
        dots.push({
          x: Math.random() * W, y: Math.random() * H,
          star: star,
          sz: star ? (1.4 + Math.random() * 1.7) : (0.5 + Math.random() * 1.0),
          base: star ? (0.34 + Math.random() * 0.42) : (0.08 + Math.random() * 0.28),
          tw: (star ? 0.012 : 0.006) + Math.random() * 0.03,   // twinkle speed
          ph: Math.random() * Math.PI * 2
        });
      }
    }
    function measure() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeDots();
    }
    measure();
    window.addEventListener('resize', measure);
    function frame() {
      if (!reduce && overlayBusy()) { requestAnimationFrame(frame); return; }   // covered — skip the work
      ctx.clearRect(0, 0, W, H);
      var dark = document.body.getAttribute('data-mode') === 'dir';
      var col = dark ? '231,231,231' : '26,26,26';
      var mul = dark ? 1 : 1.35;   // dark grain on white needs a little more weight
      t++;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var tw = 0.5 + 0.5 * Math.sin(t * d.tw + d.ph);
        var a = Math.min(0.85, d.base * (0.3 + 0.7 * tw) * mul);
        ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
        if (d.star) {                  // 4-point sparkle — reads as an intentional star
          var c = d.sz;
          ctx.fillRect(d.x - c, d.y - 0.45, c * 2, 0.9);
          ctx.fillRect(d.x - 0.45, d.y - c, 0.9, c * 2);
        } else {
          ctx.fillRect(d.x, d.y, d.sz, d.sz);
        }
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ============================================================
     Grain cursor trail (full-page canvas)
     ============================================================ */
  function initTrail() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = document.getElementById('trail');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    window.addEventListener('resize', size);

    var parts = [], lastX = null, lastY = null;
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var x = e.clientX, y = e.clientY;
      var moved = lastX === null ? 8 : Math.sqrt((x - lastX) * (x - lastX) + (y - lastY) * (y - lastY));
      lastX = x; lastY = y;
      var n = Math.min(7, 1 + Math.floor(moved / 5));
      for (var i = 0; i < n; i++) {
        parts.push({
          x: x + gaussian() * 3.2,
          y: y + gaussian() * 3.2,
          r: 0.35 + Math.random() * 1.15,
          a: 0.30 + Math.random() * 0.45,
          vx: gaussian() * 0.22,
          vy: gaussian() * 0.22 + 0.12,
          decay: 0.89 + Math.random() * 0.07
        });
      }
      if (parts.length > 700) parts.splice(0, parts.length - 700);
      if (!running) { running = true; requestAnimationFrame(frame); }
    }, { passive: true });

    var running = false;
    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      var dark = document.body.getAttribute('data-mode') === 'dir';
      var col = dark ? '231,231,231' : '26,26,26';
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.a *= p.decay;
        if (p.a < 0.02) { parts.splice(i, 1); continue; }
        ctx.fillStyle = 'rgba(' + col + ',' + p.a.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      if (parts.length) requestAnimationFrame(frame);
      else running = false;                          // idle until the cursor moves again
    }
  }

  /* ============================================================
     Entry splash (CREATIVE / DIRECTOR)
     ============================================================ */
  // black-hole field for the splash — grain streams into the centre seam from
  // both halves (dark grain on the light side, light grain on the dark side).
  function initSplashGravity(canvas) {
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, cx = 0, cy = 0, maxR = 0, core = 26, t = 0;
    var parts = [], stars = [];
    function makeStars() {
      stars = [];
      var n = Math.min(180, Math.floor(W * H / 11000));
      for (var i = 0; i < n; i++) {
        stars.push({
          x: Math.random() * W, y: Math.random() * H,
          base: 0.35 + Math.random() * 0.6,
          sz: 0.7 + Math.random() * 1.7,
          tw: 0.015 + Math.random() * 0.05,   // twinkle speed
          ph: Math.random() * Math.PI * 2,
          cross: Math.random() < 0.28          // some render as 4-point sparkles
        });
      }
    }
    function measure() {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = W / 2; cy = H / 2;
      maxR = Math.sqrt(cx * cx + cy * cy);
      makeStars();
    }
    function spawn(p, initial) {
      p.a = Math.random() * Math.PI * 2;
      p.r = (initial ? (0.06 + Math.random() * 0.94) : (0.86 + Math.random() * 0.18)) * maxR;
      p.speed = 0.22 + Math.random() * 0.4;
      p.size = 0.5 + Math.random() * 1.1;
      return p;
    }
    measure();
    var COUNT = Math.min(6000, Math.floor(W * H / 220));
    for (var i = 0; i < COUNT; i++) parts.push(spawn({}, true));
    window.addEventListener('resize', measure);

    function frame() {
      if (!els.splash || els.splash.hidden) return;   // stop once the splash is gone
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.r -= p.speed;          // coherent inward pull
        p.a += 0.0007;           // slow accretion swirl
        if (p.r <= core) { spawn(p); continue; }
        var x = cx + Math.cos(p.a) * p.r, y = cy + Math.sin(p.a) * p.r;
        var alpha = Math.min(0.5, (p.r - core) / 44);
        ctx.fillStyle = (x < cx ? 'rgba(26,26,26,' : 'rgba(231,231,231,') + alpha.toFixed(3) + ')';
        ctx.fillRect(x, y, p.size, p.size);
      }
      // twinkling stars — dark on the light half, light on the dark half
      t++;
      for (var s = 0; s < stars.length; s++) {
        var st = stars[s];
        var tw = 0.5 + 0.5 * Math.sin(t * st.tw + st.ph);
        var a = st.base * (0.12 + 0.88 * tw);
        ctx.fillStyle = (st.x < cx ? 'rgba(26,26,26,' : 'rgba(231,231,231,') + a.toFixed(3) + ')';
        if (st.cross) {
          var c = st.sz * 1.7;
          ctx.fillRect(st.x - c, st.y - 0.4, c * 2, 0.8);
          ctx.fillRect(st.x - 0.4, st.y - c, 0.8, c * 2);
        } else {
          ctx.beginPath(); ctx.arc(st.x, st.y, st.sz, 0, 6.2832); ctx.fill();
        }
      }
      if (!reduce) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function enterSite(mode) {
    state.mode = mode;
    state.idx = Math.floor(Math.random() * count());
    entered = true;
    rebuildMarks();
    render();
    if (els.splash) {
      els.splash.classList.add('dismiss');
      setTimeout(function () { els.splash.hidden = true; }, 700);
    }
  }

  function setupSplash() {
    if (els.splashGrain) initSplashGravity(els.splashGrain);
    var halves = els.splash.querySelectorAll('.splash-half');
    Array.prototype.forEach.call(halves, function (h) {
      var m = h.getAttribute('data-mode');
      var cls = m === 'ad' ? 'hover-ad' : 'hover-dir';
      h.addEventListener('mouseenter', function () { els.splash.classList.add(cls); });
      h.addEventListener('mouseleave', function () { els.splash.classList.remove(cls); });
      h.addEventListener('click', function () { enterSite(m); });
    });
  }

  /* ============================================================
     Init
     ============================================================ */
  var els = {};
  function init() {
    els.hero        = document.getElementById('hero');
    els.cornerMark  = document.getElementById('cornerMark');
    els.markDesktop = document.getElementById('markDesktop');
    els.markMobile  = document.getElementById('markMobile');
    els.toggleAd    = document.getElementById('toggleAd');
    els.toggleDir   = document.getElementById('toggleDir');
    els.title       = document.getElementById('activeTitle');
    els.meta        = document.getElementById('activeMeta');
    els.activeWrap  = document.querySelector('.active');
    els.index       = document.getElementById('indexLabel');
    els.viewProject = document.getElementById('viewProject');
    els.lightbox    = document.getElementById('lightbox');
    els.lbTitle     = document.getElementById('lbTitle');
    els.lbBrand     = document.getElementById('lbBrand');
    els.lbCopy      = document.getElementById('lbCopy');
    els.lbBody      = document.getElementById('lbBody');
    els.lbClose     = document.getElementById('lbClose');
    els.contact     = document.getElementById('contact');
    els.ccClose     = document.getElementById('ccClose');
    els.splash      = document.getElementById('splash');
    els.splashGrain = document.getElementById('splashGrain');
    els.ghost       = document.getElementById('ghost');
    els.galaxy      = document.getElementById('galaxy');
    els.viewWheel   = document.getElementById('viewWheel');
    els.viewGalaxy  = document.getElementById('viewGalaxy');
    els.lbPrevTitle = document.getElementById('lbPrevTitle');
    els.lbNextTitle = document.getElementById('lbNextTitle');

    els.cornerMark.appendChild(buildCornerMark());
    document.getElementById('contactMark').appendChild(buildCornerMark());

    // entry: a shared deep link goes straight to its project; otherwise the splash shows
    var deep = workFromLocation();
    state.mode = deep ? deep.mode : 'ad';
    rebuildMarks();

    els.toggleAd.addEventListener('click', function () { setMode('ad'); });
    els.toggleDir.addEventListener('click', function () { setMode('dir'); });
    els.viewWheel.addEventListener('click', function () { setView('wheel'); });
    els.viewGalaxy.addEventListener('click', function () { setView('galaxy'); });
    document.getElementById('prevWork').addEventListener('click', function () { step(-1); });
    document.getElementById('nextWork').addEventListener('click', function () { step(1); });

    function openActive(e) { if (e) e.preventDefault(); openProject(currentWorks()[active()]); }
    els.viewProject.addEventListener('click', openActive);
    els.title.style.cursor = 'pointer';
    els.title.addEventListener('click', openActive);

    els.lightbox.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-close')) closeLightbox();
    });
    document.getElementById('lbPrev').addEventListener('click', function () { lightboxStep(-1); });
    document.getElementById('lbNext').addEventListener('click', function () { lightboxStep(1); });
    document.getElementById('lbHire').addEventListener('click', function (e) { e.preventDefault(); openContact(); });

    // contact overlay
    document.getElementById('contactLink').addEventListener('click', function (e) { e.preventDefault(); openContact(); });
    els.contact.addEventListener('click', function (e) {
      if (e.target.hasAttribute('data-cclose')) closeContact();
    });
    var cimg = document.getElementById('contactImg');
    function contactImgFailed() {
      cimg.style.display = 'none';
      document.getElementById('contactPhoto').classList.add('noimg');
    }
    cimg.addEventListener('error', contactImgFailed);
    if (cimg.complete && cimg.naturalWidth === 0) contactImgFailed();  // already errored before listener

    window.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!els.lightbox.hidden) closeLightbox();
      else if (!els.contact.hidden) closeContact();
    });

    var resizeT;
    window.addEventListener('resize', function () {
      clearTimeout(resizeT);
      resizeT = setTimeout(function () {
        render();                                   // re-centre glyph for the visible mark
        if (!els.lightbox.hidden) startGrain();     // rebuild grain for the new size
      }, 150);
    });

    assignGlyphs();
    if (deep) { state.idx = deep.idx; entered = true; }               // deep link → exact project
    else state.idx = Math.floor(Math.random() * count());             // otherwise random landing
    initAmbient();
    initGravity();
    initTrail();
    bindParallax();
    render();
    // restore the last-used view (this session; 'spread' is the old name for the all-at-once view)
    try {
      var sv = sessionStorage.getItem('dv-view');
      if (sv === 'galaxy' || sv === 'spread') setView('galaxy');
    } catch (e) {}
    // rune fonts often load after first paint — re-centre glyphs once they're ready
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { render(); });

    // splash shows on every visit — except when arriving via a shared deep link
    if (els.splash) {
      if (deep) els.splash.hidden = true;
      else setupSplash();
    }
    // a project URL (/work/<slug>) is a link to a film — open straight onto it
    if (deep && deep.viaPath) openProject(currentWorks()[active()]);

    // back/forward or hand-edited hashes re-route the wheel
    window.addEventListener('hashchange', function () {
      var d = workFromHash(location.hash);
      if (!d) return;
      if (!els.lightbox.hidden) closeLightbox();
      entered = true;
      if (d.mode !== state.mode) {
        state.mode = d.mode; state.idx = d.idx;
        rebuildMarks(); render();
        if (state.view === 'galaxy') buildGalaxy();   // the cosmos must follow the mode too
      }
      else if (d.idx !== active()) select(d.idx);
      if (els.splash && !els.splash.hidden) els.splash.hidden = true;
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
