# Drew Vaughan Portfolio — Project Handoff / Context

Paste this into a new chat to get an agent fully up to speed.

## What this is
An interactive single-page **portfolio site** for Drew Vaughan (NYC-based freelance
creative director & filmmaker). Centerpiece is a spinnable "dial" wheel that doubles as a
project selector, with a CREATIVE / DIRECTOR split-screen entry splash.

## Where everything lives
- **Project folder:** `/Users/drewvaughan/Desktop/newsletter/drew-vaughan-landing/`
- Files: `index.html`, `styles.css`, `app.js`, `README.md`, `HANDOFF.md`, `tools/build.js`,
  `work/` (generated project pages), `sitemap.xml`, `robots.txt`, `llms.txt`, `404.html`,
  `assets/` (`og.png` 1200×630 share poster, `portrait.webp/.jpg`, `speck.webp`,
  `speck-light.webp`, `thumbs/` + `thumbs/sm/`, `posters/`, `jj/` = 14 Chateau JJ photos).
- **Stack:** vanilla HTML/CSS/JS. **No build step, no dependencies.** Fonts from Google Fonts;
  video via Vimeo `<iframe>` embeds.

## Live / deploy status  (IT IS LIVE)
- **Vercel deploys from the PRIVATE repo `drew730/portfolio`** (confirmed Dec 2026: pushing it
  alone updated production). Its local clone lives INSIDE this folder at `./portfolio/`
  (git-ignored here). Every push to its `main` auto-redeploys in ~1 minute.
- **`drew730/hire-drew-site`** (public) is this folder's own `origin` — a mirror. Keep both in
  step: commit here, then mirror into `./portfolio/` with
  `rsync -a --delete --exclude='.git' --exclude='/portfolio' --exclude='/hire drew' --exclude='.claude' --exclude='.DS_Store' ./ portfolio/`
  and commit there with the same message.
- **Pushing**: command-line `git push` has no credentials on this machine. Push with
  **GitHub Desktop** (both repos are in its list; "Push origin"). Drew does not use Terminal.
- **Domain:** hiredrew.com (registered on **GoDaddy**). Canonical + OG point to
  `https://www.hiredrew.com/` (www is primary; apex and http redirect to it).
- Repo root has `index.html` at top level (do NOT nest it in a subfolder — that caused a 404 earlier).
- `./hire drew/` is an unrelated empty clone (`drew730/hire-drew`), also git-ignored.
- **Vercel project:** the live one is `portfolio-bcrw` (team `drew15`) — it owns hiredrew.com and
  www.hiredrew.com. Two leftover projects (`portfolio`, `portfolio-rnib`) also build from the same
  repo on every push; they are duplicates and can be deleted in the Vercel dashboard.
- Vercel Web Analytics: switched ON for `portfolio-bcrw` on 2026-12-28 and verified
  (`/_vercel/insights/script.js` serves 200, page views post). Numbers are in the project's
  Analytics tab.

## Local testing
Serve the folder over http (needed for fonts/Vimeo/`fetch`), e.g.
`python3 -m http.server 8731` then open `http://localhost:8731`.
Verify in a real browser; check the console for errors after changes.
NOTE: the site owner does NOT use Terminal — do setup/serving for them.

## Design tokens
- White: **#E7E7E7**  (rgb 231,231,231)
- Black: **#1A1A1A**  (rgb 26,26,26)
- Gold accent: **#B5892E**
- Advertising = light mode, Directing = dark mode; palette fully inverts via `body[data-mode]`.
- Type: Manufacturing Consent (blackletter display), Space Mono (labels/mono),
  Cormorant italic (copy), Space Grotesk (UI sans), Noto Sans Symbols 2 / Runic (center glyphs).

## The dial (core interaction), in `app.js`
- Desktop mark (`buildDesktopMark`) = rotating group of spokes + faint arms + dots, a **static
  gold arm** pointing to a bottom pointer ring, and a static center sigil.
- Mobile mark (`buildMobileMark`) = same idea, spokes in their own rotating group.
- **Spoke count = N × 6** so every dot lands exactly on a spoke (N = works in current mode).
- Interactions (`bind`): scroll, drag (with **flick inertia**), arrow keys, click.
  Pointer capture only engages after a drag threshold so real clicks reach the dots.
  Each dot has an invisible ~20px hit-target. Clicking a non-active dot rotates it to the
  bottom; clicking the active dot / center sigil / title / View Project / Enter opens the project.
- Center glyph is a random rune per project (`GLYPHS`, assigned once per load).
- Gold arm is intentionally STATIC (does not swing when the wheel rotates).

## Features
- **Entry splash** (`setupSplash`, `initSplashGravity`): CREATIVE (left/light) / DIRECTOR
  (right/dark). Shows on EVERY visit. Grain streams into a center black hole + twinkling stars.
  Click a side → enters that mode on a random project. Does NOT remember choice.
- **Lightbox** (`openProject`): plays ALL of a project's Vimeo videos, plus copy and a photo
  gallery (Chateau JJ). Twinkling grain frames each player (`buildGrain`/`grainFrame`).
- **Contact overlay** (`openContact`): grayscale portrait (top-aligned), radiating star mark to
  the right of "DREW VAUGHAN", bio, mailto, Instagram @rattlesnake_bolo.
- **Ambient grain** (`initAmbient`): full-page twinkling starfield (fine grain + ~1/6 sparkles),
  mode-aware, behind content (z-index -1).
- **Center black hole** (`initGravity`): dense grain drifts inward and is absorbed; no dark core.
- **Cursor**: gold ✕, becomes a gold + over clickable elements.
- **Deep links / project pages**: every project has a real URL, `/work/<slug>`, backed by a
  generated static page (`work/<slug>/index.html` — same app, its own title/description/poster/
  VideoObject data). URL + tab title update live as you spin; opening a project URL skips the
  splash and opens straight onto that film's lightbox. Old `#/advertising/<slug>` links still
  resolve and are rewritten to the new path. (`slug`, `pathFor`, `workFromPath`, `workFromHash`.)
- **Lightbox foot**: Previous / Hire Drew / Next — page through projects without closing
  (←/→ keys too). Vimeo players are embedded clean (no title/byline, gold accent, `dnt=1`).
- **Performance**: the ambient + gravity fields pause drawing while an overlay covers the page
  (`overlayBusy`). Vimeo domains are preconnected. All respect `prefers-reduced-motion`.
- **SEO / LLM visibility** — generated by **`node tools/build.js`** (run it after ANY change
  to `WORKS`; it is the only "build" and only touches the search-facing layer):
  - rewrites the `<!-- seo:head -->` / `<!-- seo:body -->` regions of `index.html`
    (title, description, canonical, OG/Twitter, JSON-LD `WebSite` + `ProfilePage`/`Person` +
    `ItemList`; crawler-readable work list with links to every project page)
  - writes the 19 project pages in `/work`, each with `VideoObject` data per film (upload date +
    runtime from `tools/vimeo-meta.json`, public Vimeo oEmbed data keyed by video URL — add an
    entry there when adding a film), breadcrumbs, and its own share poster
    (`assets/posters/<slug>.jpg`, 1200×630 grainy B&W still + gold mark)
  - writes `sitemap.xml` and `llms.txt`
  - static alongside: `robots.txt`, `404.html`, `favicon.ico/.svg`, `apple-touch-icon.png`,
    `site.webmanifest`, `vercel.json` (clean URLs, asset caching), `.vercelignore`.
  Don't hand-edit anything inside the `seo:` markers or in `/work` — edit `tools/build.js`.
- **Layout fits the screen**: vertical spacing + title size are fluid (`--s-*`, `--title-size`
  in `:root`) and the dial takes the remaining height (`--fit` → `--mark`), so the controls row
  is always visible on laptop and phone screens. The galaxy stage is height-aware too.
- **Weight**: galaxy planets use small square loops (`assets/thumbs/sm/<slug>.webp`, 200px,
  ~2MB for all 19 vs ~19MB); no footage loads behind the splash; portrait + halos are webp.

## Data model (`WORKS` array in app.js)
Each project: `{ mode:'ad'|'dir', title:<campaign>, brand:<client/descriptor>,
videos:[<vimeo share urls>], copy?:<string>, photos?:[<paths>] }`.
- Advertising (9): Judgement Day (Luma AI Dream Brief), You Don't Need… (Microsoft Copilot),
  Live Free (Sonic), Spend Your Life Living (Northwestern Mutual), Seize Glory (Call of Duty),
  Chateau JJ (Jimmy John's, has photos), Pay Better (Afterpay), How It's Done (Coors Banquet),
  COD Time (Call of Duty).
- Directing (10, Advice | Woman first by request): Advice | Woman, Proof Of Concept 1 (Nike Running Spec), Advice | Elmo,
  Climb Higher, Fear The Deep (Seattle Kraken, Regional Emmy Winner), From Ground to Glass,
  Cured, Don't Let This Love Go to Waste, Elvis (Beats by Dre Spec), Dawes | Things Happen.
- `vimeoEmbed()` converts `vimeo.com/ID` or `vimeo.com/ID/HASH` share URLs to player embeds.

## Decisions already locked (don't undo without asking)
- Colors #E7E7E7 / #1A1A1A / gold #B5892E.  Splash shows every visit.
- Toggle labels stay ADVERTISING / DIRECTING (splash says CREATIVE / DIRECTOR).
- Gold arm static; dots align to spokes; grain reads as a starfield (not uniform dust);
  black hole has no dark core; landing project randomized each visit.

## Ghost thumbnails (chosen treatment — live in code)
- The active project's footage surfaces as an apparition CENTRED ON THE DIAL, bleeding out
  from the wheel and feathering to nothing (`.ghost` lives inside `.stage`, 210% of the
  stage, circular radial mask; grayscale + contrast; `multiply` on light / `screen` on dark,
  opacity .30/.26 — Drew asked for it anchored to the wheel and punchier on the light side).
  The dial and its gravity grain draw over it.
- Plays through **twice, then fades away** (Drew's call). `setGhost()` in app.js: each work
  carries `thumb` (animated .webp) + `thumbMs` (one loop's duration, measured at conversion);
  a timer removes the layer after `thumbMs * 2 + 1400`. Cache-busting `?r=` restarts the
  play when a project is revisited. Crossfade is double-buffered (two <img>s), debounced
  160ms so fast spins don't thrash loads.
- Assets: `assets/thumbs/<slug>.webp`, 640px wide, ~20fps cap, quality 55, looping
  (19 files, ~19MB total, loaded on demand — never preloaded in bulk).
  Converted from Drew's GIFs with Pillow (917MB → 18MB). Original GIFs moved OUT of the repo
  to `../thumb-gifs-originals/` so they don't hit git.
- Every project (all 19) has a thumb. To add/replace one: convert the GIF to webp
  (Pillow, 640px / ~20fps / q55), then set `thumb` + `thumbMs` (one loop's total
  duration in ms) on the work in WORKS. Also make its small planet loop
  (`assets/thumbs/sm/<slug>.webp`: centre-cropped square, 200px, every other frame, q42) and
  its share poster (`assets/posters/<slug>.jpg`), add its videos to `tools/vimeo-meta.json`,
  then run `node tools/build.js`.
- Portal/hover test variants + the switcher pill were removed after Drew chose ghost.

## Open / possible next steps
- Directing "brand" line uses descriptors (e.g. "Experimental Short") — could be refined.
- Submit `https://www.hiredrew.com/sitemap.xml` in Google Search Console (needs Drew's
  Google account) so the project pages get indexed quickly.
- Optional: hover-preview thumbnails on dial nodes (needs a still per project).
- Optional: sharper share posters from full-res stills (current ones are upscaled from the
  640px loops, treated with grain so they read as intentional).
