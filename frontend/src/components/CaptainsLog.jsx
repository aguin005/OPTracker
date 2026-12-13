import { TOTAL_EPISODES, TOTAL_OMNIBUS } from "../data";
import { useCountUp } from "../hooks";
import { ShipWheel } from "./Scenery";
import { ProgressBar, Reveal } from "./ui";

function Entry({ label, value, total, progress }) {
  const shown = useCountUp(value);
  return (
    <div>
      <p className="log-label">{label}</p>
      <p className="mt-0.5 flex items-baseline gap-2">
        <span className="font-poster text-4xl leading-none text-ink sm:text-5xl">{shown}</span>
        <span className="font-poster text-lg text-sepia">/ {total}</span>
      </p>
      <ProgressBar value={progress} label={label} className="mt-2.5" />
    </div>
  );
}

// The summary as an open logbook: ruled pages stitched down the middle, the
// tallies on the left, and on the right your rank on a red ribbon beside a
// ship's wheel that turns as the voyage goes on. On phones the two pages
// stack into one.
export default function CaptainsLog({ episodesWatched, omnibusCount, overall, rank }) {
  const percent = Math.floor(overall * 100);
  return (
    <Reveal className="logbook">
      <div className="logbook-page logbook-left space-y-6">
        <Entry
          label="Episodes watched"
          value={episodesWatched}
          total={TOTAL_EPISODES}
          progress={episodesWatched / TOTAL_EPISODES}
        />
        <Entry
          label="Omnibus on the shelf"
          value={omnibusCount}
          total={TOTAL_OMNIBUS}
          progress={omnibusCount / TOTAL_OMNIBUS}
        />
      </div>

      <div className="logbook-page logbook-right">
        <div className="flex items-center gap-4 sm:gap-5">
          <ShipWheel turn={overall * 720} className="log-wheel h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
          <div className="min-w-0">
            <p className="log-label">Rank</p>
            <p className="rank-ribbon mt-1 font-poster">{rank.title}</p>
            <p className="mt-2 font-hand text-lg leading-tight text-ink">{percent}% of the voyage</p>
          </div>
        </div>
        <p className="mt-5 text-[0.95rem] leading-snug text-ink/80">
          {rank.next
            ? `Next rank: ${rank.next.title} at ${Math.round(rank.next.at * 100)}%. Every episode and every omnibus counts toward it.`
            : "Every episode and every volume. The whole voyage is yours."}
        </p>
      </div>
    </Reveal>
  );
}
