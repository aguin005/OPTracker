import { colourMask } from "../art";

// An arc's picture: the black and white print, with the colour one over it in
// the slices that belong to watched episodes.
export default function Print({ art, arc, seen, focus, className = "", lazy = true }) {
  const loading = lazy ? "lazy" : "eager";
  const style = focus ? { objectPosition: focus } : undefined;
  return (
    <span className={`print ${className}`} aria-hidden="true">
      <img src={art.mono} alt="" loading={loading} draggable="false" style={style} />
      {seen.length > 0 && <img src={art.colour} alt="" loading={loading} draggable="false" style={{ ...style, ...colourMask(arc, seen) }} />}
    </span>
  );
}
