import { RANKS, TOTAL_EPISODES, TOTAL_OMNIBUS, count } from "../data";
import { useCountUp } from "../hooks";

// The black narration page: how far you've come, told in a sentence, and the
// name the world knows you by, introduced the way the manga introduces people.
export default function Narration({ watched, shelved, overall, rank }) {
  const episodes = useCountUp(watched);
  const volumes = useCountUp(shelved);
  const percent = Math.floor(overall * 100);
  const started = watched + shelved > 0;

  return (
    <section className="narration" aria-label="Your voyage so far">
      <p className="narration-story">
        {started ? (
          <>
            You have sailed <b>{count(episodes)}</b> of {count(TOTAL_EPISODES)} episodes and shelved <b>{volumes}</b> of {TOTAL_OMNIBUS} omnibus
            volumes.
          </>
        ) : (
          <>
            The sea is wide open. <b>{count(TOTAL_EPISODES)}</b> episodes and <b>{TOTAL_OMNIBUS}</b> omnibus volumes lie ahead of you.
          </>
        )}
      </p>
      <div className="rank">
        <p className="rank-kanji" lang="ja" aria-hidden="true">{rank.kanji}</p>
        <div>
          <p className="rank-title">{rank.title}</p>
          <p className="rank-next">
            {rank.next ? `${percent}% of the voyage. ${rank.next.title} at ${rank.next.at * 100}%.` : "The whole voyage, every last volume."}
          </p>
          <div className="rank-track" aria-hidden="true">
            <span style={{ width: `${overall * 100}%` }} />
            {RANKS.slice(1, -1).map(({ at }) => <i key={at} style={{ left: `${at * 100}%` }} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
