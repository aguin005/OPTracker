// Static reference data, this isn't part of your saved progress, it's just the
// real shape of the show. Episode numbers here are absolute, chronological
// numbers matching what actually aired, not arc-relative counts, so Wano
// really does start at 890 and Elbaf really does start at 1156.
//
// Elbaf is still airing as of this writing (through episode 1180, with 1181
// due in 2027), bump its `episodes` count as new ones release. `short` is the
// name used where space is tight. `omnibus` is the first and last omnibus
// volume that mostly covers the arc: every book belongs to exactly one arc.
export const ARCS = [
  { id: "east-blue", name: "East Blue", short: "East Blue", start: 1, episodes: 61, omnibus: [1, 4], tagline: "Where the journey begins" },
  { id: "alabasta", name: "Alabasta", short: "Alabasta", start: 62, episodes: 74, omnibus: [5, 8], tagline: "A kingdom buried in sand" },
  { id: "skypiea", name: "Sky Island", short: "Sky Island", start: 136, episodes: 71, omnibus: [9, 11], tagline: "Up among the clouds" },
  { id: "water7", name: "Water Seven\u00a0/ Enies Lobby", short: "Water Seven", start: 207, episodes: 119, omnibus: [12, 15], tagline: "Storm the gates of justice" },
  { id: "thriller-bark", name: "Thriller Bark", short: "Thriller Bark", start: 326, episodes: 59, omnibus: [16, 17], tagline: "A haunted ghost ship" },
  { id: "summit-war", name: "Summit War", short: "Summit War", start: 385, episodes: 132, omnibus: [18, 20], tagline: "The war that changed everything" },
  { id: "fishman-island", name: "Fish-Man Island", short: "Fish-Man Island", start: 517, episodes: 58, omnibus: [21, 22], tagline: "Deep beneath the waves" },
  { id: "dressrosa", name: "Dressrosa Saga", short: "Dressrosa", start: 575, episodes: 172, omnibus: [23, 27], tagline: "Punk Hazard to a toy kingdom in chains" },
  { id: "whole-cake", name: "Whole Cake Island Saga", short: "Whole Cake", start: 747, episodes: 143, omnibus: [28, 30], tagline: "Zou, tea parties, and a world council" },
  { id: "wano", name: "Wano Country", short: "Wano", start: 890, episodes: 196, omnibus: [31, 35], tagline: "The land of samurai" },
  { id: "egghead", name: "Egghead", short: "Egghead", start: 1086, episodes: 70, omnibus: [36, 37], tagline: "The future arrives early" },
  { id: "elbaf", name: "Elbaf", short: "Elbaf", start: 1156, episodes: 25, omnibus: [38, 38], tagline: "Land of the giants", current: true },
];

export const TOTAL_EPISODES = ARCS.reduce((sum, arc) => sum + arc.episodes, 0);
export const TOTAL_OMNIBUS = 38;
export const VOLUMES_PER_OMNIBUS = 3;

export const range = (first, last) => Array.from({ length: last - first + 1 }, (_, i) => first + i);
export const lastEpisode = (arc) => arc.start + arc.episodes - 1;
export const arcEpisodes = (arc) => range(arc.start, lastEpisode(arc));

// The first and last manga volume inside one omnibus, or a run of them.
export function volumesIn(first, last = first) {
  return [(first - 1) * VOLUMES_PER_OMNIBUS + 1, last * VOLUMES_PER_OMNIBUS];
}

// Your bounty grows with every episode and omnibus, each worth half of the
// total, until it matches the one on Luffy's head.
export const LUFFY_BOUNTY = 3000000000;
export const bountyFor = (progress) => Math.round((progress * LUFFY_BOUNTY) / 100000) * 100000;

// Your flag gets drawn the way Eiichiro Oda teaches it, one step at a time.
// The first circle is free, and the straw hat goes on at the very end.
export const FLAG_STEPS = [
  "Start with a circle", "Eyes and a nose", "A jaw underneath",
  "Two lines across", "Three lines down", "Bones behind it",
  "Finished! Wait\u2026", "Fill in the eyes", "The straw hat",
].map((title, i, { length }) => ({ step: i + 1, title, at: i / (length - 1) }));

export const flagStepFor = (progress) => FLAG_STEPS.findLast(({ at }) => progress >= at).step;

// Pirate ranks from the show, earned as overall progress grows. `a` is the
// word that goes in front.
export const RANKS = [
  { at: 0, title: "Rookie Pirate", a: "a" },
  { at: 0.1, title: "Supernova", a: "a" },
  { at: 0.3, title: "Warlord of the Sea", a: "a" },
  { at: 0.6, title: "Emperor of the Sea", a: "an" },
  { at: 1, title: "King of the Pirates", a: "the" },
];

export const rankFor = (progress) => RANKS.findLast((rank) => progress >= rank.at) ?? RANKS[0];

// Where you're up to: the first arc you haven't finished (or the last arc,
// once every one is cleared) and the first episode in it you haven't watched.
export function nextStop(watchedByArc) {
  const firstOpen = ARCS.find((arc) => (watchedByArc[arc.id]?.length ?? 0) < arc.episodes);
  const arc = firstOpen ?? ARCS.at(-1);
  const seen = new Set(watchedByArc[arc.id]);
  return { arc, allClear: !firstOpen, episode: arcEpisodes(arc).find((n) => !seen.has(n)) ?? null };
}

// The arc a given episode belongs to.
export function arcOf(episode) {
  return ARCS.find((arc) => episode >= arc.start && episode <= lastEpisode(arc)) ?? null;
}

export const count = (n) => n.toLocaleString("en-US");
export const plural = (n, word) => `${count(n)} ${word}${n === 1 ? "" : "s"}`;
