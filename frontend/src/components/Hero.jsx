import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { JollyShape } from "../art/JollyRoger";
import { Berry } from "../art/marks";
import { ARCS, TOTAL_EPISODES, arcEpisodes, arcOf, count, plural } from "../data";
import { learn, useHint } from "../hints";
import { prefersReducedMotion, useGlide } from "../hooks";
import { lerp, spring } from "../motion";
import Cloth from "./Cloth";
import Odometer from "./Odometer";
import PullButton from "./PullButton";
import Ring from "./Ring";
import Scenery from "./Scenery";

// How long the entrance takes, a little over its last step in index.css.
const ARRIVAL_MS = 1300;

const HINTS = {
  pull: "Pull along the button to mark more",
};

// The first screen, and on a computer the left half of every screen: Luffy's
// flag flying over the sea of the arc you're in, the ring of episodes around
// its skull, and your next episode on the water. Move the marker to another arc
// and the sea and the island change with it. Pull along the red button, and the
// number, the marker and the skull's jaw go with you.
//
// `away` is true while another view is open, and `busy` while a message or a
// dialog is.
export default function Hero({ seen, next, place, rank, bounty, complete, away, busy, onMark, onOpenArc, onPlace, onOpen }) {
  const hero = useRef(null);
  const [dragged, setDragged] = useState(null); // where a held marker is, or null
  const [pulled, setPulled] = useState(null); // how many episodes are pulled out of the button
  const [rolling, setRolling] = useState(false); // the number is on its wheels
  const [laughs, setLaughs] = useState(0);
  const [arriving, setArriving] = useState(true); // the entrance, once per visit
  const shownBounty = useGlide(bounty, { duration: 700 });
  const { arc, episode, allClear } = next;

  // Everything you haven't watched yet, in order. A pull goes along this, over
  // any gaps and on into the next arc.
  const ahead = useMemo(() => ARCS.flatMap((each) => {
    const watched = new Set(seen[each.id]);
    return arcEpisodes(each).filter((n) => !watched.has(n));
  }), [seen]);
  const spot = pulled !== null ? ahead[pulled - 1] : dragged ?? place;

  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, []);

  const hint = useHint(!arriving && !away && !busy && spot === null, allClear ? [] : ["pull"]);

  // ---------- The number on its wheels, and the skull's jaw ----------

  const wheels = useRef(null);
  const roll = useRef(null); // what turns them when no finger does
  const at = useRef(episode); // the number they show
  const jaw = useRef(0); // how far it's open

  const openJaw = useCallback((far) => {
    jaw.current = far;
    const [mouth, hat] = [".part-skull > g", ".part-hat > g"].map((part) => hero.current.querySelector(`.scene > g ${part}`));
    mouth.style.transform = far ? `translateY(${far.toFixed(2)}px)` : "";
    hat.style.transform = far ? `translateY(${(-0.6 * far).toFixed(2)}px) rotate(${(-0.09 * far).toFixed(2)}deg)` : "";
  }, []);

  function rollTo(number) {
    roll.current?.stop();
    const open = jaw.current;
    const [from, far] = [at.current, number - at.current];
    roll.current = spring({
      from: 0, to: 1, stiffness: 190, damping: 25, rest: 0.004 / Math.max(1, Math.abs(far)),
      step: (t) => {
        at.current = from + far * t;
        wheels.current?.set(at.current);
        if (open) openJaw(Math.max(0, open * (1 - t)));
      },
      end: () => setRolling(false),
    });
  }
  useEffect(() => () => roll.current?.stop(), []);

  // Hears how far the button is pulled, or null when that's called off.
  function pull(far) {
    if (far === null) {
      setPulled(null);
      rollTo(episode);
      return;
    }
    roll.current?.stop();
    setRolling(true);
    setPulled(Math.round(far));
    const below = Math.min(Math.floor(far), ahead.length);
    at.current = lerp(ahead[below - 1], ahead[below] ?? ahead[below - 1], far - below);
    wheels.current?.set(at.current);
    if (!prefersReducedMotion()) openJaw(24 * (1 - Math.exp((1 - far) / 2.6)));
  }

  function mark(many) {
    const numbers = ahead.slice(0, many);
    if (!numbers.length) return;
    // It laughs on from however far its mouth is open.
    for (const part of hero.current.querySelectorAll(".scene > g :is(.part-skull, .part-hat)")) part.style.setProperty("--open", `${jaw.current.toFixed(1)}px`);
    jaw.current = 0;
    setLaughs(laughs + 1);
    setPulled(null);
    if (many > 1) learn("pull");
    if (rolling) rollTo(ahead[many] ?? TOTAL_EPISODES);
    onMark(numbers);
  }

  // React has its own idea of how many digits there are.
  useLayoutEffect(() => {
    if (rolling) wheels.current?.set(at.current);
  });

  // ---------- What it says ----------

  let numeral = episode ?? TOTAL_EPISODES;
  let label = allClear ? "Caught up with" : "Next episode";
  let there = arc;
  let where = arc.short;
  if (spot !== null) {
    numeral = spot;
    label = pulled === null ? "Watched up to" : plural(pulled, "episode");
    there = arcOf(Math.max(spot, 1));
    where = spot ? there.short : "The very start";
  }

  // Once you've marked one, every number that comes up pushes the last one out,
  // unless it got there on its wheels.
  const held = spot !== null;
  const [rolled, setRolled] = useState({ now: numeral, was: null, held, wheeled: false });
  if (rolled.now !== numeral || rolled.held !== held) {
    const wheeled = rolling || (rolled.held && rolled.wheeled);
    setRolled({ now: numeral, was: !wheeled && !held && laughs && rolled.now !== numeral ? rolled.now : null, held, wheeled });
  }

  return (
    <header ref={hero} className={`hero ${arriving ? "hero-arriving" : ""}`} data-arc={there.id}>
      <div className="hero-flag">
        <h1 className="name">One Piece Tracker</h1>
        <svg className="scene" viewBox="-20 0 640 540" aria-hidden="true">
          <g transform="translate(90 68) scale(1.05)"><JollyShape laugh={laughs} /></g>
          <Ring
            seen={seen}
            next={next}
            place={spot}
            quick={pulled !== null}
            onOpenArc={onOpenArc}
            onDrag={setDragged}
            onDrop={(last) => {
              setDragged(null);
              onPlace(last);
            }}
          />
        </svg>
        <Cloth />
      </div>

      <Scenery arcId={there.id} />

      <div className="deck">
        <div className="up-next" style={{ "--digits": Math.max(3, String(numeral).length) }}>
          <p className={`numeral ${rolling ? "numeral-rolling" : ""}`} style={{ "--way": rolled.was > numeral ? -1 : 1 }}>
            {rolled.was !== null && <span key={`was ${rolled.was}`} className="numeral-old" data-was={rolled.was} aria-hidden="true" />}
            <span key={numeral} className={laughs && !held && !rolled.wheeled ? "numeral-new" : ""}>{numeral}</span>
            {rolling && <Odometer ref={wheels} value={episode} />}
          </p>
          <p className="up-next-where">
            {label}
            <b>{where}</b>
          </p>
        </div>

        {allClear ? (
          <button type="button" className="button button-red" onClick={() => onOpen(complete ? "flag" : "books")}>
            {complete ? "See your flag" : "Fill your bookshelf"}
          </button>
        ) : (
          <PullButton most={ahead.length} nudge={hint === "pull"} off={away || place !== null} onPull={pull} onMark={mark} />
        )}
        {hint && <p className="hint" aria-hidden="true">{HINTS[hint]}</p>}

        <div className="deck-foot">
          <button type="button" className="rank-link" onClick={() => onOpen("flag")}>
            <span>{rank.title}</span>
            <b><Berry />{count(Math.round(shownBounty / 100000) * 100000)}</b>
          </button>
          <button type="button" className="button" onClick={() => onPlace(null)}>Set your place</button>
        </div>
      </div>
    </header>
  );
}
