import { useState } from "react";
import { TOTAL_EPISODES, arcOf, count } from "../data";
import Dialog from "./Dialog";

// For anyone who didn't start tracking at episode 1: name the last episode you
// saw, and everything up to it gets marked at once.
export default function CatchUp({ from, onSave, onClose }) {
  const [text, setText] = useState("");
  const last = /^\d+$/.test(text.trim()) ? Number(text) : null;
  const valid = last >= 1 && last <= TOTAL_EPISODES;
  const hint = !text.trim()
    ? "Everything up to and including it gets marked."
    : valid
      ? `That's in ${arcOf(last).name}.`
      : `Enter a number from 1 to ${count(TOTAL_EPISODES)}.`;

  return (
    <Dialog className="catch-up" labelledBy="catch-up-title" onClose={onClose}>
      <form
        className="catch-up-paper"
        onSubmit={(event) => {
          event.preventDefault();
          if (valid) onSave(last);
        }}
      >
        <h2 id="catch-up-title"><label htmlFor="last-episode">Which episode did you watch last?</label></h2>
        <input
          id="last-episode"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          placeholder={String(from ?? 1)}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-describedby="catch-up-hint"
        />
        <p id="catch-up-hint" aria-live="polite">{hint}</p>
        <div className="catch-up-buttons">
          <button type="submit" className="button button-red" disabled={!valid}>{valid && last > 1 ? `Mark 1 to ${count(last)}` : "Mark watched"}</button>
          <button type="button" className="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
