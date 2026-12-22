// A full-width row that is its own progress bar: a straw-yellow bone that grows
// as you watch, from its first two knobs to the whole width of the row.
export default function Bar({ fill, children }) {
  return (
    <span className="bar">
      {fill > 0 && <span className="bar-fill" style={{ "--fill": fill }} />}
      {children}
    </span>
  );
}
