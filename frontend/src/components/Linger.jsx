import { useEffect, useState } from "react";
import { Leaving, useReducedMotion } from "../hooks";

// Keeps what's inside on the page for `ms` after it's gone, exactly as it was,
// so that it can leave the screen instead of vanishing from it. Whatever is in
// there can tell from `Leaving`. With reduced motion it's gone at once.
export default function Linger({ ms, children }) {
  const still = useReducedMotion();
  const [kept, setKept] = useState(children);
  if (children && children !== kept) setKept(children);

  useEffect(() => {
    if (children || !kept) return undefined;
    const timer = setTimeout(() => setKept(null), still ? 0 : ms);
    return () => clearTimeout(timer);
  }, [children, kept, still, ms]);

  return <Leaving.Provider value={!children}>{children || (still ? null : kept)}</Leaving.Provider>;
}
