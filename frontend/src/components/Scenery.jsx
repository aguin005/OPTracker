import { ISLANDS } from "../art/islands";

// A row of wave crests, wide enough to drift sideways without running out.
const crests = (y) => `M-160 ${y}${"q20 15 40 0".repeat(56)}V200H-160Z`;

// Where an arc takes place: its island on the horizon, with the sea in front.
// `data-arc` picks the colours (see "Twelve seas" in index.css).
export default function Scenery({ arcId }) {
  return (
    <div className="scenery" data-arc={arcId} aria-hidden="true">
      <svg key={arcId} className="island" viewBox="0 0 600 120" preserveAspectRatio="xMidYMax meet">{ISLANDS[arcId]}</svg>
      <svg className="crests" viewBox="0 0 1800 40" preserveAspectRatio="xMidYMin slice">
        <path className="crest-back" d={crests(4)} />
        <path className="crest-front" d={crests(20)} />
      </svg>
    </div>
  );
}
