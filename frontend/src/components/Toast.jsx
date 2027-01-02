import { useContext, useEffect, useRef, useState } from "react";
import { Snail } from "../art/marks";
import { Leaving, prefersReducedMotion, useHeldPage } from "../hooks";
import Glass from "./Glass";
import Linger from "./Linger";

const DRAG_SLOP = 6; // how far a finger moves before it's pulling the message
const FAR = 28; // how far down is far enough to put it away, in pixels
const FAST = 0.35; // or how fast, in pixels per millisecond

// The snail trembles again for every message after the first.
const RING = [{ rotate: "0deg" }, { rotate: "-1.5deg", offset: 0.25 }, { rotate: "1.5deg", offset: 0.5 }, { rotate: "-0.7deg", offset: 0.75 }, { rotate: "0deg" }];

function Message({ call, onAnswer, onClose }) {
  const pane = useRef(null);
  const drag = useRef(null);
  const rang = useRef(call.id);
  const [pulled, setPulled] = useState(null); // how far down it's held
  const leaving = useContext(Leaving);
  useHeldPage(pane, () => drag.current?.moved);

  useEffect(() => {
    if (rang.current === call.id) return;
    rang.current = call.id;
    if (!prefersReducedMotion()) pane.current.animate?.(RING, { duration: 320, easing: "ease-out" });
  }, [call.id]);

  function onPointerDown({ button, pointerId, clientY, timeStamp }) {
    drag.current = button === 0 ? { id: pointerId, start: clientY, y: clientY, at: timeStamp, speed: 0, moved: false } : null;
  }

  function onPointerMove({ pointerId, clientY, timeStamp }) {
    const g = drag.current;
    if (g?.id !== pointerId || g.done) return;
    if (!g.moved && Math.abs(clientY - g.start) < DRAG_SLOP) return;
    if (!g.moved) pane.current.setPointerCapture(pointerId);
    g.moved = true;
    g.speed = (clientY - g.y) / Math.max(1, timeStamp - g.at);
    [g.y, g.at] = [clientY, timeStamp];
    const down = clientY - g.start;
    setPulled(down > 0 ? down : down / 6);
  }

  function onPointerEnd({ type, pointerId, timeStamp }) {
    const g = drag.current;
    if (g?.id !== pointerId || g.done) return;
    g.done = true;
    setPulled(null);
    const fast = g.speed > FAST && timeStamp - g.at < 80;
    if (g.moved && type === "pointerup" && (g.y - g.start > FAR || fast)) onClose();
  }

  return (
    <div
      ref={pane}
      className={`toast ${pulled === null ? "" : "toast-held"} ${leaving ? "toast-leaving" : ""}`}
      style={pulled === null ? undefined : { translate: `0 ${pulled}px` }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <Glass />
      <span className="toast-snail"><Snail /></span>
      <p>{call.text}</p>
      {call.action && (
        <button
          type="button"
          className="button button-red"
          // Pulling the message by its button isn't a click on it. A click from
          // the keyboard has no pointer behind it (detail 0).
          onClick={(event) => (!drag.current?.moved || event.detail === 0) && onAnswer()}
        >
          {call.action}
        </button>
      )}
    </div>
  );
}

// A call on the Den Den Mushi: what just happened, and a way to answer it. Pull
// it down to put it away. A new message takes over the one that's there.
export default function Toast({ call, onAnswer, onClose }) {
  return (
    <div className="toast-line" role="status">
      <Linger ms={280}>{call && <Message call={call} onAnswer={onAnswer} onClose={onClose} />}</Linger>
    </div>
  );
}
