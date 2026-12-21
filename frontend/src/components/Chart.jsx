import { islandArt, shipMarker } from "../art";
import { ARCS } from "../data";
import { useMediaQuery } from "../hooks";
import Heading from "./Heading";
import Print from "./Print";

// Where each island sits, on a wide chart and on a phone's. The first point
// is the harbour the route starts from.
const WIDE = {
  size: [1200, 600],
  harbour: [30, 300],
  stops: [[130, 170], [318, 226], [506, 150], [696, 222], [884, 152], [1070, 236], [1074, 460], [884, 414], [696, 476], [506, 410], [318, 474], [128, 430]],
};
const TALL = {
  size: [390, 800],
  harbour: [-20, 60],
  stops: [[70, 112], [196, 86], [322, 124], [322, 316], [196, 284], [70, 312], [70, 506], [196, 478], [322, 512], [322, 706], [196, 676], [70, 704]],
};

// A smooth curve through every stop, as one piece per leg of the voyage.
function legs([start, ...stops]) {
  const all = [start, ...stops];
  return stops.map((to, i) => {
    const from = all[i];
    const before = all[i - 1] ?? from;
    const after = all[i + 2] ?? to;
    const c1 = [from[0] + (to[0] - before[0]) / 5, from[1] + (to[1] - before[1]) / 5];
    const c2 = [to[0] - (after[0] - from[0]) / 5, to[1] - (after[1] - from[1]) / 5];
    const mid = [0, 1].map((k) => (from[k] + 3 * c1[k] + 3 * c2[k] + to[k]) / 8);
    return { d: `C${c1} ${c2} ${to}`, mid, flip: to[0] < from[0] - 20 };
  });
}

// The sea chart. Islands start as pen drawings on a blue sea and colour in as
// you watch, with the ship waiting on the way to your next stop.
export default function Chart({ seen, next, onOpenArc }) {
  const { size, harbour, stops } = useMediaQuery("(min-width: 700px)") ? WIDE : TALL;
  const route = legs([harbour, ...stops]);
  const here = route[next.index];
  const line = (n) => `M${harbour}${route.slice(0, n).map((leg) => leg.d).join("")}`;
  const place = ([x, y]) => ({ left: `${(x / size[0]) * 100}%`, top: `${(y / size[1]) * 100}%` });

  return (
    <section id="voyage" className="chart" aria-labelledby="voyage-title">
      <div className="chart-sheet">
        <Heading id="voyage-title" kanji="航海図" note={next.allClear ? "Every island colored in." : `Next stop: ${next.arc.name}.`}>
          The voyage
        </Heading>
        <div className="chart-map" style={{ aspectRatio: `${size[0]} / ${size[1]}` }}>
          <svg viewBox={`0 0 ${size[0]} ${size[1]}`} aria-hidden="true">
            <path className="route" d={line(stops.length)} />
            <path className="route-sailed" d={line(next.allClear ? stops.length : next.index)} />
          </svg>
          <ol>
            {ARCS.map((arc, i) => (
              <li key={arc.id} style={place(stops[i])}>
                <button type="button" className="island" onClick={() => onOpenArc(arc.id)} aria-label={`${arc.name}, ${seen[arc.id].length} of ${arc.episodes} episodes watched`}>
                  <Print art={islandArt(arc.id)} arc={arc} seen={seen[arc.id]} />
                  <span className="island-name">{arc.short}</span>
                </button>
              </li>
            ))}
          </ol>
          <span className="chart-ship" style={place(here.mid)} aria-hidden="true">
            <img src={shipMarker} alt="" className={here.flip ? "chart-ship-flip" : ""} loading="lazy" draggable="false" />
          </span>
        </div>
      </div>
    </section>
  );
}
