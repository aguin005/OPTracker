import { useState } from "react";
import Shanks from "../art/Shanks";
import { Berry, HatShape } from "../art/marks";
import { TOTAL_EPISODES, arcOf, count } from "../data";
import { useGlide } from "../hooks";
import { CENTRE } from "../ring";
import Bolts from "./Bolts";
import Ring from "./Ring";

// The first screen, and on a computer the left half of every screen: Shanks,
// the ring of episodes around him, and your next episode on his cape.
export default function Hero({ seen, next, place, rank, bounty, complete, onMark, onOpenArc, onPlace, onOpen }) {
  const [dragged, setDragged] = useState(null); // where a held hat is, or null
  const [hits, setHits] = useState(0);
  const shownBounty = useGlide(bounty, { duration: 700 });
  const spot = dragged ?? place;
  const { arc, episode, allClear } = next;

  function mark() {
    setHits(hits + 1);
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
      <h1 className="name">One Piece Tracker</h1>

      <svg className="scene" viewBox="-20 0 640 640" aria-hidden="true">
        <circle cx={CENTRE.x} cy={CENTRE.y} r="236" fill="#fff" />
        {hits > 0 && <Bolts key={hits} {...CENTRE} inner={130} reach={110} count={9} />}
        <Shanks />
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
        {allClear && spot === null && (
          <g className="hat-home"><g transform="translate(145.800 -12) scale(4.300)"><HatShape /></g></g>
        )}
      </svg>

      <div className="cape">
        <div className="up-next" style={{ "--digits": Math.max(3, String(numeral).length) }}>
          <p className="numeral">
            <span key={numeral} className={hits && spot === null ? "numeral-new" : ""}>{numeral}</span>
            {hits > 0 && <span key={`cut-${hits}`} className="cuts" aria-hidden="true"><i /><i /><i /></span>}
          </p>
          <p className="up-next-where">
            {label}
            <b>{where}</b>
          </p>
        </div>

        {allClear ? (
          <button type="button" className="button button-gold" onClick={() => onOpen(complete ? "bounty" : "books")}>
            {complete ? "See your bounty" : "Fill your bookshelf"}
          </button>
        ) : (
          <button type="button" className="button button-gold" onClick={mark}>Mark watched</button>
        )}

        <div className="cape-foot">
          <button type="button" className="rank-link" onClick={() => onOpen("bounty")}>
            <span>{rank.title}</span>
            <b><Berry />{count(Math.round(shownBounty / 100000) * 100000)}</b>
          </button>
          <button type="button" className="link" onClick={() => onPlace(null)}>Set your place</button>
        </div>
      </div>
    </header>
  );
}
