// Static reference data, this isn't part of your saved progress, it's just the
// real shape of the show. Episode numbers here are absolute, chronological
// numbers matching what actually aired, not arc-relative counts, so Wano
// really does start at 890 and Elbaf really does start at 1156.
//
// Elbaf is still airing as of this writing (through episode 1180, with 1181
// due in 2027), bump its `episodes` count as new ones release. `short` is
// the label on the map and on the arc's panel.
//
// Every arc also has its Japanese title (`kanji`), shown on a placard at the
// top of its page of episodes, and a sound effect (`sfx`) lettered across its
// panel: waves, wind, thunder, a ghostly wail, and so on.
export const ARCS = [
  { id: "east-blue", name: "East Blue", short: "East Blue", start: 1, episodes: 61, tagline: "Where the journey begins", kanji: "東の海編", sfx: "ザザーン" },
  { id: "alabasta", name: "Alabasta", short: "Alabasta", start: 62, episodes: 74, tagline: "A kingdom buried in sand", kanji: "アラバスタ編", sfx: "ゴオオ" },
  { id: "skypiea", name: "Sky Island", short: "Sky Island", start: 136, episodes: 71, tagline: "Up among the clouds", kanji: "空島編", sfx: "ゴロゴロ" },
  { id: "water7", name: "Water Seven / Enies Lobby", short: "Water 7", start: 207, episodes: 119, tagline: "Storm the gates of justice", kanji: "ウォーターセブン編", sfx: "ザバァ" },
  { id: "thriller-bark", name: "Thriller Bark", short: "Thriller Bark", start: 326, episodes: 59, tagline: "A haunted ghost ship", kanji: "スリラーバーク編", sfx: "ヒュードロドロ" },
  { id: "summit-war", name: "Summit War", short: "Summit War", start: 385, episodes: 132, tagline: "The war that changed everything", kanji: "頂上戦争編", sfx: "ドドドド" },
  { id: "fishman-island", name: "Fish-Man Island", short: "Fish-Man", start: 517, episodes: 58, tagline: "Deep beneath the waves", kanji: "魚人島編", sfx: "ゴボゴボ" },
  { id: "dressrosa", name: "Dressrosa Saga", short: "Dressrosa", start: 575, episodes: 172, tagline: "Punk Hazard to a toy kingdom in chains", kanji: "ドレスローザ編", sfx: "ワアアア" },
  { id: "whole-cake", name: "Whole Cake Island Saga", short: "Whole Cake", start: 747, episodes: 143, tagline: "Zou, tea parties, and a world council", kanji: "ホールケーキアイランド編", sfx: "パクパク" },
  { id: "wano", name: "Wano Country", short: "Wano", start: 890, episodes: 196, tagline: "The land of samurai", kanji: "ワノ国編", sfx: "ヒラヒラ" },
  { id: "egghead", name: "Egghead", short: "Egghead", start: 1086, episodes: 70, tagline: "The future arrives early", kanji: "エッグヘッド編", sfx: "ピピピ" },
  { id: "elbaf", name: "Elbaf", short: "Elbaf", start: 1156, episodes: 25, tagline: "Land of the giants", kanji: "エルバフ編", sfx: "ズシン", current: true },
];

export const TOTAL_EPISODES = ARCS.reduce((sum, arc) => sum + arc.episodes, 0);
export const TOTAL_OMNIBUS = 38;
export const VOLUMES_PER_OMNIBUS = 3;

// "Arc 03": the arc's place in the voyage, padded the way a poster prints it.
export function arcNumber(index) {
  return String(index + 1).padStart(2, "0");
}

export function arcEpisodes(arc) {
  return Array.from({ length: arc.episodes }, (_, i) => arc.start + i);
}

export function omnibusVolumes(omnibusNumber) {
  const first = (omnibusNumber - 1) * VOLUMES_PER_OMNIBUS + 1;
  return Array.from({ length: VOLUMES_PER_OMNIBUS }, (_, i) => first + i);
}

// Pirate ranks from the show, earned as overall progress grows.
export const RANKS = [
  { at: 0, title: "Rookie Pirate", short: "Rookie" },
  { at: 0.1, title: "Supernova", short: "Supernova" },
  { at: 0.3, title: "Warlord of the Sea", short: "Warlord" },
  { at: 0.6, title: "Emperor of the Sea", short: "Emperor" },
  { at: 1, title: "King of the Pirates", short: "Pirate King" },
];

export function rankFor(progress) {
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (progress >= rank.at) index = i;
  });
  return { ...RANKS[index], next: RANKS[index + 1] ?? null };
}

// Where you're up to: the first arc you haven't finished (or the last arc,
// once every one is cleared), how far into it you are, and the first
// episode in it you haven't watched.
export function nextStop(watchedByArc) {
  const firstOpen = ARCS.findIndex((arc) => (watchedByArc[arc.id]?.length ?? 0) < arc.episodes);
  const allClear = firstOpen === -1;
  const index = allClear ? ARCS.length - 1 : firstOpen;
  const arc = ARCS[index];
  const watchedList = watchedByArc[arc.id] ?? [];
  const seen = new Set(watchedList);
  const episode = arcEpisodes(arc).find((n) => !seen.has(n)) ?? null;
  return { arc, index, watched: watchedList.length, allClear, episode };
}
