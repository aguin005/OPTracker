import { arcArt, lettering } from "../art";
import { ARCS } from "../data";
import { useElementSize, useMediaQuery } from "../hooks";
import { PAGES, layOut } from "../panels";
import Heading from "./Heading";
import Print from "./Print";

function Page({ page, number, seen, next, margin, onOpenArc }) {
  const [ref, { w }] = useElementSize();
  const { height, panels } = layOut(page, w || 360, margin);
  return (
    <div ref={ref} className="manga-page" style={{ height }}>
      {w > 0 && panels.map((panel) => {
        const arc = ARCS.find(({ id }) => id === panel.id);
        const watched = seen[arc.id];
        const cleared = watched.length >= arc.episodes;
        const here = !next.allClear && next.arc.id === arc.id;
        return (
          <button
            key={arc.id}
            type="button"
            className={`panel ${cleared ? "panel-cleared" : ""}`}
            style={{ ...panel.box, clipPath: panel.outer }}
            onClick={() => onOpenArc(arc.id)}
            aria-label={`${arc.name}, ${watched.length} of ${arc.episodes} episodes watched`}
          >
            <span className="panel-inside" style={{ clipPath: panel.inner }}>
              <Print art={arcArt(arc.id)} arc={arc} seen={watched} focus={panel.focus} />
            </span>
            <span className="caption" style={Object.fromEntries(Object.entries(panel.label).map(([side, v]) => [side, `${v}%`]))}>
              <b>{arc.short}</b>
              <span>{cleared ? "Cleared" : here ? `Next: episode ${next.episode}` : `${watched.length} of ${arc.episodes}`}</span>
            </span>
          </button>
        );
      })}
      {w > 0 && panels.map(({ id, sfx: { width, ...spot } }) => (
        <img
          key={id}
          className="sfx"
          src={lettering(id)}
          alt=""
          loading="lazy"
          draggable="false"
          style={{ width: `${width}%`, ...Object.fromEntries(Object.entries(spot).map(([side, v]) => [side, `${v}%`])) }}
        />
      ))}
      <span className="page-number" aria-hidden="true">{number}</span>
    </div>
  );
}

// The twelve arcs as two pages of manga: facing each other on a wide screen,
// one after the other on a phone.
export default function ArcPages({ seen, next, onOpenArc }) {
  const spread = useMediaQuery("(min-width: 900px)");
  return (
    <section id="arcs" className="arcs" aria-labelledby="arcs-title">
      <Heading id="arcs-title" kanji="全十二編" note="Every episode you watch colors in a slice of its panel. Tap one to open its episodes.">
        The story so far
      </Heading>
      <div className="manga-spread">
        {PAGES.map((page, i) => (
          <Page key={i} page={page} number={i + 1} seen={seen} next={next} margin={spread ? 0 : 14} onOpenArc={onOpenArc} />
        ))}
      </div>
    </section>
  );
}
