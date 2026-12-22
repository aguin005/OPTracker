import { useRef, useState } from "react";
import { PlaceShape } from "../art/marks";
import { TOTAL_EPISODES } from "../data";
import { useGlide } from "../hooks";
import { CENTRE, END, SEGMENTS, START, angleAt, arcPath, episodesBefore, pointAt, watchedRuns } from "../ring";

// Every episode, wrapped around the flag. Watched ones are straw yellow, each
// arc opens when you click its stretch, and a little Jolly Roger sits on your
// next episode. Drag it to say where you're up to: `onDrag` hears every step,
// and `onDrop` hears the last one, or null if it was only tapped.
export default function Ring({ seen, next, place, onOpenArc, onDrag, onDrop }) {
  const marker = useRef(null);
  const [dragging, setDragging] = useState(false);
  const drawn = useGlide(END, { from: START, duration: 1100 });
  const here = place ?? (next.episode ?? TOTAL_EPISODES + 1) - 1;
  const angle = useGlide(angleAt(here + 1), { from: START, duration: dragging ? 0 : 1100 });
  const spot = pointAt(angle);

  function placeUnder(event) {
    const box = marker.current.ownerSVGElement;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(box.getScreenCTM().inverse());
    return episodesBefore((Math.atan2(point.y - CENTRE.y, point.x - CENTRE.x) * 180) / Math.PI);
  }

  function pickUp(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    marker.current.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function letGo(event) {
    if (!dragging) return;
    setDragging(false);
    if (event.type === "pointerup") onDrop(place);
    else onDrag(null);
  }

  return (
    <>
      <g fill="none">
        {SEGMENTS.map((segment) => {
          const { arc, from, to } = segment;
          return (
            <g key={arc.id} className="ring-arc" onClick={() => onOpenArc(arc.id)}>
              <title>{`${arc.name}: ${seen[arc.id].length} of ${arc.episodes}`}</title>
              <path className="ring-hit" d={arcPath(from, to)} />
              <path className="ring-track" d={arcPath(from, to)} />
              {watchedRuns(segment, seen[arc.id]).map((run) => run.from < drawn && (
                <path key={run.from} className="ring-watched" d={arcPath(run.from, Math.min(run.to, drawn))} />
              ))}
            </g>
          );
        })}
      </g>
      <g
        ref={marker}
        className={`ring-place ${dragging ? "ring-place-held" : ""}`}
        transform={`translate(${spot.x.toFixed(2)} ${spot.y.toFixed(2)})`}
        onPointerDown={pickUp}
        onPointerMove={(event) => dragging && onDrag(placeUnder(event))}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      >
        <circle r="46" fill="transparent" />
        <g className="ring-place-shape"><g transform="scale(0.200) translate(-200 -178)"><PlaceShape /></g></g>
      </g>
    </>
  );
}
