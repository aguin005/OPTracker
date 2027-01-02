import { useEffect, useRef, useState } from "react";

// A gesture can't be seen, so each one shows itself once: it moves a little by
// itself, with a line of words on the water. That's over for good when you've
// used it or seen it. It's kept apart from your progress, and isn't in a backup.
const STORAGE_KEY = "op-tracker-hints";
const ALL = ["pull", "lift", "sail"];

const QUIET_MS = 2600; // nothing has been touched for this long
const SEEN_MS = 2400; // and this is enough to have seen it

function known() {
  const list = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
  return Array.isArray(list) ? list : [];
}

// Where nothing can be kept they would come back every time, so there are none.
function hintsLeft() {
  try {
    const seen = known();
    return ALL.filter((id) => !seen.includes(id));
  } catch {
    return [];
  }
}

export function learn(id) {
  try {
    const seen = known();
    if (!seen.includes(id)) window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen, id]));
  } catch {
    // It only means that there are no hints.
  }
}

// The hint to show now, or null. There's one at most each time the app is open,
// it only comes when nothing is going on, and any touch or key puts it away.
// `able` is which of the gestures there are at the moment.
export function useHint(calm, able) {
  const [hint, setHint] = useState(null);
  const given = useRef(false);
  const choices = able.join();
  if (hint && !calm) setHint(null);

  useEffect(() => {
    if (!calm || hint || given.current) return undefined;
    let timer;
    function wait() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const id = hintsLeft().find((left) => choices.split(",").includes(left));
        given.current = true;
        if (id) setHint({ id });
      }, QUIET_MS);
    }
    wait();
    window.addEventListener("pointerdown", wait, true);
    window.addEventListener("keydown", wait, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", wait, true);
      window.removeEventListener("keydown", wait, true);
    };
  }, [calm, hint, choices]);

  useEffect(() => {
    if (!hint) return undefined;
    const seen = setTimeout(() => learn(hint.id), SEEN_MS);
    const putAway = () => setHint(null);
    window.addEventListener("pointerdown", putAway, true);
    window.addEventListener("keydown", putAway, true);
    return () => {
      clearTimeout(seen);
      window.removeEventListener("pointerdown", putAway, true);
      window.removeEventListener("keydown", putAway, true);
    };
  }, [hint]);

  return hint?.id ?? null;
}
