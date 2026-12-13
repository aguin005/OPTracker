import { TOTAL_OMNIBUS, omnibusVolumes } from "../data";
import { JollyRoger } from "./Scenery";

// Cloth colors for the books you own, dark enough for paper-colored lettering.
const BOOK_COLORS = ["#A82A24", "#1B5E85", "#8C6410", "#2F5D3A", "#4B3670", "#6E3F1E"];
// Books aren't all the same height, so the shelf looks lived in.
const HEIGHTS = [1, 0.94, 0.97, 0.91, 0.99, 0.95, 0.92];

// The omnibus collection as a bookcase with wooden shelves. Owned books
// stand in colored cloth with a skull on the spine, missing ones are only
// a dashed outline where they'll go.
export default function MangaShelf({ ownedOmnibus, onToggle }) {
  const owned = new Set(ownedOmnibus);

  return (
    <div className="bookcase">
      <div className="shelf grid grid-cols-8 gap-x-1.5 sm:grid-cols-10 sm:gap-x-2 md:grid-cols-[repeat(13,minmax(0,1fr))] lg:grid-cols-[repeat(19,minmax(0,1fr))]">
        {Array.from({ length: TOTAL_OMNIBUS }, (_, i) => {
          const number = i + 1;
          const isOwned = owned.has(number);
          const volumes = omnibusVolumes(number);
          return (
            <button
              key={number}
              type="button"
              onClick={(e) => onToggle(number, e.currentTarget)}
              title={`Omnibus ${number}, Volumes ${volumes.join("-")}`}
              aria-pressed={isOwned}
              className={`spine ${isOwned ? "spine-owned" : "spine-empty"}`}
              style={{ "--book": BOOK_COLORS[i % BOOK_COLORS.length], "--h": HEIGHTS[i % HEIGHTS.length] }}
            >
              <span className="spine-number">{number}</span>
              {isOwned && <JollyRoger size={16} ink="#F6ECD2" paper="#1D1611" />}
              <span className="spine-volumes">{volumes.join("·")}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
