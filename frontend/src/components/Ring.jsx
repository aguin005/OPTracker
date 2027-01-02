import { useRef, useState } from "react";
import { PlaceShape } from "../art/marks";
import { TOTAL_EPISODES } from "../data";
import { useGlide, useHeldPage } from "../hooks";
import { CENTRE, END, SEGMENTS, START, angleAt, arcPath, cutRuns, episodesBefore, pointAt, watchedRuns } from "../ring";

// Every episode, wrapped around the flag. Watched ones are straw yellow, each
// arc opens when you click its stretch, and a little Jolly Roger sits on your
// next episode. Drag it to say where you're up to: `onDrag` hears every step,
// and `onDrop` hears the last one, or null if it was only tapped. `quick` is for
// while it follows a finger that's somewhere else.
export default function Ring({ seen, next, place, quick, hands, onOpenArc, onDrag, onDrop }) {
  const marker = useRef(null);
  const [dragging, setDragging] = useState(false);
  useHeldPage(marker, () => true);
  const drawn = useGlide(END, { from: START, duration: 1100 });
  const here = place ?? (next.episode ?? TOTAL_EPISODES + 1) - 1;
  const angle = useGlide(angleAt(here + 1), { from: START, duration: dragging ? 0 : quick ? 160 : 1100 });
  const spot = pointAt(angle);

  // When your place moves, the yellow runs on to it along the ring, or back.
  // What it has passed is as it is now, and what's still ahead as it was.
  const goal = angleAt(next.episode ?? TOTAL_EPISODES + 1);
  const front = useGlide(goal, { duration: 700 });
  const [change, setChange] = useState({ seen, goal, was: seen, forward: true });
  if (change.seen !== seen) setChange({ seen, goal, was: change.seen, forward: goal >= change.goal });
  function yellow(segment) {
    const now = watchedRuns(segment, seen[segment.arc.id]);
    if (front === goal) return cutRuns(now, START, drawn);
    const was = watchedRuns(segment, change.was[segment.arc.id]);
    const [before, after] = change.forward ? [now, was] : [was, now];
    return [...cutRuns(before, START, front), ...cutRuns(after, front, END)];
  }

  function placeUnder(event) {
    const box = marker.current.ownerSVGElement;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(box.getScreenCTM().inverse());
    return episodesBefore((Math.atan2(point.y - CENTRE.y, point.x - CENTRE.x) * 180) / Math.PI);
  }

  function pickUp(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    if (!hands.take("marker")) return;
    marker.current.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function letGo(event) {
    if (!dragging) return;
    hands.free("marker");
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
              {yellow(segment).map((run) => <path key={run.from} className="ring-watched" d={arcPath(run.from, run.to)} />)}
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
