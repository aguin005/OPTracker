import { hakiBurst } from "./haki";
import { prefersReducedMotion } from "./hooks";
import { burstPath } from "./shapes";

// One-shot flourishes that run outside React. They draw straight into the
// page with the Web Animations API and clean up after themselves, and they
// do nothing at all when the device asks for reduced motion.

const SVG_NS = "http://www.w3.org/2000/svg";
const INK = "#1D1611";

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
// the "pow" drawn around a hit in a manga panel. The middle stays open so
// whatever was tapped still shows through.
export function burst(element, { color = "#F3C534" } = {}) {
  if (!canAnimate(element) || !element.isConnected) return;
  const box = element.getBoundingClientRect();
  const size = Math.min(130, Math.max(64, Math.max(box.width, box.height) * 2.1));

  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "-4 -4 108 108");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "click-burst");
  svg.style.width = `${size}px`;
  svg.style.height = `${size}px`;
  svg.style.left = `${box.left + box.width / 2 - size / 2}px`;
  svg.style.top = `${box.top + box.height / 2 - size / 2}px`;

  const d = burstPath(9, 0.5, 1 + Math.random() * 9);
  for (const [stroke, width] of [[INK, 9], [color, 4.5]]) {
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
    { duration: 400, delay: 120, easing: "ease-out" }
  );
}

function div(className, text) {
  const element = document.createElement("div");
  element.className = className;
  if (text) element.textContent = text;
  return element;
}

// The "DON!!" impact frame: one soft flash, speed lines slamming in, a huge
// straw-yellow impact burst, Conqueror's Haki tearing across the screen, and
// the page shaking. Shown when an arc is cleared or the collection is done.
export function celebrate({ subtitle = "" }) {
  if (typeof document === "undefined" || !canAnimate(document.body)) return;

  const layer = div("celebration");
  layer.setAttribute("aria-hidden", "true");
  const flash = div("celebration-flash");
  const lines = div("celebration-lines");
  layer.append(flash, lines);
  document.body.appendChild(layer);

  hakiBurst(layer);

  const impact = div("celebration-impact");
  impact.innerHTML =
    `<svg viewBox="-4 -4 108 108"><path d="${burstPath(16, 0.7, 3)}" fill="#F3C534" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="${burstPath(12, 0.62, 7)}" transform="translate(50 50) scale(.62) translate(-50 -50)" fill="#D42A2A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
  const heading = div("celebration-title", "DON!!");
  impact.appendChild(heading);
  layer.appendChild(impact);

  const caption = subtitle ? div("celebration-subtitle", subtitle) : null;
  if (caption) layer.appendChild(caption);

  flash.animate([{ opacity: 0 }, { opacity: 0.85, offset: 0.12 }, { opacity: 0 }], {
    duration: 520,
    easing: "ease-out",
    fill: "forwards",
  });

  lines.animate(
    [
      { transform: "scale(1.35)", opacity: 0 },
      { transform: "scale(1)", opacity: 1, offset: 0.12 },
      { transform: "scale(1.04)", opacity: 1, offset: 0.75 },
      { transform: "scale(1.1)", opacity: 0 },
    ],
    { duration: 1900, easing: "ease-out", fill: "forwards" }
  );

  impact.animate(
    [
      { transform: "scale(2.6) rotate(-16deg)", opacity: 0 },
      { transform: "scale(.9) rotate(-5deg)", opacity: 1, offset: 0.1 },
      { transform: "scale(1.04) rotate(-7deg)", offset: 0.16 },
      { transform: "scale(1) rotate(-6deg)", opacity: 1, offset: 0.8 },
      { transform: "scale(1.08) rotate(-6deg)", opacity: 0 },
    ],
    { duration: 1900, easing: "cubic-bezier(.2, .9, .3, 1)", fill: "forwards" }
  );

  caption?.animate(
    [
      { transform: "translateY(20px) rotate(-2deg)", opacity: 0 },
      { transform: "translateY(20px) rotate(-2deg)", opacity: 0, offset: 0.14 },
      { transform: "translateY(0) rotate(-2deg)", opacity: 1, offset: 0.28 },
      { transform: "translateY(0) rotate(-2deg)", opacity: 1, offset: 0.8 },
      { transform: "translateY(-8px) rotate(-2deg)", opacity: 0 },
    ],
    { duration: 1900, easing: "ease-out", fill: "forwards" }
  );

  shake();
  setTimeout(() => layer.remove(), 2100);
}
