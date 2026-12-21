<p align="center">
  <img src="docs/icon.png" width="128" height="128" alt="One Piece Tracker icon: a pirate ship seen head-on, with a ram figurehead and a skull on its sail">
</p>

<h1 align="center">One Piece Tracker</h1>

<p align="center">
  <b>The manga starts in black and white. Your progress colors it in.</b><br>
  Track all 1,180 episodes and 38 omnibus volumes.
</p>

<p align="center">
  <a href="https://aguin005.github.io/OPTracker/"><b>Open the app</b></a><br>
  Free, no account, works offline
</p>

<p align="center">
  <img src="docs/screenshots/desktop.png" width="820" alt="The cover: the title and the next episode beside a pirate ship crashing through waves, in full color">
</p>

<p align="center">
  <img src="docs/screenshots/cover.png" width="160" alt="The cover on a phone, with a button to mark the next episode watched">
  <img src="docs/screenshots/voyage.png" width="160" alt="The voyage: a sea chart of twelve islands, colored in as far as Water 7">
  <img src="docs/screenshots/arcs.png" width="160" alt="The story so far: a manga page of slanted panels, some in color and some in black and white">
  <img src="docs/screenshots/episodes.png" width="160" alt="An arc: its picture on top, partly colored in, and its episodes below">
  <img src="docs/screenshots/shelf.png" width="160" alt="The bookshelf: omnibus spines that line up into one picture of a sea serpent">
</p>

## About this app

Weekly manga opens with a color page, then goes black and white. This tracker works the same way. The cover is a full
color spread, and the twelve arcs behind it are ink drawings waiting for you. Every episode owns one slice of its arc's
picture, and marking it watched fills that slice with color. Finish the arc and the whole panel is yours.

The bookshelf follows the same rule. The spines of all 38 omnibus volumes line up into one long drawing of a sea
serpent, and each volume you own puts its strip in color.

## Features

- **Log an episode with one tap.** The cover always shows your next episode. Tap **Mark watched** and it lands with a
  big ドン!!, with an Undo beside it.
- **Catch up in one go.** Enter the last episode you watched, and everything up to it gets marked.
- **Twelve arcs, 1,180 episodes.** East Blue through Elbaf, numbered in the order they aired. Each arc opens full screen,
  so you can watch its picture color in while you mark episodes.
- **Quick marking.** Tap an episode, or hold one and drag across a run. Mark a whole arc with one button.
- **A chart of the Grand Line.** Twelve islands, the route you've sailed, and your ship on its way to the next stop.
- **A bookshelf** for the omnibus volumes, three manga volumes in each.
- **Pirate ranks.** Start as a Rookie Pirate, then become a Supernova at 10%, a Warlord of the Sea at 30%, an Emperor of
  the Sea at 60%, and King of the Pirates at 100%. Episodes and omnibus volumes each count for half.
- **Color spreads.** Clear an arc, fill the shelf or finish the voyage, and the whole screen floods with color.
- **Links and the back button.** Every arc has its own address, and going back closes it.
- **Backups.** Export your progress to a file, and import it on another device.
- **Reduce Motion support.** With it on, nothing moves.

<p align="center">
  <img src="docs/screenshots/desktop-arc.png" width="820" alt="An arc on a computer: a steam train riding the sea, partly in color, with its episodes beside it">
</p>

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
tracking in a Safari tab, open the menu there and tap **Export backup**, then open the home screen app and tap
**Import backup**. Safari can clear a website's saved data after about a week without a visit, and this doesn't apply
to home screen apps, so the app is the safer home for your logbook.

## Privacy

**Data not collected.** Your watched episodes and bookshelf are saved in your browser on your device and never leave it.
There is no account, no server and no analytics. Everything the app needs, fonts included, comes from its own address.

Since your progress lives in one browser, use **Export backup** in the menu (the red ribbon, top right) to keep a copy
or move it to another device, then **Import backup** in the same menu to load it there.

## What's new

- **Rebuilt from the first page to the last.** New art, new layout and new lettering. Your saved progress and backups
  carry over.
- **The manga colors in as you watch,** slice by slice, on the panels, the chart and the bookshelf.
- **One-tap logging** on the cover, with Undo.
- **Catch up** by entering the last episode you watched.
- **Lighter on its feet.** The fonts are part of the app now, so nothing loads from anywhere else.

## Information

| | |
| --- | --- |
| **Price** | Free |
| **Category** | Entertainment |
| **Works on** | iPhone, iPad, Android, and desktop browsers |
| **Offline** | Yes, after the first visit |
| **Size** | About 4 MB with every picture saved for offline use |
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

React and Vite, with plain CSS, under `frontend/`.

- `src/data.js` has the arcs, episode ranges and ranks. When new Elbaf episodes air, raise its `episodes` count there.
- `src/storage.js` keeps progress in `localStorage` and reads and writes backups.
- `src/panels.js` lays out the two manga pages. `src/art.js` works out which slices of a picture are in color.
- `public/sw.js` is the service worker that keeps the app working offline.

### The art

Every picture is drawn by the scripts in `frontend/art`: `ink.mjs` is the pen (weighted outlines, hatching, clouds,
speed lines), and the other files draw the cover, the arcs, the chart, the bookshelf and the lettering with it. Each
picture is printed twice, in black and white and in color. The finished files are committed, so you only need this after
changing a drawing:

```bash
npm run art
```

Add words to redraw only the files with those words in their names:

```bash
npm run art wano title
```

The fonts are subsets of Holtwood One SC, Shantell Sans, Shippori Antique B1, Reggae One and Dela Gothic One, all under
the SIL Open Font License. See `frontend/art/fonts/LICENSES.txt`.
