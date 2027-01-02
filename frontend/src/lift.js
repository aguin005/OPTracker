import { between, clamp, lerp, smooth, speedometer, spring } from "./motion";

const LOG_RISE = 46; // how far the episodes come up as they appear
const HEM = 40; // how far the hem hangs down from the flag

// Lifting the flag to see the sea behind it, where your arc's episodes are. All
// of it follows one number, `y`: how many pixels the flag is up, out of `far`.
// It's written straight to the page, a frame at a time, and React only hears
// from `onState` that the flag is "down", "moving" or going to stay "up".
//
// On the way the number on the water shrinks into its own cell among the
// episodes, and the little Jolly Roger leaves the ring and lands on it.
export function createLift({ box, onState }) {
  const $ = (selector) => box().querySelector(selector);
  let [y, p, flight, drag, spots, stretch] = [0, 0, null, null, null, 0];
  let [landing, left] = [null, null]; // the cell and the page that were last written to

  // The arc in view: its episodes, its number on the water, and the cell that
  // the number has among them.
  const scroller = () => $(`.log[data-arc="${box().dataset.arc}"] .log-scroll`);
  const page = () => $(`.pages > [data-arc="${box().dataset.arc}"]`);
  const number = () => page().firstElementChild;
  const digits = () => number().querySelector(":scope > span:not(.odometer, .numeral-old)");
  const cell = () => scroller()?.querySelector(`[data-n="${digits().textContent}"]`);

  // Where everything flies from and to, measured as if nothing had moved yet.
  function survey() {
    const frame = box().getBoundingClientRect();
    const log = $(".logs");
    const scenery = $(".scenery");
    const flag = $(".hero-flag");
    // On a phone on its side the sea is beside the flag, and stays where it is.
    const beside = scenery.offsetLeft > 0;
    const far = flag.offsetHeight + (beside ? HEM : scenery.offsetHeight) - log.offsetTop;
    const middle = (element, down = 0) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      return { x: left - frame.left + width / 2, y: top - frame.top + height / 2 + down, width, height };
    };
    const sunk = (1 - p) * LOG_RISE;
    // They can be on their way sideways too, both as far (see sail.js).
    const adrift = [page(), scroller().parentElement].map((part) => [part, part.style.translate]);
    for (const [part] of adrift) part.style.translate = "";
    const held = number().style.transform;
    number().style.transform = "none";
    const { left, top } = number().getBoundingClientRect();
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = digits();
    const from = { left: offsetLeft + offsetWidth / 2, top: offsetTop + offsetHeight / 2, size: parseFloat(getComputedStyle(number()).fontSize) };
    [from.x, from.y] = [left - frame.left + from.left, top - frame.top + from.top];
    number().style.transform = held;

    const ring = middle($(".ring-place > circle"), y);
    ring.width = (72 * $(".scene").getBoundingClientRect().width) / 640;
    const [target, view] = [cell(), middle(scroller(), -sunk)];
    let [text, skull] = [null, null];
    if (target) {
      text = middle(target.firstElementChild, -sunk);
      text.size = parseFloat(getComputedStyle(target).fontSize);
      // One that has been scrolled away is met at the edge.
      const push = clamp(text.y, view.y - view.height / 2 + 24, view.y + view.height / 2 - 24) - text.y;
      text.y += push;
      if (target.lastElementChild !== target.firstElementChild) {
        skull = middle(target.lastElementChild, -sunk);
        skull.y += push;
      }
    }
    for (const [part, aside] of adrift) part.style.translate = aside;
    spots = { far, beside, from, ring, text, skull };
  }

  function draw() {
    const { far, beside, from, ring, text, skull } = spots;
    p = clamp(y / far, 0, 1);
    const landed = p >= 1;
    box().classList.toggle("hero-lifting", y !== 0);
    box().classList.toggle("hero-lifted", p > 0.5);
    $(".hero-flag").style.transform = y ? `translateY(${-y}px)` : "";
    // Nothing of the drawing is left sticking out over the hem.
    $(".scene").style.opacity = p > 0.7 ? 1 - between(p, 0.7, 1) : "";
    $(".scenery").style.transform = y && !beside ? `translateY(${-y}px)` : "";
    $(".hem").style.transform = stretch > 0.002 ? `scaleY(${(1 + stretch).toFixed(3)})` : "";
    const log = $(".logs");
    log.style.opacity = smooth(between(p, 0.2, 0.62));
    log.style.transform = landed ? "none" : `translateY(${((1 - p) * LOG_RISE).toFixed(1)}px)`;

    // The line that explains this goes up with the sea's edge.
    const hint = $(".hint");
    if (hint && !beside) hint.style.transform = `translateY(${-y}px)`;
    if (left && left !== page()) for (const part of left.children) part.style.transform = part.style.opacity = "";
    left = page();
    const words = left.lastElementChild;
    words.style.transform = p ? `translateY(${(-y * (beside ? 0.1 : 0.55)).toFixed(1)}px)` : "";
    words.style.opacity = p ? 1 - smooth(between(p, 0.02, 0.24)) : "";

    $(".pages").style.visibility = landed ? "hidden" : "";
    const target = cell();
    if (landing && landing !== target) for (const part of landing.children) part.style.opacity = part.style.visibility = "";
    landing = target;
    if (p && text) {
      const go = smooth(p);
      const size = Math.exp(Math.log(text.size / from.size) * p ** 0.85);
      const [x, up] = [lerp(from.x, text.x, go) - from.x, lerp(from.y, text.y, go) - from.y];
      number().style.transform = `translate(${x + from.left * (1 - size)}px, ${up + from.top * (1 - size)}px) scale(${size})`;
      number().style.opacity = 1 - between(p, 0.86, 0.98);
      target.firstElementChild.style.opacity = landed ? "" : between(p, 0.86, 0.98);
    } else {
      number().style.transform = "";
      number().style.opacity = p ? 1 - between(p, 0.2, 0.6) : "";
      if (target) target.firstElementChild.style.opacity = "";
    }

    const flying = p > 0 && skull;
    const marker = $(".lift-marker");
    marker.style.visibility = flying && !landed ? "visible" : "hidden";
    if (flying) {
      const go = smooth(between(p, 0.05, 1));
      marker.style.transform = `translate(${lerp(ring.x, skull.x, go)}px, ${lerp(ring.y - y, skull.y, go)}px) translate(-50%, -50.86%) scale(${lerp(ring.width, skull.width, p) / 44})`;
      target.lastElementChild.style.visibility = landed ? "" : "hidden";
    }
    $(".ring-place").style.opacity = flying ? 0 : "";
  }

  // Your episode in the middle of what's visible, or only brought into view.
  function findPlace(gently) {
    const target = cell();
    if (!target) return;
    const view = scroller();
    const top = target.getBoundingClientRect().top - view.getBoundingClientRect().top;
    if (!gently) view.scrollTop += top - view.clientHeight * 0.5 + 20;
    else if (top < 10 || top > view.clientHeight - 80) view.scrollBy({ top: top - view.clientHeight / 2, behavior: "smooth" });
  }

  function pulled(by) {
    stretch += (Math.min(0.55, Math.abs(by) / 60) - stretch) * 0.27;
  }

  // 1 is up and 0 is down, and it can turn round on the way.
  function fly(to, speed = 0) {
    flight?.stop();
    if (!y && !drag) findPlace();
    survey();
    onState(to ? "up" : "moving");
    flight = spring({
      from: y, to: to * spots.far, speed,
      step(next) {
        pulled(next - y);
        y = next;
        draw();
      },
      end() {
        stretch = 0;
        draw();
        if (!to) onState("down");
      },
    });
  }

  const moving = () => Boolean(flight && !flight.done);

  return {
    get up() {
      return y > 0;
    },
    get moving() {
      return moving();
    },
    grab(at) {
      flight?.stop();
      if (!y) findPlace();
      survey();
      onState("moving");
      drag = { at, from: y, track: speedometer() };
    },
    // Past either end it gives way less and less.
    move(at) {
      const next = drag.from + drag.at - at;
      const before = y;
      y = next < 0 ? next / 5 : next > spots.far ? spots.far + (next - spots.far) / 5 : next;
      pulled(y - before);
      drag.track.add(-at);
      draw();
    },
    // A cancelled drag goes back to where it was.
    drop(cancelled) {
      const speed = cancelled ? 0 : drag.track.speed();
      const rest = cancelled ? drag.from : y + speed * 0.16;
      fly(rest > spots.far / 2 ? 1 : 0, speed);
      drag = null;
    },
    fly,
    // Down at once, and nothing left of it: another view is open.
    reset() {
      flight?.stop();
      [y, p, drag, stretch] = [0, 0, null, 0];
      onState("down");
      if (spots) draw();
    },
    // Something else on the page has changed: everything's measured again, and
    // a new number is brought into view.
    refresh(renumbered) {
      const settled = !drag && !moving();
      if (renumbered) findPlace(true);
      if (!p && settled) return;
      survey();
      if (settled) y = p > 0.5 ? spots.far : 0;
      else if (moving()) fly(flight.to ? 1 : 0, flight.speed);
      draw();
    },
    // It lifts a little and falls back twice, to show that it can.
    nudge() {
      if (y || drag || !scroller()) return;
      findPlace();
      survey();
      const hop = (height, then) => {
        flight = spring({
          from: y, to: height, stiffness: 90, damping: 15,
          step(next) {
            pulled(next - y);
            y = Math.max(0, next);
            draw();
          },
          end: then,
        });
      };
      hop(44, () => hop(0, () => hop(26, () => hop(0))));
    },
    stop: () => flight?.stop(),
  };
}
