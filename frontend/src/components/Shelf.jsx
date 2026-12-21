import { mural } from "../art";
import { TOTAL_OMNIBUS, omnibusVolumes } from "../data";
import { pop, usePaint } from "../hooks";
import Heading from "./Heading";

// The bookshelf. The 38 spines line up into one long picture, and each volume
// you own puts its strip of it in colour.
export default function Shelf({ owned, onSet }) {
  const onShelf = new Set(owned);
  const { ref, painting, handlers, onKeyClick } = usePaint(
    (n) => onShelf.has(n),
    (n, value, spine) => {
      onSet(n, value);
      pop(spine);
    }
  );

  return (
    <section id="shelf" className="shelf" aria-labelledby="shelf-title">
      <Heading id="shelf-title" kanji="本棚" note={`Tap the omnibus volumes you own. Side by side, all ${TOTAL_OMNIBUS} spines make one picture.`}>
        The bookshelf
      </Heading>
      <div className="shelf-box">
        <div
          ref={ref}
          {...handlers}
          className={`spines ${painting ? "painting" : ""}`}
          style={{ "--mono": `url("${mural.mono}")`, "--colour": `url("${mural.colour}")`, "--total": TOTAL_OMNIBUS }}
        >
          {Array.from({ length: TOTAL_OMNIBUS }, (_, i) => {
            const n = i + 1;
            const volumes = omnibusVolumes(n);
            return (
              <button
                key={n}
                type="button"
                data-n={n}
                className="spine"
                style={{ "--at": `${(i / (TOTAL_OMNIBUS - 1)) * 100}%` }}
                title={`Volumes ${volumes[0]} to ${volumes.at(-1)}`}
                aria-label={`Omnibus ${n}, volumes ${volumes[0]} to ${volumes.at(-1)}`}
                aria-pressed={onShelf.has(n)}
                onClick={onKeyClick}
              >
                <span>{n}</span>
              </button>
            );
          })}
          <span className="spine-gap" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
