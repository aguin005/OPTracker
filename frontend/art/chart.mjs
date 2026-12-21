// Small pieces for the sea chart: one island per arc, built around the same
// subject as the arc's panel, plus the ship that marks your place.
import { barrel, belfry, bell, fortress, locomotive, mansion, palace, strawHat } from "./arcs.mjs";
import { cake, colosseum, eggLab, helmet, sideShip, torii, whale } from "./arcs2.mjs";
import { foam, tower } from "./hero.mjs";
import { Art, INK, PAPER } from "./ink.mjs";
import { C } from "./parts.mjs";

const S = 440;
const ground = (a, c, s, y = 330, rx = 196) => {
  a.shape(`M${220 - rx} ${y} C${220 - rx * 0.8} ${y - 44} ${220 - rx * 0.3} ${y - 54} 220 ${y - 50} C${220 + rx * 0.4} ${y - 56} ${220 + rx * 0.86} ${y - 40} ${220 + rx} ${y + 2} C${220 + rx * 0.9} ${y + 44} ${220 + rx * 0.4} ${y + 62} 220 ${y + 60} C${220 - rx * 0.5} ${y + 64} ${220 - rx * 0.94} ${y + 40} ${220 - rx} ${y} Z`, { c, s, sh: [10, -26], w: 10, h: { sh: [10, -22], a: 80, g: 11, w: 4, r: 0.5 } });
};
const surf = (a, y = 380) => foam(a, [[46, y - 24], [110, y + 6], [220, y + 18], [330, y + 6], [396, y - 24]], 14, 26, 4, { w: 7 });
const cloudBase = (a) => {
  tower(a, 220, 392, 0.62, 5, { w: 11, heads: [[-210, -60, 110], [210, -60, 110], [-90, -80, 110], [90, -80, 110], [0, -20, 120], [-150, 0, 100], [150, 0, 100]] });
};
const at = (a, x, y, s, draw, rot = 0) => a.group(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, draw);

const DRAW = {
  "east-blue": (a) => {
    ground(a, "#F6D68F", C.creamShade);
    at(a, 220, 214, 0.78, (g) => {
      barrel(g);
      at(g, 8, -186, 1, strawHat, 5);
    }, -6);
    surf(a);
  },
  alabasta: (a) => { ground(a, "#F6C468", "#C77E2A"); at(a, 220, 224, 0.82, palace); surf(a); },
  skypiea: (a) => { at(a, 220, 196, 0.66, (g) => { belfry(g); at(g, 0, 10, 1, bell, -9); }); cloudBase(a); },
  water7: (a) => { at(a, 220, 232, 0.84, locomotive, -4); surf(a, 396); },
  "thriller-bark": (a) => { ground(a, ["#5D5296", INK], ["#241F52", INK]); at(a, 220, 236, 0.66, (g) => mansion(g, { rim: ["#8E78CF", PAPER] }), -3); surf(a); },
  "summit-war": (a) => { ground(a, "#D9F1FC", "#7FC1E6"); at(a, 220, 226, 0.76, (g) => fortress(g, 1.2)); surf(a); },
  "fishman-island": (a) => { at(a, 256, 236, 0.58, whale, -8); surf(a, 356); },
  dressrosa: (a) => { ground(a, "#E9D3B2", C.creamShade); at(a, 220, 244, 0.74, colosseum); surf(a); },
  "whole-cake": (a) => { ground(a, "#8FD07A", C.leaf); at(a, 220, 224, 0.72, cake); surf(a); },
  wano: (a) => {
    ground(a, C.leaf, C.leafShade);
    a.shape("M96 296 L172 128 Q220 108 268 128 L344 296 Q220 330 96 296 Z", { c: "#4E7FB5", s: "#2B5485", sh: [40, 0], w: 9, h: { sh: [46, 0], a: 66, g: 10, w: 4, r: 0.5 } });
    a.shape("M172 128 Q220 108 268 128 L294 184 L270 172 L250 202 L224 176 L198 204 L176 174 L146 186 Z", { c: PAPER, w: 7 });
    at(a, 220, 288, 0.54, torii);
    surf(a);
  },
  egghead: (a) => { ground(a, C.leaf, C.leafShade); at(a, 214, 216, 0.82, eggLab); surf(a); },
  elbaf: (a) => { ground(a, C.leaf, C.leafShade); at(a, 220, 232, 0.72, helmet); surf(a); },
};

export function island(id, color) {
  const a = new Art(S, S + 60, { color });
  a.group("translate(0 52)", (g) => DRAW[id](g));
  return a;
}

export function marker() {
  const a = new Art(300, 260);
  a.group("translate(146 172) rotate(-3)", (g) => sideShip(g));
  foam(a, [[30, 222], [90, 232], [150, 226], [210, 234], [276, 222]], 10, 20, 4, { w: 6 });
  return a;
}
