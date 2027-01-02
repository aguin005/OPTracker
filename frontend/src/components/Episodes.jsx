import { useContext, useEffect, useLayoutEffect, useRef } from "react";
import JollyRoger from "../art/JollyRoger";
import { ARCS, volumesIn } from "../data";
import { Leaving, prefersReducedMotion } from "../hooks";
import Bar from "./Bar";
import Count from "./Count";
import EpisodeGrid from "./EpisodeGrid";
import Linger from "./Linger";
import Scenery from "./Scenery";

const SLIDE_MS = 420;

function Sea({ children }) {
  const leaving = useContext(Leaving);
  return <div className={`arc-sea ${leaving ? "arc-sea-leaving" : ""}`}>{children}</div>;
}

function Arc({ arc, seen, upNext, open, onToggle, onSet, onSetAll, onOpenBooks }) {
  const cleared = seen.length >= arc.episodes;
  const [first, last] = arc.omnibus;
  const [from, to] = volumesIn(first, last);
  return (
    <section id={`arc-${arc.id}`} className={`arc ${open ? "arc-open" : ""}`} data-arc={arc.id}>
      <h3>
        <button type="button" className="arc-row" aria-expanded={open} onClick={onToggle}>
          <Bar fill={seen.length / arc.episodes}>
            <JollyRoger className="emblem" hat={arc.id} ink={17} />
            <span className="bar-name">{arc.name}</span>
            <span className="bar-note">{cleared ? "Cleared" : <><Count value={seen.length} /> of {arc.episodes}</>}</span>
          </Bar>
        </button>
      </h3>
      <Linger ms={SLIDE_MS}>
        {open && (
          <Sea>
            <Scenery arcId={arc.id} />
            <div className="arc-log">
              <p className="arc-tagline">{arc.tagline}.{arc.current ? " Still airing." : ""}</p>
              <EpisodeGrid arc={arc} seen={seen} upNext={upNext} onSet={onSet} />
              <div className="arc-tools">
                <button type="button" className="button" onClick={() => onSetAll(arc, !cleared)}>
                  {cleared ? "Unmark" : "Mark"} all {arc.episodes}
                </button>
                <button type="button" className="link" onClick={() => onOpenBooks(arc.id)}>Read it in volumes {from} to {to}</button>
              </div>
            </div>
          </Sea>
        )}
      </Linger>
    </section>
  );
}

// Everything that slides: the flag at the top of the page and all the rows.
const partsOf = (list) => [list.previousElementSibling, ...list.children];
const topsOf = (list) => partsOf(list).map((part) => part.getBoundingClientRect().top);

// The twelve arcs as twelve bones that grow as you watch, each under its own
// flag. One is open at a time, showing its island and its episodes at sea.
export default function Episodes({ seen, next, openArc, jump, onOpenArc, onSet, onSetAll, onOpenBooks }) {
  const list = useRef(null);
  const tapped = useRef(null);
  const slides = useRef([]);


  // Opening an arc closes the one before it. Keep the row that was tapped
  // under the finger instead of letting the page slide away, and slide the
  // others from where they were on the screen to where they are now. They're
  // measured as they are, so a second tap on the way turns them round.
  useLayoutEffect(() => {
    if (!tapped.current) return;
    const { part, tops } = tapped.current;
    tapped.current = null;
    slides.current.forEach((slide) => slide.cancel());
    window.scrollBy({ top: topsOf(list.current)[part] - tops[part], behavior: "instant" });
    if (prefersReducedMotion() || !list.current.animate) return;
    const moving = partsOf(list.current);
    slides.current = topsOf(list.current).map((top, i) =>
      moving[i].animate([{ transform: `translateY(${tops[i] - top}px)` }, { transform: "none" }], { duration: SLIDE_MS, easing: "cubic-bezier(0.35, 0.35, 0.15, 1)" })
    );
    const [slide] = slides.current;
    slide.onfinish = () => slides.current[0] === slide && list.current?.classList.remove("bars-sliding");
  }, [openArc]);

  // Arriving at an arc from the ring or a link brings its row to the top, and
  // arriving from the tab bar brings your place into view if it's further down.
  useEffect(() => {
    if (jump?.arcId) list.current.querySelector(`#arc-${jump.arcId}`).scrollIntoView({ block: "start" });
    if (jump?.toPlace) {
      const cell = list.current.querySelector(".episode-next");
      if (cell?.getBoundingClientRect().bottom > window.innerHeight * 0.8) cell.scrollIntoView({ block: "center" });
    }
  }, [jump]);

  return (
    <div ref={list} className="bars">
      {ARCS.map((arc, index) => (
        <Arc
          key={arc.id}
          arc={arc}
          seen={seen[arc.id]}
          upNext={next.episode}
          open={openArc === arc.id}
          onToggle={() => {
            tapped.current = { part: index + 1, tops: topsOf(list.current) };
            // Set before anything changes, so that the page is only laid out once.
            if (!prefersReducedMotion()) list.current.classList.add("bars-sliding");
            onOpenArc(openArc === arc.id ? null : arc.id);
          }}
          onSet={onSet}
          onSetAll={onSetAll}
          onOpenBooks={onOpenBooks}
        />
      ))}
      <div className="bars-end" />
    </div>
  );
}
