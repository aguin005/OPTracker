import JollyRoger from "../art/JollyRoger";
import { ARCS, range, volumesIn } from "../data";
import { usePaint } from "../hooks";

// The 38 omnibus volumes, standing on the shelf by arc, each under that
// arc's flag. An empty slot waits
// for each one you don't have yet.
export default function Books({ owned, onSet }) {
  const onShelf = new Set(owned);
  const { ref, handlers, onKeyClick } = usePaint((n) => onShelf.has(n), onSet);

  return (
    <div ref={ref} {...handlers} className="shelves">
      {ARCS.map((arc) => {
        const [first, last] = arc.omnibus;
        const [from, to] = volumesIn(first, last);
        return (
          <section key={arc.id} className="shelf" aria-labelledby={`shelf-${arc.id}`}>
            <div className="shelf-books">
              {range(first, last).map((n) => {
                const [a, b] = volumesIn(n);
                return (
                  <button
                    key={n}
                    type="button"
                    data-n={n}
                    className="book"
                    title={`Volumes ${a} to ${b}`}
                    aria-label={`Omnibus ${n}, volumes ${a} to ${b}`}
                    aria-pressed={onShelf.has(n)}
                    onClick={onKeyClick}
                  >
                    <span className="book-cover">
                      <JollyRoger className="emblem" hat={arc.id} ink={14} />
                      <span>{n}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <h3 id={`shelf-${arc.id}`}>{arc.short}</h3>
            <p>Volumes {from} to {to}</p>
          </section>
        );
      })}
    </div>
  );
}
