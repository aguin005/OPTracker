// A full-width row that is its own progress bar. The contents are drawn twice,
// once dark on light and once light on red, and the red copy is cut off at the
// same slant as Shanks's scars.
export default function Bar({ fill, children }) {
  return (
    <span className="bar" style={{ "--fill": fill }}>
      <span className="bar-face">{children}</span>
      <span className="bar-face bar-filled" aria-hidden="true">{children}</span>
    </span>
  );
}
