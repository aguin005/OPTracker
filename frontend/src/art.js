// Every picture in the app, drawn by the scripts in frontend/art. They come in
// two prints: `mono`, the black and white page, and `colour`, which goes on
// top of it and shows through wherever you've watched.
const urls = import.meta.glob("./art/**/*.{webp,svg}", { eager: true, import: "default", query: "?url" });

const art = (name) => urls[`./art/${name}`];
const prints = (path) => ({ mono: art(`${path}-mono.webp`), colour: art(`${path}-colour.webp`) });

export const arcArt = (id) => prints(`arcs/${id}`);
export const islandArt = (id) => prints(`chart/${id}`);
export const lettering = (name) => art(`letters/${name}.svg`);
export const mural = prints("shelf/mural");
export const shipMarker = art("chart/ship.webp");
export const coverArt = ["back", "mid", "front"].map((sheet) => ({
  sheet,
  wide: art(`cover/wide-${sheet}.webp`),
  tall: art(`cover/tall-${sheet}.webp`),
}));

// Every episode owns one slanted slice of its arc's picture. This is the CSS
// mask that lets the colour print show through in the watched slices only.
export function colourMask(arc, watched) {
  if (watched.length >= arc.episodes) return undefined;
  const at = (episode) => `${(((episode - arc.start) / arc.episodes) * 100).toFixed(2)}%`;
  const stops = [];
  let from = null;
  watched.forEach((episode, i) => {
    from ??= episode;
    if (watched[i + 1] === episode + 1) return;
    stops.push(`#0000 ${at(from)}`, `#000 ${at(from)}`, `#000 ${at(episode + 1)}`, `#0000 ${at(episode + 1)}`);
    from = null;
  });
  const mask = `linear-gradient(104deg, #0000 0%, ${stops.join(", ")}, #0000 100%)`;
  return { maskImage: mask, WebkitMaskImage: mask };
}
