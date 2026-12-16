# kavica ♡ — Maribor coffee prices, tracked with love

A cute, pink, community-powered coffee price diary for cafés in Maribor, Slovenia.
Compare what a cup costs around town, follow prices through time and add the prices you spot.

![React](https://img.shields.io/badge/React-19-3f2530?style=flat-square) ![Vite](https://img.shields.io/badge/Vite-8-d94f70?style=flat-square)

**Live site:** [damijanaku.github.io/kavica-maribor](https://damijanaku.github.io/kavica-maribor/)

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build     # production build in dist/ (uses the /kavica-maribor/ base path)
npm run preview   # preview the production build at http://localhost:4173/kavica-maribor/
```

Pushing to `main` automatically builds and deploys the site to GitHub Pages via
`.github/workflows/deploy.yml`.

## What you can do

- **The price board** — pick espresso, macchiato, cappuccino, latte, flat white or **matcha latte**.
  The Maribor coffee (or matcha!) index chart shows the 6-month, 1-year or 2-year average across
  all tracked cafés; hover or tap the chart to read any month.
- **Matcha mode** — selecting the matcha latte tab switches the entire interface from rose to a
  soft **light pink + matcha green** palette: green buttons, a green hero stamp and blob, the hero
  photo and captions swap to matcha, the index line turns green and the community banner becomes
  deep matcha green with pink glow. Switching back to any coffee drink restores the rosy theme.
- **Matcha spots** — a dedicated **Matcha** filter chip highlights matcha-friendly cafés, including
  two new built-in matcha spots: **M&K Matcha Kava** (Gosposka ulica 24) and **Teta Frida**
  (Pobreška cesta 18), plus Nana’s pink matcha latte. All cafés now track matcha latte prices too.
- **Ranked cups** — every café ordered from purse-friendly to pretty fancy, with price bars.
  Tap any row to open its full price story.
- **The café edit** — eleven Maribor cafés (including matcha bars) with aesthetic photography,
  ratings, vibes, addresses and the current price for whichever drink is selected. Search, filter
  by vibe (or the green **Matcha** chip), sort, and save favourites (stored in your browser).
- **Café detail** — a per-café chart with 6M / 1Y / 2Y ranges, a menu board with sparklines and a
  little price diary of when prices last moved.
- **Add a price** — choose a café and drink, enter what you actually paid, and the chart, ranking,
  café card, stats and community feed update immediately. Observations replace that month's
  sample value for that café and drink.
- **Add a coffee shop** — missing a spot? Add its name, neighbourhood, vibe, hours, a short note
  and a photo (picked straight from your phone or computer and compressed in the browser). The
  five drink prices are prefilled so it takes seconds. New cafés appear first in the café edit
  with a “New” badge, join the charts, ranking and stats, and can be removed again from their
  detail view. They start with a flat 24-month price line and grow a real history as prices are
  logged.
- **Community feed** — the freshest price reports from coffee lovers, including yours.
- **Phone-friendly by design** — an app-like bottom dock (Board, Cafés, Add price, Add café),
  horizontally scrollable drink tabs and vibe chips, comfy bottom-sheet dialogs, larger tap
  targets, safe-area spacing, and 16px form fields so iOS doesn’t zoom on focus.
- **Persistence** — favourites, added cafés, prices and feed entries live in `localStorage`, so
  they survive a refresh. No account, no backend, no tracking. Added cafés and prices are local
  to each browser — there is no shared server database.

## A note on the data

Café names, streets and neighbourhoods are real Maribor favourites. **All prices, ratings,
histories and community activity are illustrative sample data** generated in `src/data.js` to
demonstrate the tracker — they are not official or verified menu prices. Each base series is
deterministic, gently rising over 24 months and rounded to 5-cent steps like real menus.

Photography is sourced from **Pexels** (free-to-use stock imagery) and saved locally in
`public/photos/`. The photos are chosen for their pink, cosy aesthetic and do not necessarily
depict the actual cafés. To change any image, drop a new JPG into `public/photos/` and update that
café’s `image` (and optional `imagePosition`) in `src/data.js`. The hero photo lives at
`public/photos/hero-cup.jpg` (cappuccino) and `public/photos/matcha-hero.jpg` (matcha mode),
referenced in `src/components/HeroVisual.jsx`.

## Project structure

```
index.html
public/
  photos/                 locally hosted Pexels coffee photography
  robots.txt
src/
  main.jsx                entry + local font imports
  App.jsx                 page sections, state, filtering, localStorage
  data.js                 drinks, cafés (image + crop position), generated 24-month histories
  styles.css              the whole rosy design system + responsive rules
  components/
    HeroVisual.jsx        hero photo card, floating price cards, rotating sticker
    PriceChart.jsx        responsive interactive SVG line chart
    Sparkline.jsx         tiny trend lines
    CafeCard.jsx          café grid card
    CafeModal.jsx         café price history dialog (+ remove custom cafés)
    AddPriceModal.jsx     share-a-price form + validation
    AddCafeModal.jsx      add-a-café form, photo picker/compressor + validation
    Modal.jsx             accessible dialog shell (focus trap, Escape, scroll lock)
```

## Tech notes

- React 19 + Vite, no UI framework or chart library — the charts are hand-built responsive SVG.
- Fonts are bundled locally via `@fontsource` (Fraunces, DM Sans, Caveat), so the site works
  offline.
- Icons from `lucide-react`.
- Accessible dialogs, keyboard-friendly cards, visible focus states, reduced-motion support and
  layouts from 360 px phones up to wide desktops.
