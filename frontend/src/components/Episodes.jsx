import { useEffect, useLayoutEffect, useRef } from "react";
import JollyRoger from "../art/JollyRoger";
import { ARCS, volumesIn } from "../data";
import Bar from "./Bar";
import EpisodeGrid from "./EpisodeGrid";
import Scenery from "./Scenery";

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
            <span className="bar-note">{cleared ? "Cleared" : `${seen.length} of ${arc.episodes}`}</span>
          </Bar>
        </button>
      </h3>
      {open && <Scenery arcId={arc.id} />}
      {open && (
        <div className="arc-log">
          <p className="arc-tagline">{arc.tagline}.{arc.current ? " Still airing." : ""}</p>
          <EpisodeGrid arc={arc} seen={seen} upNext={upNext} onSet={onSet} />
          <div className="arc-tools">
            <button type="button" className="button" onClick={() => onSetAll(arc, !cleared)}>
              {cleared ? "Unmark" : "Mark"} all {arc.episodes}
            </button>
            <button type="button" className="link" onClick={onOpenBooks}>Read it in volumes {from} to {to}</button>
          </div>
        </div>
      )}
    </section>
  );
}

// The twelve arcs as twelve bones that grow as you watch, each under its own
// flag. One is open at a time, showing its island and its episodes at sea.
export default function Episodes({ seen, next, openArc, jump, onOpenArc, onSet, onSetAll, onOpenBooks }) {
  const list = useRef(null);
  const tapped = useRef(null);

  // Opening an arc closes the one before it. Keep the row that was tapped
  // under the finger instead of letting the page slide away.
  useLayoutEffect(() => {
    if (!tapped.current) return;
    const { row, top } = tapped.current;
    tapped.current = null;
    window.scrollBy({ top: row.getBoundingClientRect().top - top, behavior: "instant" });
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
      {ARCS.map((arc) => (
        <Arc
          key={arc.id}
          arc={arc}
          seen={seen[arc.id]}
          upNext={next.episode}
          open={openArc === arc.id}
          onToggle={(event) => {
            tapped.current = { row: event.currentTarget, top: event.currentTarget.getBoundingClientRect().top };
            onOpenArc(openArc === arc.id ? null : arc.id);
          }}
          onSet={onSet}
          onSetAll={onSetAll}
          onOpenBooks={onOpenBooks}
        />
      ))}
    </div>
  );
}
