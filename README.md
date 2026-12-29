# Drew Vaughan — Portfolio Landing

Interactive personal-brand landing for Drew Vaughan (Creative Director & Filmmaker).
Built from the design handoff (`Drew Vaughan Identity.dc.html`, artboards `#8b` desktop / `#8m` mobile).

A mode toggle — **Advertising** / **Directing** — inverts the entire palette and swaps the body
of work. A radiating "array" mark doubles as a portfolio dial: scroll, drag, click a node, or use
the arrow keys to move through 8 pieces per mode. The active piece's title + metadata update live.

## Stack

Zero-dependency static site — plain HTML/CSS/JS, no build step.

- `index.html` — markup
- `styles.css` — theme tokens (light/dark), responsive layout (desktop + mobile artboards)
- `app.js` — state, the two SVG marks (`markSvgCentered` / `markSvgMobile`), and the
  scroll / drag / click / keyboard interactions (ported 1:1 from the handoff logic block)
- `assets/` — `speck.png`, `speck-light.png` (stipple halos, crossfaded by mode)

## Run

Any static server works, e.g.:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

Or just open `index.html` directly (fonts + assets load fine over `file://`).

## Content

All work lives in the `WORKS` array in `app.js`. Each entry:

```js
{ mode: 'ad', title: 'Afterpay',
  videos: ['https://vimeo.com/795721838?...', ...],  // one or more Vimeo share URLs
  copy: 'Optional italic blurb.',                     // optional
  photos: ['assets/jj/xxx.webp', ...] }               // optional still gallery
```

- **Advertising** = 9 real projects (Vimeo links supplied by Drew). Chateau JJ also carries a
  still gallery (`assets/jj/`); Luma Dream Brief carries copy.
- **Directing** = placeholder entries until real links are supplied — replace the `mode: 'dir'` rows.
- Clicking a node **spins** the dial to that project (nodes show a hover tooltip with the title).
  **View Project**, the title, the centre sigil, the active node, or `Enter` opens a lightbox that
  plays every video for the project, plus copy and stills. `Esc` / click-outside closes.
- The dial supports **scroll, drag (with flick inertia), arrow keys, and click**.
- `vimeoEmbed()` turns a `vimeo.com/ID` or `vimeo.com/ID/HASH` share URL into a player embed.
- Entry splash (CREATIVE / DIRECTOR) shows on every visit; landing project is randomized.

## Notes

- Fonts load from Google Fonts (Manufacturing Consent, Space Mono, Cormorant, Space Grotesk).
- Vimeo players load from `player.vimeo.com` (needs network; unlisted videos embed via their hash).
- The index label counts per-mode (`NN / NN`); the dial re-spaces its arms to any number of works.
- The phone bezel/notch/home-indicator from the reference are preview-only and intentionally omitted.

## After editing the work list

The site has no build step, but the search-facing layer is generated. After changing the
`WORKS` array in `app.js`, run:

```bash
node tools/build.js
```

It regenerates the SEO blocks in `index.html`, the per-project pages in `/work`
(served at `/work/<slug>`), `sitemap.xml` and `llms.txt`. See `HANDOFF.md` for details.
