import { ARCS, TOTAL_EPISODES, lastEpisode } from "./data";

// The ring around the Jolly Roger. It starts at the lower left, runs over the
// top and ends at the lower right, with one stretch per arc and one step per
// episode. Angles are in degrees, clockwise from three o'clock, the way SVG
// draws them.
export const CENTRE = { x: 300, y: 280 };
export const RADIUS = 262;
export const START = 128;
export const END = 412;
const GAP = 1.7;

const PER_EPISODE = (END - START - GAP * (ARCS.length - 1)) / TOTAL_EPISODES;

export const SEGMENTS = ARCS.map((arc, i) => {
  const from = START + (arc.start - 1) * PER_EPISODE + i * GAP;
  return { arc, from, to: from + arc.episodes * PER_EPISODE };
});

// Where an episode begins on the ring.
export function angleAt(episode) {
  if (episode > TOTAL_EPISODES) return END;
  const { arc, from } = SEGMENTS.find((segment) => episode <= lastEpisode(segment.arc));
  return from + (episode - arc.start) * PER_EPISODE;
}

// How many episodes lie before an angle, for dragging the marker.
export function episodesBefore(angle) {
  // Straight down is where the two loose ends of the ring are furthest away.
  const turned = angle < 90 ? angle + 360 : angle;
  const segment = SEGMENTS.findLast(({ from }) => turned >= from);
  if (!segment) return 0;
  const steps = Math.round((Math.min(turned, segment.to) - segment.from) / PER_EPISODE);
  return segment.arc.start - 1 + steps;
}

export function pointAt(angle, radius = RADIUS) {
  const turn = (angle * Math.PI) / 180;
  return { x: CENTRE.x + radius * Math.cos(turn), y: CENTRE.y + radius * Math.sin(turn) };
}

export function arcPath(from, to) {
  const [a, b] = [pointAt(from), pointAt(to)];
  return `M${a.x.toFixed(2)} ${a.y.toFixed(2)}A${RADIUS} ${RADIUS} 0 ${to - from > 180 ? 1 : 0} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

// The part of each run that lies between two angles.
export const cutRuns = (runs, from, to) =>
  runs.map((run) => ({ from: Math.max(run.from, from), to: Math.min(run.to, to) })).filter((run) => run.to > run.from);

// Watched episodes as unbroken runs, each one a stretch of the ring.
export function watchedRuns({ arc, from }, watched) {
  const runs = [];
  let first = null;
  watched.forEach((episode, i) => {
    first ??= episode;
    if (watched[i + 1] === episode + 1) return;
    runs.push({ from: from + (first - arc.start) * PER_EPISODE, to: from + (episode + 1 - arc.start) * PER_EPISODE });
    first = null;
  });
  return runs;
}
