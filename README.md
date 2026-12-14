<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="One Piece Tracker icon: an inked caravel crossing a full moon">
</p>

<h1 align="center">One Piece Tracker</h1>

<p align="center">
  <b>Your voyage through the Grand Line, inked like a manga.</b><br>
  A hand-drawn captain's logbook for all 1,180 episodes and 38 omnibus volumes.
</p>

<p align="center">
  <a href="https://aguin005.github.io/OPTracker/"><b>Open the app</b></a> &nbsp;·&nbsp; Free &nbsp;·&nbsp; No account &nbsp;·&nbsp; Works offline
</p>

<p align="center">
  <img src="docs/screenshots/cover.png" width="160" alt="The cover: the title over an inked sea, with episodes watched, percent of the voyage, omnibus owned and rank">
  <img src="docs/screenshots/voyage.png" width="160" alt="The voyage: a chart of twelve islands from East Blue to Elbaf">
  <img src="docs/screenshots/arcs.png" width="160" alt="The anime log: illustrated manga panels for each arc">
  <img src="docs/screenshots/episodes.png" width="160" alt="An arc's page of episodes, with watched episodes inked in">
  <img src="docs/screenshots/shelf.png" width="160" alt="The manga log: a bookcase of omnibus spines">
</p>

## About this app

One Piece Tracker is a logbook for the whole journey, from the first episode in East Blue to the giants of Elbaf. Mark
the episodes you've watched and the omnibus volumes on your shelf, and the logbook keeps your place, how much of the
voyage you've covered, and your pirate rank.

Every page is drawn like a manga chapter in black ink on paper: slanted panels, pen hatching, kanji placards and sound
effects lettered across the art. Each of the twelve arcs has its own illustrated panel, inked with a tapered G-pen
line. All of it is drawn in code, so it stays sharp on any screen and uses no official artwork.

## Features

- **Twelve arcs, 1,180 episodes.** East Blue through Elbaf, numbered in the order they aired. Elbaf is still airing and
  carries an Airing tag.
- **Quick marking.** Tap an episode to mark it, or hold one and drag across a run. Mark a whole arc with one button.
- **Pick up where you left off.** The Continue button on the cover names your next arc and episode, and that episode is
  marked on its arc's page.
- **Chart of the Grand Line.** A map of the twelve islands. Cleared islands fly a flag, your next stop has a burst, and
  the islands ahead are drawn in dashes.
- **Manga shelf.** Tap a spine to put that omnibus (three volumes each) on your shelf.
- **Pirate ranks.** Start as a Rookie Pirate, then become a Supernova at 10%, a Warlord of the Sea at 30%, an Emperor of
  the Sea at 60%, and King of the Pirates at 100%.
- **Celebrations.** Ink bursts when you mark something, and a full splash page with a 完 stamp when you clear an arc.
- **Backups.** Export your logbook to a file, and import it on another device.
- **Works offline** after your first visit, and opens full screen from your home screen.
- **Reduce Motion support.** With it on, looping animations stop and the ink bursts are skipped.

## Add it to your home screen

The tracker installs like an app: it gets its own icon, opens full screen without the browser bars, and works offline.

### iPhone and iPad

1. Open **https://aguin005.github.io/OPTracker/** in Safari.
2. Tap the **Share** button. If you don't see it, tap **•••** first, then **Share**.
3. Scroll down and tap **Add to Home Screen**.
4. If you see **Open as Web App**, leave it on. Tap **Add**.

### Android

1. Open **https://aguin005.github.io/OPTracker/** in Chrome.
2. Tap the **⋮** menu in the top right.
3. Tap **Add to Home screen**, then **Install**.

### Computer

- **Chrome or Edge:** click the install icon at the right end of the address bar, then **Install**.
- **Safari on a Mac:** choose **File > Add to Dock**.

### Bringing your progress along

On iPhone and iPad, the home screen app keeps its own saved progress, separate from Safari's. If you've already been
tracking in a Safari tab, open the compass menu there and tap **Export backup**, then open the home screen app and tap
**Import backup**. Safari can clear a website's saved data after about a week without a visit, and this doesn't apply
to home screen apps, so the app is the safer home for your logbook.

## Privacy

**Data not collected.** Your watched episodes and shelf are saved in your browser on your device and never leave it.
There is no account, no server and no analytics. The only outside request is for the Google Fonts lettering.

Since your progress lives in one browser, use **Export backup** in the compass menu (top right) to keep a copy or move
it to another device, then **Import backup** in the same menu to load it there.

## What's new

- **Mangaka inking.** Every drawing is redrawn with a tapered G-pen, hatching that follows each shape, solid blacks and
  shaded clouds.
- **New icon.** The caravel crossing a full moon.
- **A caravel on the cover.** The ship now has a sheep figurehead, carved ribs, a crow's nest and a tangerine grove.
- **Hand-drawn manga look.** Slanted panels, kanji placards and sound effects, with nothing to fill in before you start.

## Information

| | |
| --- | --- |
| **Price** | Free |
| **Category** | Entertainment |
| **Works on** | iPhone, iPad, Android, and desktop browsers |
| **Offline** | Yes, after the first visit |
| **Size** | About 110 KB of app code, compressed |
| **Languages** | English, with Japanese arc titles and sound effects |
| **Account** | None needed |

Unofficial fan-made tracker. One Piece is created by Eiichiro Oda and published by Shueisha, and the anime is produced
by Toei Animation. All the artwork in this app is original.

---

## For developers

### Live site

The app deploys to GitHub Pages at **https://aguin005.github.io/OPTracker/** every time `main` changes, using the
workflow in `.github/workflows/deploy-pages.yml`.

One-time setup: in the repository's **Settings > Pages**, under **Build and deployment**, set **Source** to
**GitHub Actions**. You can also redeploy by hand from the **Actions** tab with **Run workflow**.

### Running locally

```bash
cd frontend
npm install
npm run dev
```

`npm run build` outputs a static site to `frontend/dist`. Asset paths are relative, so it works from any folder on
any static host, not only GitHub Pages.

### How it's built

React, Vite and Tailwind, with the code under `frontend/`. Progress is stored in `localStorage` (`src/storage.js`), and a service worker
(`public/sw.js`) keeps the app working offline. All the art is SVG drawn when the page loads: `src/pen.js` is a small
pen library (tapered strokes, hatching, clouds, sea) and `src/artwork.js` draws the cover, the arc panels, the map ship
and the islands with it. Arc data, episode ranges and ranks are in `src/data.js`.
