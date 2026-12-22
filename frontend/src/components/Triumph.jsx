import ArcEmblem from "../art/ArcEmblem";
import Shanks from "../art/Shanks";
import { HatShape, Icon } from "../art/marks";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, count } from "../data";
import Bolts from "./Bolts";
import Dialog from "./Dialog";

// Finishing something big sets off Conqueror's Haki across the whole screen.
export default function Triumph({ kind, arcId, next, onClose }) {
  const arc = ARCS.find(({ id }) => id === arcId);
  const words = {
    arc: {
      title: `${arc?.name} cleared`,
      note: next.allClear ? `That was the last arc. All ${count(TOTAL_EPISODES)} episodes are behind you.` : `All ${arc?.episodes} episodes. Next stop: ${next.arc.name}.`,
    },
    shelf: { title: "The shelf is full", note: `All ${TOTAL_OMNIBUS} omnibus volumes are yours.` },
    voyage: {
      title: "You brought the hat back",
      note: `All ${count(TOTAL_EPISODES)} episodes and all ${TOTAL_OMNIBUS} omnibus volumes. Your bounty matches Shanks's own.`,
    },
  }[kind];

  return (
    <Dialog className={`triumph triumph-${kind}`} labelledBy="triumph-title" onClose={onClose}>
      <div className="triumph-scene">
        {kind === "voyage" ? (
          <svg className="triumph-shanks" viewBox="0 -20 600 680" aria-hidden="true">
            <Bolts x={300} y={280} inner={200} reach={420} width={30} count={13} flashes={11} hold />
            <circle cx="300" cy="280" r="236" fill="#fff" />
            <Shanks />
            <g transform="translate(145.800 -12) scale(4.300)"><HatShape /></g>
          </svg>
        ) : (
          <>
            <svg className="triumph-bolts" viewBox="-100 -100 200 200" aria-hidden="true">
              <Bolts x={0} y={0} inner={70} reach={420} width={30} count={13} flashes={11} hold />
            </svg>
            {arc ? <ArcEmblem id={arc.id} /> : <span className="emblem triumph-books"><Icon name="books" /></span>}
          </>
        )}
      </div>
      <div className="triumph-words">
        <h2 id="triumph-title">{words.title}</h2>
        <p>{words.note}</p>
        <button type="button" className="button button-gold" data-start onClick={onClose}>Sail on</button>
      </div>
    </Dialog>
  );
}
