import { ARCS, arcNumber } from "../data";
import { useTilt } from "../hooks";
import { tornEdge } from "../shapes";
import { ImpactBurst, SpeedLines } from "./Scenery";
import { ProgressBar, Reveal } from "./ui";

// Each poster leans its own way on the board, and has its own torn edges.
const LEANS = [-2.2, 1.6, -1.1, 2, -1.7, 1.1, 2.3, -1.4];
const EDGES = [1, 2, 3, 4].map((seed) => tornEdge(seed, 1.5));

// One arc as a poster pinned to the board: its number on a strip in the
// arc's color, a picture of its mood with an impact burst behind the icon, the
// name in western slab lettering, and the episode tally in heavy type.
function ArcPoster({ arc, index, watched, onOpen }) {
  const tilt = useTilt();
  const Icon = arc.icon;
  const cleared = watched >= arc.episodes;
  const { mood } = arc;

  return (
    <Reveal as="li" delay={(index % 4) * 70}>
      <button
        type="button"
        id={`arc-${arc.id}`}
        onClick={() => onOpen(arc.id)}
        aria-label={`Arc ${index + 1}, ${arc.name}: ${watched} of ${arc.episodes} episodes watched${cleared ? ", cleared" : ""}${
          arc.current ? ", airing now" : ""
        }`}
        className="poster-card tilt"
        style={{ "--lean": `${LEANS[index % LEANS.length]}deg` }}
        {...tilt}
      >
        <span aria-hidden="true" className="poster-pin" />
        <span className="poster-sheet block" style={{ clipPath: EDGES[index % EDGES.length] }}>
          <span className="poster-head block" style={{ background: mood.deep }}>
            Arc {arcNumber(index)}
          </span>
          <span className="poster-art block" style={{ background: mood.sky }}>
            <span aria-hidden="true" className="poster-tone absolute inset-0" />
            <SpeedLines color="#FFFFFF" className="absolute inset-0 h-full w-full opacity-60" />
            <svg viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[30%] w-full">
              <path d="M0 9 Q12 3 25 9 T50 9 T75 9 T100 9 V30 H0 Z" fill={mood.deep} stroke="#1D1611" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            <ImpactBurst
              fill={mood.glow}
              seed={index + 2}
              className="poster-burst absolute left-1/2 top-[46%] w-[64%] -translate-x-1/2 -translate-y-1/2"
            />
            <span aria-hidden="true" className="absolute left-1/2 top-[46%] h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2">
              <Icon className="absolute inset-0 h-full w-full text-parchment-light" strokeWidth={6} />
              <Icon className="absolute inset-0 h-full w-full text-ink" strokeWidth={2.6} />
            </span>
            {arc.current && (
              <span aria-hidden="true" className="poster-airing">
                <span className="airing-dot motion-loop" />
                Airing
              </span>
            )}
            {cleared && (
              <span aria-hidden="true" className="poster-stamp ink-stamp">
                Cleared
              </span>
            )}
          </span>
          <span aria-hidden="true" className="poster-name">
            {arc.name}
          </span>
          <span aria-hidden="true" className="poster-count">
            <b>{watched}</b>
            <span>/ {arc.episodes}</span>
          </span>
          <ProgressBar value={watched / arc.episodes} label={`${arc.name} progress`} color={mood.deep} className="mt-1.5" />
        </span>
      </button>
    </Reveal>
  );
}

// Every arc as a poster nailed to a wooden notice board. Tapping one opens
// its page of episodes.
export default function ArcBoard({ watchedByArc, onOpenArc }) {
  return (
    <div className="plank-board">
      <ol className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4">
        {ARCS.map((arc, index) => (
          <ArcPoster
            key={arc.id}
            arc={arc}
            index={index}
            watched={watchedByArc[arc.id]?.length ?? 0}
            onOpen={onOpenArc}
          />
        ))}
      </ol>
    </div>
  );
}
