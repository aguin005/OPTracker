import { useEffect } from "react";
import JollyRoger from "../art/JollyRoger";
import { ARCS, range, volumesIn } from "../data";
import { usePaint } from "../hooks";

// The 38 omnibus volumes, standing on the shelf by arc, each under that arc's
// flag. They're labelled like the real covers, with the three manga volumes
// inside, 1-2-3 then 4-5-6, on a paper band in the colour of the arc's sea. An
// empty slot waits for each one you don't have.
export default function Books({ owned, jump, onSet }) {
  const onShelf = new Set(owned);
  const { ref, handlers, onKeyClick } = usePaint((n) => onShelf.has(n), onSet);

  // Coming from an arc, its own shelf is on screen.
  useEffect(() => {
    if (jump?.shelf) ref.current.querySelector(`.shelf[data-arc="${jump.shelf}"]`).scrollIntoView({ block: "center" });
  }, [jump, ref]);

  return (
    <div ref={ref} {...handlers} className="shelves">
      {ARCS.map((arc) => {
        const [first, last] = arc.omnibus;
        const [from, to] = volumesIn(first, last);
        return (
          <section key={arc.id} className="shelf" data-arc={arc.id} aria-labelledby={`shelf-${arc.id}`}>
            <div className="shelf-books">
              {range(first, last).map((n) => {
                const [a, b] = volumesIn(n);
                const label = range(a, b).join("-");
                return (
                  <button
                    key={n}
                    type="button"
                    data-n={n}
                    className="book"
                    title={`Omnibus ${n}`}
                    aria-label={`Omnibus ${n}, volumes ${a} to ${b}`}
                    aria-pressed={onShelf.has(n)}
                    onClick={onKeyClick}
                  >
                    <span className="book-cover">
                      <JollyRoger className="emblem" hat={arc.id} ink={14} />
                      <span className="book-label" style={{ "--digits": label.length - 2 }}>{label}</span>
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
