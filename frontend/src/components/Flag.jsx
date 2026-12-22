import JollyRoger from "../art/JollyRoger";
import { Berry } from "../art/marks";
import { FLAG_STEPS, LUFFY_BOUNTY, RANKS, TOTAL_EPISODES, TOTAL_OMNIBUS, count, flagStepFor } from "../data";

const millions = (berries) => count(Math.round(berries / 100000) / 10);
const percent = (share) => `${Math.ceil(share * 100)}%`;

// Your own Jolly Roger, drawn a step at a time as you get further. It follows
// Eiichiro Oda's guide to drawing the skull and crossbones, right down to the
// false finish and the way the steps wind back and forth across the page.
// Below it are your bounty and everything to do with your saved progress.
export default function Flag({ overall, rank, bounty, onSetPlace, onExport, onImport, onStartOver }) {
  const drawn = flagStepFor(overall);
  const nextRank = RANKS[RANKS.indexOf(rank) + 1];

  return (
    <>
      <ol className="steps" aria-label="Steps of your flag">
        {FLAG_STEPS.map(({ step, title, at }) => (
          <li key={step} className={step <= drawn ? "step-drawn" : ""} aria-current={step === drawn ? "step" : undefined}>
            <JollyRoger step={step} />
            <p>
              <b>{step}. {title}</b>
              <span>{step <= drawn ? "Drawn" : `At ${percent(at)}`}</span>
            </p>
          </li>
        ))}
      </ol>

      <section className="bounty" aria-labelledby="bounty-title">
        <h3 id="bounty-title">Your bounty</h3>
        <p className="bounty-number"><Berry />{count(bounty)}</p>
        <p>
          You&apos;re {rank.a} {rank.title}{nextRank && `, and ${percent(nextRank.at)} makes you ${nextRank.a} ${nextRank.title}`}.
          Every episode adds {millions(LUFFY_BOUNTY / 2 / TOTAL_EPISODES)} million berries and every omnibus
          adds {millions(LUFFY_BOUNTY / 2 / TOTAL_OMNIBUS)} million, up to Luffy&apos;s own {count(LUFFY_BOUNTY)}.
        </p>
      </section>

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
          Unofficial fan-made tracker. One Piece and its Jolly Roger are created by Eiichiro Oda. One Piece is published by
          Shueisha, and the anime is produced by Toei Animation. The drawings here are fan art.
        </p>
      </section>
    </>
  );
}
