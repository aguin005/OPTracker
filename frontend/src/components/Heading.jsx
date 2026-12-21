// A section's title with its Japanese name lettered beside it.
export default function Heading({ id, kanji, children, note }) {
  return (
    <div className="heading">
      <h2 id={id}>{children}</h2>
      <span className="heading-kanji" lang="ja" aria-hidden="true">{kanji}</span>
      {note && <p>{note}</p>}
    </div>
  );
}
