import { memo } from "react";
import { ISLANDS } from "../art/islands";
import { ARCS } from "../data";

// A row of wave crests, wide enough to drift sideways without running out.
const crests = (y) => `M-160 ${y}${"q20 15 40 0".repeat(56)}V200H-160Z`;

const Crests = () => (
  <svg className="crests" viewBox="0 0 1800 40" preserveAspectRatio="xMidYMin slice">
    <path className="crest-back" d={crests(4)} />
    <path className="crest-front" d={crests(20)} />
  </svg>
);

const Island = ({ arcId, ...rest }) => (
  <svg className="island" viewBox="0 0 600 120" preserveAspectRatio="xMidYMax meet" {...rest}>{ISLANDS[arcId]}</svg>
);

// Where an arc takes place: its island on the horizon, with the sea in front.
// `data-arc` picks the colours (see "Twelve seas" in index.css).
export default function Scenery({ arcId }) {
  return (
    <div className="scenery" data-arc={arcId} aria-hidden="true">
      <Island key={arcId} arcId={arcId} />
      <Crests />
    </div>
  );
}

// All twelve of them next to each other, for sailing along (see sail.js, which
// puts them in their places). When the sea changes without sailing there, the
// new island comes up out of it: `risen` is which one did last, and `times` is
// how many have.
export const Seas = memo(function Seas({ arcId, risen, times }) {
  return (
    <div className="scenery" data-arc={arcId} aria-hidden="true">
      {ARCS.map(({ id }) => <Island key={id === risen ? `${id} ${times}` : id} arcId={id} data-arc={id} />)}
      <Crests />
    </div>
  );
});
