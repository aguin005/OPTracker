import { useState } from "react";
import { JollyShape } from "../art/JollyRoger";
import { Berry } from "../art/marks";
import { TOTAL_EPISODES, arcOf, count } from "../data";
import { useGlide } from "../hooks";
import Ring from "./Ring";
import Waves from "./Waves";

// The first screen, and on a computer the left half of every screen: Luffy's
// flag flying at the top, the ring of episodes around its skull, and your next
// episode below.
export default function Hero({ seen, next, place, rank, bounty, complete, onMark, onOpenArc, onPlace, onOpen }) {
  const [dragged, setDragged] = useState(null); // where a held marker is, or null
  const [laughs, setLaughs] = useState(0);
  const shownBounty = useGlide(bounty, { duration: 700 });
  const spot = dragged ?? place;
  const { arc, episode, allClear } = next;

  function mark() {
    setLaughs(laughs + 1);
    onMark(episode);
  }

  let numeral = episode ?? TOTAL_EPISODES;
  let label = allClear ? "Caught up with" : "Next episode";
  let where = arc.short;
  if (spot !== null) {
    numeral = spot;
    label = "Watched up to";
    where = arcOf(spot)?.short ?? "The very start";
  }

  return (
    <header className="hero">
      <div className="hero-flag">
        <h1 className="name">One Piece Tracker</h1>
        <svg className="scene" viewBox="-20 0 640 540" aria-hidden="true">
          <g transform="translate(90 68) scale(1.05)"><JollyShape laugh={laughs} /></g>
          <Ring
            seen={seen}
            next={next}
            place={spot}
            onOpenArc={onOpenArc}
            onDrag={setDragged}
            onDrop={(last) => {
              setDragged(null);
              onPlace(last);
            }}
          />
        </svg>
        <Waves />
      </div>

      <div className="deck">
        <div className="up-next" style={{ "--digits": Math.max(3, String(numeral).length) }}>
          <p className="numeral">
            <span key={numeral} className={laughs && spot === null ? "numeral-new" : ""}>{numeral}</span>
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
          <button type="button" className="button button-red" onClick={mark}>Mark watched</button>
        )}

        <div className="deck-foot">
          <button type="button" className="rank-link" onClick={() => onOpen("flag")}>
            <span>{rank.title}</span>
            <b><Berry />{count(Math.round(shownBounty / 100000) * 100000)}</b>
          </button>
          <button type="button" className="link" onClick={() => onPlace(null)}>Set your place</button>
        </div>
      </div>
    </header>
  );
}
