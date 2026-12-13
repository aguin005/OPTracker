import { Waves, Sun, Zap, Ghost, Swords, Fish, Sparkles, Cake, Flame, Cpu, TreePine } from "lucide-react";

// Static reference data, this isn't part of your saved progress, it's just the
// real shape of the show. Episode numbers here are absolute, chronological
// numbers matching what actually aired, not arc-relative counts, so Wano
// really does start at 890 and Elbaf really does start at 1156.
//
// Elbaf is still airing as of this writing (through episode 1172), bump its
// `episodes` count as new ones release. `short` is the label on the voyage map.
//
// Every arc has its own mood, used for its poster, its page of episodes, and
// its island on the map:
//  - sky:  the light color behind its poster art
//  - land: the island's color once you've reached it
//  - deep: a dark shade that paper-colored text stays readable on, used for
//          the poster's header strip and for watched episodes
//  - glow: the impact burst behind the poster art
export const ARCS = [
  {
    id: "east-blue", name: "East Blue", short: "East Blue", start: 1, episodes: 61,
    tagline: "Where the journey begins", icon: Waves,
    mood: { sky: "#BDE6F0", land: "#7DB662", deep: "#1B5E85", glow: "#F3C534" },
  },
  {
    id: "alabasta", name: "Alabasta", short: "Alabasta", start: 62, episodes: 74,
    tagline: "A kingdom buried in sand", icon: Sun,
    mood: { sky: "#F7DC9C", land: "#E2B35A", deep: "#8C5310", glow: "#F08A24" },
  },
  {
    id: "skypiea", name: "Sky Island", short: "Sky Island", start: 136, episodes: 71,
    tagline: "Up among the clouds", icon: Zap,
    mood: { sky: "#E6F3FB", land: "#F1E2A6", deep: "#365E94", glow: "#F3C534" },
  },
  {
    id: "water7", name: "Water Seven / Enies Lobby", short: "Water 7", start: 207, episodes: 119,
    tagline: "Storm the gates of justice", icon: Waves,
    mood: { sky: "#B8E5E3", land: "#C9A477", deep: "#126A75", glow: "#E8553E" },
  },
  {
    id: "thriller-bark", name: "Thriller Bark", short: "Thriller Bark", start: 326, episodes: 59,
    tagline: "A haunted ghost ship", icon: Ghost,
    mood: { sky: "#CEC6DF", land: "#7E6C99", deep: "#45366A", glow: "#9CCB6E" },
  },
  {
    id: "summit-war", name: "Summit War", short: "Summit War", start: 385, episodes: 132,
    tagline: "The war that changed everything", icon: Swords,
    mood: { sky: "#F4C6A6", land: "#9A8270", deep: "#8A271C", glow: "#F08A24" },
  },
  {
    id: "fishman-island", name: "Fish-Man Island", short: "Fish-Man", start: 517, episodes: 58,
    tagline: "Deep beneath the waves", icon: Fish,
    mood: { sky: "#A6DDE6", land: "#E991B4", deep: "#0D476A", glow: "#52CBD3" },
  },
  {
    id: "dressrosa", name: "Dressrosa Saga", short: "Dressrosa", start: 575, episodes: 172,
    tagline: "Punk Hazard to a toy kingdom in chains", icon: Sparkles,
    mood: { sky: "#FBD8C6", land: "#F2C230", deep: "#9C2549", glow: "#E8566F" },
  },
  {
    id: "whole-cake", name: "Whole Cake Island Saga", short: "Whole Cake", start: 747, episodes: 143,
    tagline: "Zou, tea parties, and a world council", icon: Cake,
    mood: { sky: "#FDE2EA", land: "#F4B3C8", deep: "#9B3E63", glow: "#F7CF8D" },
  },
  {
    id: "wano", name: "Wano Country", short: "Wano", start: 890, episodes: 196,
    tagline: "The land of samurai", icon: Flame,
    mood: { sky: "#F8D5DC", land: "#6E9450", deep: "#861C2B", glow: "#F4A3B4" },
  },
  {
    id: "egghead", name: "Egghead", short: "Egghead", start: 1086, episodes: 70,
    tagline: "The future arrives early", icon: Cpu,
    mood: { sky: "#D2F2F4", land: "#EFEBE0", deep: "#156A75", glow: "#FF7EAA" },
  },
  {
    id: "elbaf", name: "Elbaf", short: "Elbaf", start: 1156, episodes: 17,
    tagline: "Land of the giants", icon: TreePine, current: true,
    mood: { sky: "#D8EAD2", land: "#4F8A4B", deep: "#2C5A37", glow: "#D4AA5E" },
  },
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
  { at: 0, title: "Rookie Pirate" },
  { at: 0.1, title: "Supernova" },
  { at: 0.3, title: "Warlord of the Sea" },
  { at: 0.6, title: "Emperor of the Sea" },
  { at: 1, title: "King of the Pirates" },
];

export function rankFor(progress) {
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (progress >= rank.at) index = i;
  });
  return { ...RANKS[index], next: RANKS[index + 1] ?? null };
}
