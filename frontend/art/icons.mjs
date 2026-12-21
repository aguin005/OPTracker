// The app icon and the picture shown when the site is shared, both made from
// the same drawings as the cover.
import sharp from "sharp";
import { wide } from "./cover.mjs";
import { Art, C, ship, tower } from "./hero.mjs";
import { PAPER } from "./ink.mjs";
import { title } from "./letters.mjs";

// The figurehead, nose to nose. Phones crop icons to a circle or a rounded
// square, so everything that matters stays near the middle.
function icon() {
  const a = new Art(1024, 1024, { bg: C.sky });
  a.focus(512, 470, 470, 470, 60, { seed: 5, w: 16, c: PAPER, vary: 0.5 });
  tower(a, 90, 880, 1.1, 4, { w: 12 });
  tower(a, 940, 880, 1.1, 9, { flip: -1, w: 12 });
  a.group("translate(512 560) scale(2.35)", (g) => ship(g));
  return a.svg();
}

export const publicFiles = [
  ["favicon.png", (to) => sharp(Buffer.from(icon())).resize(96).png({ palette: true }).toFile(to)],
  ["apple-touch-icon.png", (to) => sharp(Buffer.from(icon())).resize(180).png({ palette: true, quality: 95 }).toFile(to)],
  ["icon-192.png", (to) => sharp(Buffer.from(icon())).resize(192).png({ palette: true, quality: 95 }).toFile(to)],
  ["icon-512.png", (to) => sharp(Buffer.from(icon())).resize(512).png({ palette: true, quality: 95 }).toFile(to)],
  ["og-image.png", async (to) => {
    const sheets = Object.values(wide()).map((art) => ({ input: Buffer.from(art.svg()) }));
    const scene = await sharp(sheets[0].input).composite(sheets.slice(1)).png().toBuffer();
    const lettering = await sharp(Buffer.from(title())).resize({ width: 640 }).png().toBuffer();
    const cropped = await sharp(scene).resize({ width: 1200 }).extract({ left: 0, top: 36, width: 1200, height: 630 }).png().toBuffer();
    await sharp(cropped).composite([{ input: lettering, left: 44, top: 60 }]).png({ palette: true, quality: 92 }).toFile(to);
  }],
];
