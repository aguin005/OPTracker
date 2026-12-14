import { TOTAL_OMNIBUS, omnibusVolumes } from "../data";
import { SHAPES } from "../panels";
import { Cut } from "./manga";
import { JollyRoger } from "./Scenery";

// Books aren't all the same height, so the shelf looks lived in.
const HEIGHTS = [1, 0.94, 0.97, 0.91, 0.99, 0.95, 0.92];

// The omnibus collection as a bookcase drawn in pen. Owned books are inked
// solid with a skull on the spine, missing ones are a dashed outline where
// they'll go.
export default function MangaShelf({ ownedOmnibus, onToggle }) {
  const owned = new Set(ownedOmnibus);

  return (
    <Cut shape={SHAPES.tilted} className="panel bookcase">
      <div className="shelf grid grid-cols-8 gap-x-1.5 px-3 pb-4 pt-6 sm:grid-cols-10 sm:gap-x-2 sm:px-5 md:grid-cols-[repeat(13,minmax(0,1fr))] lg:grid-cols-[repeat(19,minmax(0,1fr))]">
        {Array.from({ length: TOTAL_OMNIBUS }, (_, i) => {
          const number = i + 1;
          const isOwned = owned.has(number);
          const volumes = omnibusVolumes(number);
          return (
            <button
              key={number}
              type="button"
              onClick={(e) => onToggle(number, e.currentTarget)}
              title={`Omnibus ${number}, volumes ${volumes[0]}-${volumes[volumes.length - 1]}`}
              aria-label={`Omnibus ${number}, volumes ${volumes[0]} to ${volumes[volumes.length - 1]}`}
              aria-pressed={isOwned}
              className={`spine ${isOwned ? "spine-owned" : "spine-empty"}`}
              style={{ "--h": HEIGHTS[i % HEIGHTS.length] }}
            >
              <span className="spine-number">{number}</span>
              {isOwned && <JollyRoger size={18} ink="#FAFAF7" paper="#111111" />}
              <span aria-hidden="true" className="spine-volumes">
                {volumes[0]}-{volumes[volumes.length - 1]}
              </span>
            </button>
          );
        })}
      </div>
    </Cut>
  );
}
