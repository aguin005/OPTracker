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
  heroBack(back, { horizon: 880, sun: [500, 620], clouds: [[840, 840, 0.92, 4], [130, 850, 0.82, 9, { flip: -1 }]] });
  gull(back, 170, 420, 0.62, -12);
  gull(back, 850, 380, 0.44, 10);
  back.shape("M-20 880 H1020 V1620 H-20 Z", { c: C.sea, w: 6 });
  back.fill("M0 950 Q250 930 500 954 T1000 942 V1600 H0 Z", C.seaDeep);
  swells(back, 0, W, 890, 990, 4, { c: C.seaLight, w: 4, rows: 5, l: 110 });

  const mid = new Art(W, H);
  mid.group("translate(505 840) rotate(4) scale(.76)", (g) => ship(g));
  mid.spray(350, 1070, 12, 90, 270, 195, 250, { size: 11, w: 4.6, seed: 2 });
  mid.spray(670, 1070, 12, 90, 270, 290, 345, { size: 11, w: 4.6, seed: 6 });
  foam(mid, [[190, 1130], [270, 1075], [350, 1080], [430, 1120]], 26, 60, 3);
  foam(mid, [[590, 1120], [670, 1075], [760, 1070], [840, 1130]], 26, 60, 8);

  const front = new Art(W, H);
  swell(front, "M-20 1640 V1110 C120 1080 260 1140 400 1140 C560 1140 640 1084 780 1100 C880 1110 950 1080 1020 1060 V1640 Z");
  foam(front, [[-20, 1130], [120, 1102], [260, 1138], [400, 1152], [560, 1140], [700, 1102], [840, 1110], [1020, 1076]], 14, 36, 21, { w: 6 });
  swells(front, 0, W, 1180, 1560, 9, { c: C.seaLight, w: 5, rows: 11, l: 130 });
  return { back, mid, front };
}

export const outline = INK;
