// The colour page on the cover, in two crops (wide for desktops, tall for
// phones). Each is three sheets stacked on top of each other, so the ship can
// bob between the sky and the waves in front of it.
import { Art, C, breaker, foam, gull, heroBack, ship, swells } from "./hero.mjs";
import { INK } from "./ink.mjs";

const swell = (a, d) => a.shape(d, { c: C.sea, s: C.seaDeep, sh: [0, -34], w: 8 });

export function wide() {
  const W = 1600;
  const H = 1000;
  const back = new Art(W, H);
  heroBack(back, { horizon: 690, sun: [1120, 420], clouds: [[1440, 640, 0.98, 4], [800, 670, 0.5, 9, { flip: -1 }], [60, 640, 0.8, 14]] });
  gull(back, 800, 330, 0.6, -12);
  gull(back, 716, 420, 0.36, 8);
  gull(back, 1490, 120, 0.7, 14);
  back.shape("M-20 690 H1620 V1020 H-20 Z", { c: C.sea, w: 6 });
  back.fill("M0 760 Q400 740 800 764 T1600 752 V1000 H0 Z", C.seaDeep);
  swells(back, 0, W, 700, 800, 4, { c: C.seaLight, w: 4, rows: 6, l: 120 });

  const mid = new Art(W, H);
  mid.group("translate(1110 640) rotate(5) scale(.8)", (g) => ship(g));
  mid.spray(940, 880, 14, 100, 290, 200, 250, { size: 11, w: 4.6, seed: 2 });
  mid.spray(1290, 880, 14, 100, 290, 290, 340, { size: 11, w: 4.6, seed: 6 });
  foam(mid, [[800, 950], [870, 890], [960, 900], [1040, 940]], 26, 64, 3);
  foam(mid, [[1180, 940], [1260, 890], [1350, 880], [1440, 950]], 26, 64, 8);

  const front = new Art(W, H);
  front.group("translate(-30 440) scale(.92)", (g) => breaker(g));
  swell(front, "M-20 1060 V930 C200 900 420 960 640 960 C860 960 1000 900 1220 920 C1400 936 1500 900 1620 880 V1060 Z");
  foam(front, [[640, 968], [760, 954], [900, 934], [1060, 918], [1240, 924], [1420, 928], [1620, 890]], 14, 36, 21, { w: 6 });
  swells(front, 0, W, 975, 1010, 9, { c: C.seaLight, w: 5, rows: 2, l: 150 });
  return { back, mid, front };
}

export function tall() {
  const W = 1000;
  const H = 1600;
  const back = new Art(W, H);
  heroBack(back, { horizon: 1040, sun: [500, 760], clouds: [[840, 1000, 0.92, 4], [130, 1010, 0.82, 9, { flip: -1 }]] });
  gull(back, 210, 560, 0.62, -12);
  gull(back, 800, 520, 0.44, 10);
  back.shape("M-20 1040 H1020 V1620 H-20 Z", { c: C.sea, w: 6 });
  back.fill("M0 1110 Q250 1090 500 1114 T1000 1102 V1600 H0 Z", C.seaDeep);
  swells(back, 0, W, 1050, 1150, 4, { c: C.seaLight, w: 4, rows: 5, l: 110 });

  const mid = new Art(W, H);
  mid.group("translate(505 1000) rotate(4) scale(.76)", (g) => ship(g));
  mid.spray(350, 1230, 12, 90, 270, 195, 250, { size: 11, w: 4.6, seed: 2 });
  mid.spray(670, 1230, 12, 90, 270, 290, 345, { size: 11, w: 4.6, seed: 6 });
  foam(mid, [[190, 1290], [270, 1235], [350, 1240], [430, 1280]], 26, 60, 3);
  foam(mid, [[590, 1280], [670, 1235], [760, 1230], [840, 1290]], 26, 60, 8);

  const front = new Art(W, H);
  swell(front, "M-20 1640 V1270 C120 1240 260 1300 400 1300 C560 1300 640 1244 780 1260 C880 1270 950 1240 1020 1220 V1640 Z");
  foam(front, [[-20, 1290], [120, 1262], [260, 1298], [400, 1312], [560, 1300], [700, 1262], [840, 1270], [1020, 1236]], 14, 36, 21, { w: 6 });
  swells(front, 0, W, 1340, 1560, 9, { c: C.seaLight, w: 5, rows: 7, l: 130 });
  return { back, mid, front };
}

export const outline = INK;
