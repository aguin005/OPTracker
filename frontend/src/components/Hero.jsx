import { useEffect, useState } from "react";
import { JollyShape } from "../art/JollyRoger";
import { Berry } from "../art/marks";
import { TOTAL_EPISODES, arcOf, count } from "../data";
import { useGlide } from "../hooks";
import Cloth from "./Cloth";
import Ring from "./Ring";
import Scenery from "./Scenery";

// How long the entrance takes, a little over its last step in index.css.
const ARRIVAL_MS = 1300;

// The first screen, and on a computer the left half of every screen: Luffy's
// flag flying over the sea of the arc you're in, the ring of episodes around
// its skull, and your next episode on the water. Move the marker to another arc
// and the sea and the island change with it.
export default function Hero({ seen, next, place, rank, bounty, complete, onMark, onOpenArc, onPlace, onOpen }) {
  const [dragged, setDragged] = useState(null); // where a held marker is, or null
  const [laughs, setLaughs] = useState(0);
  const [arriving, setArriving] = useState(true); // the entrance, once per visit
  const shownBounty = useGlide(bounty, { duration: 700 });
  const spot = dragged ?? place;
  const { arc, episode, allClear } = next;

  useEffect(() => {
    const timer = setTimeout(() => setArriving(false), ARRIVAL_MS);
    return () => clearTimeout(timer);
  }, []);

  function mark() {
    setLaughs(laughs + 1);
    onMark(episode);
  }

  let numeral = episode ?? TOTAL_EPISODES;
  let label = allClear ? "Caught up with" : "Next episode";
  let there = arc;
  let where = arc.short;
  if (spot !== null) {
    numeral = spot;
    label = "Watched up to";
    there = arcOf(Math.max(spot, 1));
    where = spot ? there.short : "The very start";
  }

  // Once you've marked one, every number that comes up pushes the last one out.
  const [rolled, setRolled] = useState({ now: numeral, was: null, held: spot !== null });
  if (rolled.now !== numeral || rolled.held !== (spot !== null)) {
    setRolled({ now: numeral, was: spot === null && laughs && rolled.now !== numeral ? rolled.now : null, held: spot !== null });
  }

  return (
    <header className={`hero ${arriving ? "hero-arriving" : ""}`} data-arc={there.id}>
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
        <Cloth />
      </div>

      <Scenery arcId={there.id} />

      <div className="deck">
        <div className="up-next" style={{ "--digits": Math.max(3, String(numeral).length) }}>
          <p className="numeral" style={{ "--way": rolled.was > numeral ? -1 : 1 }}>
            {rolled.was !== null && <span key={`was ${rolled.was}`} className="numeral-old" data-was={rolled.was} aria-hidden="true" />}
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
          <button type="button" className="button" onClick={() => onPlace(null)}>Set your place</button>
        </div>
      </div>
    </header>
  );
}
