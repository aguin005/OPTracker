import { Snail } from "../art/marks";
import Glass from "./Glass";

// A call on the Den Den Mushi: what just happened, and a way to answer it.
export default function Toast({ call, onAnswer }) {
  return (
    <div className="toast-line" role="status">
      {call && (
        <div key={call.id} className="toast">
          <Glass />
          <span className="toast-snail"><Snail /></span>
          <p>{call.text}</p>
          {call.action && <button type="button" className="button button-red" onClick={onAnswer}>{call.action}</button>}
        </div>
      )}
    </div>
  );
}
