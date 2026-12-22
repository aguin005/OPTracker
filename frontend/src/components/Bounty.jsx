import { Berry, Hat } from "../art/marks";
import { RANKS, SHANKS_BOUNTY, TOTAL_EPISODES, TOTAL_OMNIBUS, bountyFor, count } from "../data";
import Bar from "./Bar";

const millions = (berries) => count(Math.round(berries / 100000) / 10);

// What you're worth: your bounty, the five ranks on the way to Shanks's, and
// everything to do with your saved progress.
export default function Bounty({ overall, rank, bounty, onSetPlace, onExport, onImport, onStartOver }) {
  return (
    <>
      <div className="bounty">
        <p className="bounty-number"><Berry />{count(bounty)}</p>
        <p>
          Every episode adds {millions(SHANKS_BOUNTY / 2 / TOTAL_EPISODES)} million berries and every omnibus
          adds {millions(SHANKS_BOUNTY / 2 / TOTAL_OMNIBUS)} million. Finish both and your bounty matches the one on
          Shanks: {count(SHANKS_BOUNTY)}.
        </p>
      </div>

      <ol className="bars ranks" aria-label="Pirate ranks">
        {RANKS.map(({ at, title }, i) => {
          const end = RANKS[i + 1]?.at ?? at;
          const fill = overall < at ? 0 : end > at ? Math.min(1, (overall - at) / (end - at)) : 1;
          return (
            <li key={title} aria-current={title === rank.title ? "step" : undefined}>
              <Bar fill={fill}>
                <span className="bar-name">{title}</span>
                {title === rank.title && <Hat className="rank-hat" />}
                <span className="bar-note">{at ? count(bountyFor(at)) : "Everyone starts here"}</span>
              </Bar>
            </li>
          );
        })}
      </ol>

      <section className="saved" aria-labelledby="saved-title">
        <h3 id="saved-title">Your saved progress</h3>
        <p>It lives in this browser, on this device. Export a backup to keep a copy or move it somewhere else.</p>
        <div className="saved-tools">
          <button type="button" className="button" onClick={onExport}>Export backup</button>
          <button type="button" className="button" onClick={onImport}>Import backup</button>
          <button type="button" className="button" onClick={onSetPlace}>Set your place</button>
          <button type="button" className="button button-quiet" onClick={onStartOver}>Start over</button>
        </div>
        <p className="small-print">
          Unofficial fan-made tracker. One Piece is created by Eiichiro Oda and published by Shueisha, and the anime is
          produced by Toei Animation. The drawings here are original fan art.
        </p>
      </section>
    </>
  );
}
