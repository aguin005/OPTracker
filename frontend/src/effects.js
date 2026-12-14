import { hakiBurst } from "./haki";
import { prefersReducedMotion } from "./hooks";
import { outline } from "./panels";
import { INK, PAPER, burst as burstShape, focusLines } from "./pen";

// One-shot flourishes that run outside React. They draw straight into the
// page with the Web Animations API and clean up after themselves, and they
// do nothing at all when the device asks for reduced motion.

const SVG_NS = "http://www.w3.org/2000/svg";

function canAnimate(element) {
  return Boolean(element?.animate) && !prefersReducedMotion();
}

// A quick springy bounce, used when you tap an episode or a manga volume.
export function pop(element, scale = 1.3) {
  if (!canAnimate(element)) return;
  element.animate(
    [{ transform: "scale(1)" }, { transform: `scale(${scale})` }, { transform: "scale(1)" }],
    { duration: 340, easing: "cubic-bezier(.34, 1.56, .64, 1)" }
  );
}

// A jagged impact outline that bursts out around `element` and fades, like
// the lines drawn around a hit in a manga panel: ink over a paper edge, so it
// shows on black tiles and white ones. The middle stays open so whatever was
// tapped still shows through.
export function burst(element) {
  if (!canAnimate(element) || !element.isConnected) return;
  const box = element.getBoundingClientRect();
  const size = Math.min(130, Math.max(64, Math.max(box.width, box.height) * 2.1));

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "click-burst");
  svg.style.width = `${size}px`;
  svg.style.height = `${size}px`;
  svg.style.left = `${box.left + box.width / 2 - size / 2}px`;
  svg.style.top = `${box.top + box.height / 2 - size / 2}px`;

  const d = burstShape(50, 50, 45, 45, 9, 1 + Math.floor(Math.random() * 99), 0.5);
  for (const [stroke, width] of [[PAPER, 9], [INK, 4]]) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", stroke);
    path.setAttribute("stroke-width", String(width));
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
  }
  document.body.appendChild(svg);

  const spin = Math.random() < 0.5 ? -18 : 18;
  svg
    .animate(
      [
        { transform: `scale(.35) rotate(${spin}deg)`, opacity: 1 },
        { transform: "scale(1) rotate(0deg)", opacity: 1, offset: 0.45 },
        { transform: "scale(1.18) rotate(0deg)", opacity: 0 },
      ],
      { duration: 460, easing: "cubic-bezier(.2, .9, .3, 1)", fill: "forwards" }
    )
    .finished.catch(() => {})
    .finally(() => svg.remove());
}

// The page jolts like the panel after a big hit.
function shake() {
  document.getElementById("root")?.animate(
    [
      { transform: "translate(0, 0)" },
      { transform: "translate(-7px, 3px)" },
      { transform: "translate(6px, -4px)" },
      { transform: "translate(-4px, -2px)" },
      { transform: "translate(3px, 3px)" },
      { transform: "translate(0, 0)" },
    ],
    { duration: 400, delay: 160, easing: "ease-out" }
  );
}

function el(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  if (text) element.textContent = text;
  return element;
}

function svgOf(width, height, className, inner) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.setAttribute("class", className);
  svg.innerHTML = inner;
  return svg;
}

// Lettering for a sound effect, each glyph knocked to its own angle.
function sfx(text, className) {
  const word = el("div", className);
  word.style.textShadow = outline(5, PAPER);
  const tilts = [-6, 4, -3, 7, -5];
  [...text].forEach((ch, i) => {
    const glyph = el("span", "", ch);
    glyph.style.transform = ch === "ー" ? "scaleX(1.5)" : `rotate(${tilts[i % tilts.length]}deg) translateY(${(i % 3) * 0.06}em)`;
    if (ch === "ー") glyph.style.margin = "0 0.14em";
    word.appendChild(glyph);
  });
  return word;
}

// The "ARC CLEARED!!" page: focus lines closing in on a spiky balloon, the
// name in tall capitals with a 完 stamp, a narration box, and "ドーン!!"
// breaking out over the top, while the page shakes. The whole page fades in
// and out as one group, so nothing in it overlaps on the way out.
export function celebrate({ heading = "", name = "", note = "" }) {
  if (typeof document === "undefined" || !canAnimate(document.body)) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const cx = width / 2;
  const cy = height * 0.42;

  const layer = el("div", "celebration");
  layer.setAttribute("aria-hidden", "true");

  const lines = svgOf(width, height, "celebration-lines", `<path d="${focusLines(cx, cy, Math.min(width, height) * 0.36, Math.min(width, height) * 0.3, 120, 7, Math.hypot(width, height))}" fill="${INK}"/>`);
  layer.appendChild(lines);
  hakiBurst(layer);

  const stage = el("div", "celebration-stage");
  const balloon = el("div", "celebration-balloon");
  balloon.appendChild(svgOf(200, 120, "", `<path d="${burstShape(100, 60, 96, 56, 16, 4, 0.2)}" fill="${PAPER}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`));
  balloon.appendChild(el("span", "", heading));
  const title = el("div", "celebration-name", name);
  const stamp = el("div", "celebration-stamp", "完");
  const caption = note ? el("div", "celebration-note", note) : null;
  stage.append(balloon, title, stamp);
  if (caption) stage.appendChild(caption);
  layer.appendChild(stage);

  const boom = sfx("ドーン!!", "celebration-sfx");
  layer.appendChild(boom);
  document.body.appendChild(layer);

  const duration = 2300;
  const timing = (easing = "cubic-bezier(.2, .9, .3, 1)") => ({ duration, easing, fill: "forwards" });

  layer.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], timing("ease-out"));
  lines.animate([{ transform: "scale(1.35)" }, { transform: "scale(1)", offset: 0.12 }, { transform: "scale(1.04)" }], timing());
  balloon.animate(
    [
      { transform: "scale(.3) rotate(-8deg)" },
      { transform: "scale(1.08) rotate(-3deg)", offset: 0.1 },
      { transform: "scale(1) rotate(-4deg)", offset: 0.16 },
      { transform: "scale(1.02) rotate(-4deg)" },
    ],
    timing()
  );
  title.animate([{ transform: "translateY(16px)", opacity: 0 }, { transform: "translateY(16px)", opacity: 0, offset: 0.1 }, { transform: "none", opacity: 1, offset: 0.2 }, { transform: "none", opacity: 1 }], timing());
  stamp.animate(
    [
      { transform: "scale(2.6) rotate(-30deg)", opacity: 0 },
      { transform: "scale(2.6) rotate(-30deg)", opacity: 0, offset: 0.18 },
      { transform: "scale(.92) rotate(-12deg)", opacity: 1, offset: 0.26 },
      { transform: "scale(1) rotate(-12deg)", opacity: 1 },
    ],
    timing()
  );
  caption?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.24 }, { opacity: 1, offset: 0.32 }, { opacity: 1 }], timing());
  boom.animate(
    [
      { transform: "scale(2.2) rotate(-14deg)", opacity: 0 },
      { transform: "scale(.94) rotate(-8deg)", opacity: 1, offset: 0.08 },
      { transform: "scale(1) rotate(-8deg)", opacity: 1, offset: 0.14 },
      { transform: "scale(1.04) rotate(-8deg)", opacity: 1 },
    ],
    timing()
  );

  shake();
  setTimeout(() => layer.remove(), duration + 100);
}
