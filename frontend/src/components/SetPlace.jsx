import { useState } from "react";
import { TOTAL_EPISODES, arcOf, plural } from "../data";
import Dialog from "./Dialog";

// "I've watched up to episode 540." Opens empty from a button, or already
// filled in after dragging the marker. `changeFor` says how many episodes a place
// would mark (above zero) or unmark (below zero).
export default function SetPlace({ start, changeFor, onChange, onSave, onClose }) {
  const [text, setText] = useState(start === null ? "" : String(start));
  const parse = (value) => (/^\d{1,4}$/.test(value.trim()) && Number(value) <= TOTAL_EPISODES ? Number(value) : null);
  const last = parse(text);
  const change = last === null ? 0 : changeFor(last);

  let hint = "Everything up to and including it gets marked as watched.";
  if (last !== null) {
    const where = last === 0 ? "That's the very start" : `That's in ${arcOf(last).name}`;
    hint = change > 0 ? `${where}. Marks ${plural(change, "episode")} as watched.`
      : change < 0 ? `${where}. Unmarks the ${plural(-change, "episode")} after it.`
        : `${where}, which is where you are now.`;
  } else if (text.trim()) {
    hint = `Enter a number from 0 to ${TOTAL_EPISODES}.`;
  }

  return (
    <Dialog className="sheet" labelledBy="place-title" onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (change) onSave(last);
        }}
      >
        <h2 id="place-title"><label htmlFor="place">Which episode did you watch last?</label></h2>
        <input
          id="place"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          data-start
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            onChange(parse(event.target.value));
          }}
          aria-describedby="place-hint"
        />
        <p id="place-hint" aria-live="polite">{hint}</p>
        <div className="sheet-buttons">
          <button type="submit" className="button button-red" disabled={!change}>Set my place</button>
          <button type="button" className="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
