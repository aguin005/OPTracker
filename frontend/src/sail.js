import { ARCS } from "./data";
import { between, clamp, lerp, smooth, speedometer, spring } from "./motion";

const LAST = ARCS.length - 1;
const FLICK = 3; // as many arcs as one flick can go
const COLOURS = ["--sky", "--glow", "--deep", "--on-sea", "--sea", "--band"];

// Any colour there is, as red, green and blue. One that the browser can't read
// leaves it at the one before.
let brush = null;
function parse(colour) {
  brush ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  brush.fillStyle = colour;
  brush.fillRect(0, 0, 1, 1);
  return [...brush.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
const blend = (a, b, t) => `rgb(${a.map((part, i) => Math.round(lerp(part, b[i], t))).join(" ")})`;

// Sailing along the twelve seas. The place you're looking at is one number,
// `at`: 8 is Whole Cake, and 8.5 is halfway from there to Wano. The islands, the
// colours, the waves, the numbers, the buttons and what's on the skull all
// follow from it, and are written straight to the page a frame at a time.
//
// The arc you're in, or the one you're pointing at, is the `anchor`. There the
// first screen is as it always is, and nothing of this is left on it. React only
// hears from `onSea` which other arc is in the middle, or null for that one.
export function createSail({ box, onSea }) {
  const $ = (selector) => box().querySelector(selector);
  const $$ = (selector) => box().querySelectorAll(selector);
  let [at, anchor, sea, flight, drag, palette] = [0, 0, null, null, null, null];

  const moving = () => Boolean(flight && !flight.done);
  const width = () => $(".scenery").clientWidth || 1;

  // The colours as the stylesheet has them, each read once.
  function mix() {
    palette ??= [...$$(".island")].map((island) => {
      const style = getComputedStyle(island);
      const colours = Object.fromEntries(COLOURS.map((name) => [name, style.getPropertyValue(name).trim()]));
      colours["--band"] ||= `color-mix(in oklab, ${colours["--sea"]} 80%, #fff)`;
      return Object.fromEntries(COLOURS.map((name) => [name, parse(colours[name])]));
    });
    return palette;
  }

  function draw() {
    // All the measuring comes first, so that the page is laid out once a frame.
    const [wide, logs] = [width(), $(".logs").clientWidth];
    const swaps = [...$$(".swap")].map((swap) => [swap.firstElementChild, swap.lastElementChild, swap.clientWidth]);
    const here = clamp(at, -0.3, LAST + 0.3);
    const away = Math.min(1, Math.abs(here - anchor));
    const [a, b] = [Math.floor(here), Math.ceil(here)].map((i) => clamp(i, 0, LAST));
    const t = a === b ? 0 : here - a;
    box().classList.toggle("hero-sailing", away > 0);
    box().classList.toggle("hero-underway", away > 0 && (Boolean(drag) || moving()));

    // Only where they're seen, so that the drawing on the flag stays out of it.
    const colours = t ? mix() : null;
    for (const { style } of [$(".scenery"), $(".deck")]) {
      for (const name of COLOURS) {
        if (t) style.setProperty(name, blend(colours[a][name], colours[b][name], t));
        else style.removeProperty(name);
      }
    }
    box().style.backgroundColor = t ? blend(colours[a]["--sea"], colours[b]["--sea"], t) : "";

    const middle = clamp(Math.round(here), 0, LAST);
    const other = middle === anchor ? null : middle;
    if (other !== sea) onSea((sea = other));

    const place = (element, i, apart) => {
      const d = i - here;
      element.style.visibility = Math.abs(d) < 1 ? "" : "hidden";
      element.style.translate = d && Math.abs(d) < 1 ? `${(d * apart).toFixed(1)}px 0` : "";
      return Math.abs(d) < 1 ? d : 0;
    };
    $$(".island").forEach((island, i) => {
      const d = place(island, i, wide);
      // What's far away moves less.
      if (d) island.style.setProperty("--back", `${(-d * (1 - Math.abs(d)) * wide * 0.42).toFixed(1)}px`);
      else island.style.removeProperty("--back");
    });
    $$(".pages > *").forEach((page) => {
      const d = place(page, Number(page.dataset.page), wide);
      page.lastElementChild.style.translate = d ? `${(Math.abs(d) * wide * 0.12).toFixed(1)}px 0` : "";
    });
    $$(".log").forEach((log) => place(log, Number(log.dataset.page), logs));
    const [back, front] = $$(".scenery .crests path");
    const drift = (here - anchor) * wide;
    back.style.translate = away ? `${((-drift * 0.8) % 40).toFixed(1)}px 0` : "";
    front.style.translate = away ? `${((-drift * 1.35) % 40).toFixed(1)}px 0` : "";

    // One hat goes up and the next one comes down on the skull. Over your own
    // arc that's the straw hat.
    const wear = (hat, i) => {
      const d = i - here;
      const off = between(Math.abs(d), 0.04, 0.52);
      hat.style.visibility = off >= 1 ? "hidden" : i === anchor ? "" : "visible";
      hat.style.opacity = off ? 1 - between(off, 0.4, 0.85) : "";
      hat.style.transform = off && off < 1 ? `translate(${(d * 60 * off).toFixed(1)}px, ${(-210 * off * off).toFixed(1)}px) rotate(${(d * 34 * off).toFixed(2)}deg)` : "";
    };
    wear($(".scene > g .part-hat"), anchor);
    $$(".sea-hat").forEach((hat) => wear(hat, Number(hat.dataset.hat)));

    // The stretch of the ring you're looking at swells.
    $$(".ring-arc").forEach((stretch, i) => {
      const swell = Math.max(0, 1 - Math.abs(i - here)) * away;
      for (const path of stretch.querySelectorAll(".ring-track, .ring-watched")) path.style.strokeWidth = swell ? `${(15 + 12 * swell).toFixed(1)}px` : "";
    });

    // One button turns into the other. Their words sail past along with the
    // seas, so that there's always something to read.
    const gone = smooth(between(away, 0.1, 0.9));
    const way = Math.sign(here - anchor);
    const dress = (button, apart, seen, slide, works) => {
      button.style.opacity = seen < 1 ? seen : "";
      button.style.visibility = seen > 0 ? "" : "hidden";
      button.style.pointerEvents = works ? "" : "none";
      button.firstElementChild.style.translate = slide ? `${(slide * way * apart).toFixed(1)}px 0` : "";
    };
    for (const [mine, other, size] of swaps) {
      // In a small button the words need all of it to get past each other.
      const apart = size * (size < 240 ? 0.96 : 0.74);
      dress(mine, apart, 1 - between(gone, 0.5, 1), -gone, gone <= 0.5);
      dress(other, apart, between(gone, 0, 0.5), 1 - gone, gone > 0.5);
    }
  }

  function fly(to, { speed = 0, soft = false } = {}) {
    flight?.stop();
    const wide = width();
    flight = spring({
      from: at * wide, to: to * wide, speed,
      stiffness: soft ? 60 : 130, damping: soft ? 15 : 21,
      step(x) {
        at = x / wide;
        draw();
      },
      end() {
        at = to;
        draw();
      },
    });
  }

  // Gently, and with whatever speed there is already.
  const drift = (to) => fly(to, { soft: true, speed: moving() ? flight.speed : 0 });

  return {
    get away() {
      return at !== anchor;
    },
    get moving() {
      return moving();
    },
    // Somewhere else is home now. If that's where you were, you still are, and
    // the new sea comes up by itself. If not, it's where you sail to.
    moor(to) {
      const was = anchor;
      anchor = to;
      if (drag) draw();
      else if (at === was && !moving()) this.reset();
      else if (at !== to || moving()) drift(to);
      else draw();
    },
    grab(x) {
      flight?.stop();
      drag = { x, from: at, track: speedometer() };
      draw();
    },
    // Past the first and the last arc it gives way less and less.
    move(x) {
      const next = drag.from - (x - drag.x) / width();
      at = next < 0 ? next / 4 : next > LAST ? LAST + (next - LAST) / 4 : next;
      drag.track.add(-x);
      draw();
    },
    // A cancelled drag goes back to where it was.
    drop(cancelled) {
      const { from, track } = drag;
      drag = null;
      const speed = cancelled ? 0 : track.speed();
      const start = Math.round(from);
      const rest = cancelled ? start : Math.round(clamp(at + (speed * 0.2) / width(), start - FLICK, start + FLICK));
      fly(clamp(rest, 0, LAST), { speed });
    },
    home() {
      if (at !== anchor || moving()) drift(anchor);
    },
    // At the anchor at once.
    reset() {
      flight?.stop();
      [at, drag] = [anchor, null];
      draw();
    },
    // At the nearest arc at once: the screen has another shape.
    settle() {
      flight?.stop();
      [at, drag] = [clamp(Math.round(at), 0, LAST), null];
      draw();
    },
    prepare: () => void mix(),
    draw,
    // It drifts a little towards the next arc and back, twice.
    nudge() {
      if (at !== anchor || drag) return;
      const way = anchor < LAST ? 1 : -1;
      const wide = width();
      const lean = (far, then) => {
        flight = spring({
          from: at * wide, to: (anchor + far * way) * wide, stiffness: 80, damping: 14,
          step(x) {
            at = way > 0 ? Math.max(anchor, x / wide) : Math.min(anchor, x / wide);
            draw();
          },
          end: then ?? (() => this.reset()),
        });
      };
      lean(0.16, () => lean(0, () => lean(0.1, () => lean(0))));
    },
    stop: () => flight?.stop(),
  };
}
