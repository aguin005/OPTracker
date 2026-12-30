import JollyRoger from "../art/JollyRoger";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, count } from "../data";
import Cloth from "./Cloth";
import Dialog from "./Dialog";
import Scenery from "./Scenery";

// Finishing something big raises a flag over the sea: the arc's own, or Luffy's.
export default function Triumph({ kind, arcId, next, onClose }) {
  const arc = ARCS.find(({ id }) => id === arcId);
  const words = {
    arc: {
      title: `${arc?.name} cleared`,
      note: next.allClear ? `That was the last arc. All ${count(TOTAL_EPISODES)} episodes are behind you.` : `All ${arc?.episodes} episodes. Next stop: ${next.arc.name}.`,
    },
    shelf: { title: "The shelf is full", note: `All ${TOTAL_OMNIBUS} omnibus volumes are yours.` },
    voyage: {
      title: "You drew Luffy's flag",
      note: `All ${count(TOTAL_EPISODES)} episodes and all ${TOTAL_OMNIBUS} omnibus volumes. The straw hat is on, King of the Pirates.`,
    },
  }[kind];
  const sea = arc?.id ?? next.arc.id;

  return (
    <Dialog className="triumph" labelledBy="triumph-title" onClose={onClose}>
      <div className="triumph-flag">
        <JollyRoger hat={arc?.id} laugh={1} />
        <Cloth />
      </div>
      <Scenery arcId={sea} />
      <div className="triumph-words" data-arc={sea}>
        <h2 id="triumph-title">{words.title}</h2>
        <p>{words.note}</p>
        <button type="button" className="button button-red" data-start onClick={onClose}>Sail on</button>
      </div>
    </Dialog>
  );
}
