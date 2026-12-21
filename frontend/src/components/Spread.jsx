import { arcArt, lettering, mural } from "../art";
import { ARCS, TOTAL_EPISODES, TOTAL_OMNIBUS, count } from "../data";
import Dialog from "./Dialog";

// Finishing something big turns the whole screen into a colour spread: the
// black and white print floods with colour and the sound effect lands on it.
export default function Spread({ kind, arcId, next, onClose }) {
  const arc = ARCS.find(({ id }) => id === arcId);
  const art = arc ? arcArt(arc.id) : mural;
  const words = {
    arc: { title: `${arc?.name} cleared`, note: next.allClear ? "That was the last arc. The whole anime is behind you." : `All ${arc?.episodes} episodes. Next stop: ${next.arc.name}.` },
    shelf: { title: "The shelf is full", note: `All ${TOTAL_OMNIBUS} omnibus volumes, and the picture is complete.` },
    voyage: { title: "King of the Pirates", note: `All ${count(TOTAL_EPISODES)} episodes and all ${TOTAL_OMNIBUS} omnibus volumes.` },
  }[kind];

  return (
    <Dialog className="spread" labelledBy="spread-title" onClose={onClose}>
      <img className="spread-mono" src={art.mono} alt="" />
      <img className="spread-colour" src={art.colour} alt="" />
      <img className="spread-sfx" src={lettering("dodon")} alt="" />
      <div className="spread-words">
        <h2 id="spread-title">{words.title}</h2>
        <p>{words.note}</p>
        <button type="button" className="button button-red" onClick={onClose}>Sail on</button>
      </div>
    </Dialog>
  );
}
