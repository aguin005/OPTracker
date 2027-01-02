import { memo, startTransition, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { HEADGEAR } from "../art/headgear";
import { JollyShape } from "../art/JollyRoger";
import { Berry, Place } from "../art/marks";
import { ARCS, TOTAL_EPISODES, arcEpisodes, arcOf, count, plural } from "../data";
import { learn, useHint } from "../hints";
import { prefersReducedMotion, useGlide, useHeldPage } from "../hooks";
import { createLift } from "../lift";
import { DRAG_SLOP, createHands, lerp, spring } from "../motion";
import { createSail } from "../sail";
import Cloth from "./Cloth";
import Log from "./Log";
import Odometer from "./Odometer";
import PullButton from "./PullButton";
import Ring from "./Ring";
import { Seas } from "./Scenery";

// How long the entrance takes, a little over its last step in index.css.
const ARRIVAL_MS = 1300;

const withMouse = window.matchMedia("(pointer: fine)").matches;
const HINTS = {
  pull: "Pull along the button to mark more",
  lift: "Pull the flag up to see the episodes",
  sail: `${withMouse ? "Drag" : "Swipe"} the sea to see the other arcs`,
};

// A finger that starts this close to the side of the screen is going back a page.
const EDGE = 20;
const nearEdge = (x) => x < EDGE || x > window.innerWidth - EDGE;

// How long after everything has come to rest the episodes are put behind the
// flag, so that they're there before a finger is.
const STOW_MS = 250;
// And how long after the flag is up the arcs on either side join them.
const NEIGHBOURS_MS = 600;

// What another arc's water says. Its elements only look like the ones of your
// next episode, of which there's just one.
const SeaPage = memo(function SeaPage({ arc, index, number, label }) {
  return (
    <div className="sea-page" data-arc={arc.id} data-page={index} style={{ "--digits": Math.max(3, String(number).length) }}>
      <p className="sea-number"><span>{number}</span></p>
      <p className="sea-where">{label}<b>{arc.short}</b></p>
    </div>
  );
});

// The first screen, and on a computer the left half of every screen: Luffy's
// flag flying over the sea of the arc you're in, the ring of episodes around
// its skull, and your next episode on the water. Move the marker to another arc
// and the sea and the island change with it. Pull along the red button, and the
// number, the marker and the skull's jaw go with you. On a phone you can pull the
// flag up, and there are the arc's episodes. And swipe the sea to see other arcs.
//
// Who has what: along the red button is the pull, and the marker on the ring has
// its own drag. Anywhere else, sideways is the sea and up and down is the flag.
// Behind the flag a finger scrolls and marks episodes as usual, sideways still is
// the sea, and at the top of them it has the flag again. There's only ever one of these at a time.
//
// `away` is true while another view is open, and `busy` while a message or a
// dialog is. `recalls` goes up when you ask for the first screen as it was.
export default function Hero({ seen, next, place, rank, bounty, complete, away, busy, recalls, onMark, onSet, onSetAll, onOpenArc, onPlace, onOpen }) {
  const hero = useRef(null);
  const [hands] = useState(createHands);
  const [carried, setCarried] = useState(null); // where a held marker is, or null
  const dragged = useRef(false); // the last press was a drag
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
  const spot = pulled !== null ? ahead[pulled - 1] : carried ?? place;

  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), prefersReducedMotion() ? 0 : ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, []);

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

  // ---------- The twelve seas ----------

  const home = ARCS.indexOf(arc);
  const anchor = ARCS.indexOf(there);
  const [sea, setSea] = useState(null); // the arc you've sailed to, if it's another one
  const [sail] = useState(() => createSail({ box: () => hero.current, onSea: setSea }));
  const shown = sea ?? anchor;
  const inView = ARCS[shown];

  // The sea changes by itself when your place moves on, unless you're at another.
  const [change, setChange] = useState({ to: there.id, risen: there.id, times: 0 });
  if (change.to !== there.id) setChange(sea === null ? { to: there.id, risen: there.id, times: change.times + 1 } : { ...change, to: there.id });

  useLayoutEffect(() => sail.moor(anchor), [sail, anchor]);
  // Your place has changed, or you're pointing at another: that's what to look at.
  const pointing = spot !== null;
  useLayoutEffect(() => {
    if (sail.away) sail.home();
  }, [sail, episode, pointing]);
  useEffect(() => {
    if (!arriving) sail.prepare();
  }, [sail, arriving]);
  useEffect(() => () => sail.stop(), [sail]);

  const pages = ARCS.map((each, i) => {
    if (i === anchor) return null;
    const watched = seen[each.id].length;
    const label = watched >= each.episodes ? "Cleared" : watched ? `${watched} of ${each.episodes} watched` : plural(each.episodes, "episode");
    const mine = i === home && !allClear;
    return <SeaPage key={each.id} arc={each} index={i} number={mine ? episode : each.start} label={mine ? "Next episode" : label} />;
  });

  // ---------- The flag, and the episodes behind it ----------

  const [flag, setFlag] = useState("down"); // or "moving", or "up"
  const [lift] = useState(() => createLift({ box: () => hero.current, onState: setFlag }));
  // It only lifts on a phone, where the episodes aren't beside it, and if all of
  // the first screen fits. If not, up and down is for scrolling the page.
  const [lifts, setLifts] = useState(false);
  const [stowed, setStowed] = useState(null); // the arc behind the flag while that's down
  const [beside, setBeside] = useState(null); // while it's up, so are this one's neighbours
  const press = useRef(null); // a finger that may become a drag

  const fit = useEffectEvent(() => {
    const onComputer = window.matchMedia("(min-width: 900px)").matches;
    if (away && !onComputer) return;
    sail.settle();
    const box = hero.current;
    const [cloth, deck] = [".hero-flag", ".deck"].map((part) => box.querySelector(part));
    const bottom = box.offsetTop + Math.max(cloth.offsetTop + cloth.offsetHeight, deck.offsetTop + deck.offsetHeight);
    const fits = !onComputer && bottom <= window.innerHeight + 1;
    box.style.setProperty("--flag", `${cloth.offsetWidth}px`);
    setLifts(fits);
    if (fits) lift.refresh();
    else if (lift.up) lift.reset();
  });
  function callOff() {
    if (press.current?.held) press.current.held.drop(true);
    press.current = null;
    hands.free("swipe");
  }
  const letGo = useEffectEvent(callOff);
  useEffect(() => {
    const turned = () => {
      letGo();
      fit();
    };
    fit();
    document.fonts.ready.then(() => hero.current && fit());
    window.addEventListener("resize", turned);
    return () => window.removeEventListener("resize", turned);
  }, [away]);
  useEffect(() => () => lift.stop(), [lift]);

  const resting = lifts && !arriving && !away && spot === null && flag === "down";
  useEffect(() => {
    if (!resting || stowed === shown) return undefined;
    const timer = setTimeout(() => startTransition(() => setStowed(shown)), STOW_MS);
    return () => clearTimeout(timer);
  }, [resting, stowed, shown]);
  const near = flag === "up" && spot === null;
  useEffect(() => {
    if (!near || beside === shown) return undefined;
    const timer = setTimeout(() => startTransition(() => setBeside(shown)), beside === null ? NEIGHBOURS_MS : 0);
    return () => clearTimeout(timer);
  }, [near, beside, shown]);
  if (flag === "down" && beside !== null) setBeside(null);
  // The islands, pages and episodes that have only just come find their places.
  useLayoutEffect(() => sail.draw(), [sail, change, sea, home, beside, stowed]);
  // Always in the same order: one that's moved on the page loses its place.
  const logs = ARCS.map((_, i) => i).filter((i) => (flag === "down" ? i === stowed : i === shown || (beside !== null && Math.abs(i - beside) < 2)));

  // Another view is open, so this one starts afresh when you're back. The
  // episodes are only on the page once at a time.
  const [wasAway, setWasAway] = useState(away);
  if (wasAway !== away) {
    setWasAway(away);
    setStowed(null);
  }
  useLayoutEffect(() => {
    if (!away) return;
    letGo();
    lift.reset();
    if (!window.matchMedia("(min-width: 900px)").matches) sail.reset();
  }, [away, lift, sail]);
  useEffect(() => {
    if (!recalls) return;
    if (lift.up) lift.fly(0);
    sail.home();
  }, [recalls, lift, sail]);

  // A new number, or a new arc: it has another cell to land on.
  const cellOf = useRef(null);
  useLayoutEffect(() => {
    const was = cellOf.current;
    cellOf.current = { numeral, shown };
    if (was && flag !== "down") lift.refresh(was.shown === shown && was.numeral !== numeral);
  }, [numeral, shown, flag, lift]);

  // The episodes have to be there before the flag moves.
  function stow() {
    if (flag === "down" && stowed !== shown) flushSync(() => setStowed(shown));
  }

  // The episodes of the arc in view, behind the flag or on the page beside it.
  function seeEpisodes() {
    if (!lifts) return onOpenArc(inView.id);
    stow();
    lift.fly(1);
  }

  // With a mouse in a narrow window, the wheel does it too. One turn of it is a
  // lot of events, and only the first of them counts.
  const turnedAt = useRef(0);
  function onWheel({ deltaY, target }) {
    const since = performance.now() - turnedAt.current;
    turnedAt.current = performance.now();
    if (!lifts || arriving || hands.full || since < 160 || Math.abs(deltaY) < 4) return;
    if (deltaY > 0 && flag === "down") {
      stow();
      lift.fly(1);
    } else if (deltaY < 0 && flag === "up" && !target.closest(".log-scroll")?.scrollTop) lift.fly(0);
  }

  // ---------- Fingers ----------

  useHeldPage(hero, () => press.current?.held);

  // Episodes that are still sailing past can't be marked by accident: touching
  // them only stops the sea.
  function onPointerDownCapture(event) {
    dragged.current = false;
    if (!sail.moving || !event.target.closest(".log-scroll")) return;
    event.stopPropagation();
    begin(event);
  }

  function onPointerDown(event) {
    if (!event.target.closest(".ring-place, .pull, .log-scroll")) begin(event);
  }

  function begin(event) {
    if (event.button !== 0 || press.current || hands.full || arriving) return;
    const { pointerId: id, pointerType, clientX: x, clientY: y } = event;
    const atEdge = pointerType === "touch" && nearEdge(x);
    press.current = { id, x, y, atEdge, held: null, decided: false };
    // A flag or a sea on its way is caught as soon as it's touched.
    if (event.target.closest("button:not(.episode)")) return;
    if (lift.moving) hold(lift, y);
    else if (sail.moving) hold(sail, x);
  }

  function hold(what, from) {
    if (!hands.take("swipe")) return;
    try {
      hero.current.setPointerCapture(press.current.id);
    } catch {
      // The finger is gone already, and its end is on the way.
    }
    if (what === lift) stow();
    what.grab(from);
    press.current.held = what;
  }

  function onPointerMove(event) {
    const finger = press.current;
    if (finger?.id !== event.pointerId) return;
    // A mouse button let go somewhere else: nothing's held any more.
    if (event.pointerType === "mouse" && !event.buttons) return callOff();
    const [across, down] = [event.clientX - finger.x, event.clientY - finger.y];
    if (!finger.decided && Math.hypot(across, down) >= DRAG_SLOP) {
      const sideways = Math.abs(across) > Math.abs(down);
      const what = sideways ? sail : lift;
      if (sideways ? finger.atEdge : !lifts) return callOff();
      finger.decided = true;
      if (finger.held !== what) {
        // Something else was caught. It goes on, and this is what you meant.
        finger.held?.drop(false);
        finger.held = null;
        hold(what, sideways ? finger.x + Math.sign(across) * DRAG_SLOP : finger.y + Math.sign(down) * DRAG_SLOP);
        if (!finger.held) return callOff();
      }
    }
    finger.held?.move(finger.held === sail ? event.clientX : event.clientY);
  }

  function onPointerUp(event) {
    const finger = press.current;
    if (finger?.id !== event.pointerId) return;
    press.current = null;
    hands.free("swipe");
    finger.held?.drop(false);
    if (finger.decided) {
      dragged.current = true;
      if (finger.held === sail) learn("sail");
    } else if (finger.held) return;
    // A tap on what's left of the flag brings it back, and on another arc's sea
    // it shows the episodes.
    else if (flag === "up" && event.target.closest(".hero-flag, .scenery")) lift.fly(0);
    else if (flag === "down" && sea !== null && event.target.closest(".scenery, .pages")) seeEpisodes();
  }

  function onPointerCancel(event) {
    if (press.current?.id === event.pointerId) callOff();
  }

  // Letting go over a button isn't a click on it, and neither is a second finger.
  // A click from the keyboard has no pointer behind it (detail 0).
  function onClickCapture(event) {
    if (event.detail === 0 || (!dragged.current && !hands.full)) return;
    event.stopPropagation();
    event.preventDefault();
  }

  // The same functions all along, so that nothing behind the flag is drawn again
  // for the sake of them.
  const byLog = useRef(null); // the sea or the flag, when a finger on the episodes has it
  const latest = useRef(null);
  useLayoutEffect(() => {
    latest.current = { onSet, onSetAll };
  });
  const reins = useMemo(() => ({
    set: (...change) => latest.current.onSet(...change),
    setAll: (...change) => latest.current.onSetAll(...change),
    grab(sideways, x, y, from) {
      if ((sideways && nearEdge(from)) || !hands.take("log")) return false;
      byLog.current = sideways ? sail : lift;
      byLog.current.grab(sideways ? x : y);
      return true;
    },
    move: (x, y) => byLog.current.move(byLog.current === sail ? x : y),
    drop(cancelled) {
      hands.free("log");
      byLog.current.drop(cancelled);
      if (byLog.current === sail && !cancelled) learn("sail");
    },
  }), [hands, lift, sail]);

  const calm = !arriving && !away && !busy && spot === null && flag === "down" && sea === null;
  const hint = useHint(calm, [!allClear && "pull", lifts && "lift", "sail"].filter(Boolean));
  useEffect(() => {
    if (flag === "up") learn("lift");
  }, [flag]);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (hint === "lift") lift.nudge();
    if (hint === "sail") sail.nudge();
  }, [hint, lift, sail]);

  // What you're pulling out of the button shows among the episodes too.
  const coming = flag === "up" && pulled !== null;
  const marker = coming ? ahead[pulled] : pointing ? null : episode;
  const withComing = useMemo(() => {
    if (!coming) return null;
    return [...seen[there.id], ...ahead.slice(0, pulled).filter((n) => arcOf(n) === there)].sort((a, b) => a - b);
  }, [coming, seen, there, ahead, pulled]);

  return (
    <header
      ref={hero}
      className={`hero ${arriving ? "hero-arriving" : ""} ${lifts ? "hero-lifts" : ""}`}
      data-arc={inView.id}
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
      onWheel={onWheel}
    >
      <div className="logs">
        {logs.map((i) => (
          <Log
            key={ARCS[i].id}
            arc={ARCS[i]}
            page={i}
            seen={(i === anchor && withComing) || seen[ARCS[i].id]}
            upNext={marker && arcOf(marker) === ARCS[i] ? marker : null}
            shut={flag !== "up"}
            quick={coming}
            onSet={reins.set}
            onSetAll={reins.setAll}
            onGrab={reins.grab}
            onMove={reins.move}
            onDrop={reins.drop}
          />
        ))}
      </div>
      {flag === "up" && <button type="button" className="lift-down" aria-label="Lower the flag" onClick={() => lift.fly(0)} />}

      <div className="hero-flag">
        <h1 className="name">One Piece Tracker</h1>
        <svg className="scene" viewBox="-20 0 640 540" aria-hidden="true">
          <g transform="translate(90 68) scale(1.05)">
            <JollyShape laugh={laughs} />
            <g stroke="#000" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
              {ARCS.map(({ id }, i) => i !== anchor && <g key={id} className="sea-hat" data-hat={i}>{HEADGEAR[id]}</g>)}
            </g>
          </g>
          <Ring
            seen={seen}
            next={next}
            place={spot}
            quick={pulled !== null}
            hands={hands}
            onOpenArc={onOpenArc}
            onDrag={setCarried}
            onDrop={(last) => {
              setCarried(null);
              onPlace(last);
            }}
          />
        </svg>
        <Cloth />
      </div>

      <Seas arcId={inView.id} risen={change.risen} times={change.times} />

      <div className="deck">
        <div className="pages">
          <div className="up-next" data-arc={there.id} data-page={anchor} style={{ "--digits": Math.max(3, String(numeral).length) }}>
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
          {pages}
        </div>

        <div className="swap">
          {allClear ? (
            <button type="button" className="button button-red" onClick={() => onOpen(complete ? "flag" : "books")}>
              <span>{complete ? "See your flag" : "Fill your bookshelf"}</span>
            </button>
          ) : (
            <PullButton most={ahead.length} nudge={hint === "pull"} off={away || place !== null} hands={hands} onPull={pull} onMark={mark} />
          )}
          <button type="button" className="button button-big" onClick={() => (flag === "up" ? lift.fly(0) : seeEpisodes())}>
            <span>{flag === "up" ? "Lower the flag" : "See its episodes"}</span>
          </button>
        </div>
        {hint && <p className="hint" aria-hidden="true">{HINTS[hint]}</p>}

        <div className="deck-foot">
          <button type="button" className="rank-link" onClick={() => onOpen("flag")}>
            <span>{rank.title}</span>
            <b><Berry />{count(Math.round(shownBounty / 100000) * 100000)}</b>
          </button>
          <div className="swap">
            <button type="button" className="button" onClick={() => onPlace(null)}><span>Set your place</span></button>
            <button type="button" className="button" onClick={() => sail.home()}><span>Back to {episode ?? TOTAL_EPISODES}</span></button>
          </div>
        </div>
      </div>
      <span className="lift-marker" aria-hidden="true"><Place /></span>
    </header>
  );
}
