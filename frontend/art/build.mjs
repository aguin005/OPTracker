// Draws every picture in the app and saves it under src/art and public. Run it with
// `npm run art` after changing anything in this folder. The finished files are
// committed, so building or running the app never needs this step.
import { spawn } from "node:child_process";
import { mkdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import * as first from "./arcs.mjs";
import * as second from "./arcs2.mjs";
import { island, marker } from "./chart.mjs";
import { publicFiles } from "./icons.mjs";
import { tall, wide } from "./cover.mjs";
import { SFX, dodon, don, sfx, title, tsuzuku } from "./letters.mjs";
import { mural } from "./mural.mjs";

const OUT = new URL("../src/art/", import.meta.url);
const SCENES = {
  "east-blue": first.eastBlue, alabasta: first.alabasta, skypiea: first.skypiea, water7: first.water7,
  "thriller-bark": first.thrillerBark, "summit-war": first.summitWar, "fishman-island": second.fishman, dressrosa: second.dressrosa,
  "whole-cake": second.wholeCake, wano: second.wano, egghead: second.egghead, elbaf: second.elbaf,
};
const PRINTS = [["colour", true], ["mono", false]];

const jobs = [];
const webp = (name, draw, width, quality) => jobs.push([name, async () => {
  const svg = Buffer.from(draw().svg());
  await sharp(svg, { density: 144, limitInputPixels: false }).resize({ width }).webp({ quality, effort: 6, smartSubsample: true }).toFile(new URL(name, OUT).pathname);
}]);
const text = (name, draw) => jobs.push([name, async () => writeFileSync(new URL(name, OUT), draw())]);

for (const sheet of ["back", "mid", "front"]) {
  webp(`cover/wide-${sheet}.webp`, () => wide()[sheet], 2200, 80);
  webp(`cover/tall-${sheet}.webp`, () => tall()[sheet], 1300, 80);
}
for (const [id, draw] of Object.entries(SCENES)) {
  for (const [print, color] of PRINTS) {
    webp(`arcs/${id}-${print}.webp`, () => draw(color), 1200, color ? 80 : 74);
    webp(`chart/${id}-${print}.webp`, () => island(id, color), 340, 82);
  }
}
webp("chart/ship.webp", marker, 260, 84);
for (const [print, color] of PRINTS) webp(`shelf/mural-${print}.webp`, () => mural(color), 3040, color ? 78 : 72);
text("letters/title.svg", title);
text("letters/don.svg", don);
text("letters/dodon.svg", dodon);
text("letters/tsuzuku.svg", tsuzuku);
for (const [id, [word, opts]] of Object.entries(SFX)) text(`letters/${id}.svg`, () => sfx(word, opts));

// Icons and the share picture live in public/, which is served as it is.
for (const [name, draw] of publicFiles) jobs.push([`../../public/${name}`, () => draw(new URL(`../../public/${name}`, OUT).pathname)]);

// `npm run art` draws everything. `npm run art wano title` only redraws files
// with those words in their names. The work is split across the processor's
// cores: this file starts copies of itself, and each takes every nth job.
const share = process.env.ART_SHARE?.split("/").map(Number);
const words = process.argv.slice(2);
const wanted = jobs.filter(([name]) => !words.length || words.some((word) => name.includes(word)));

if (share) {
  for (const [name, run] of wanted.filter((_, i) => i % share[1] === share[0])) {
    await run();
    console.log(`${String(Math.round(statSync(new URL(name, OUT)).size / 1024)).padStart(5)} KB  ${name}`);
  }
} else {
  if (!words.length) rmSync(OUT, { recursive: true, force: true });
  for (const [name] of jobs) mkdirSync(new URL("./", new URL(name, OUT)), { recursive: true });
  const n = Math.min(wanted.length, Math.max(1, availableParallelism()));
  const codes = await Promise.all(Array.from({ length: n }, (_, i) => new Promise((done) => {
    spawn(process.execPath, [fileURLToPath(import.meta.url), ...words], { stdio: "inherit", env: { ...process.env, ART_SHARE: `${i}/${n}` } }).on("exit", done);
  })));
  process.exitCode = codes.some(Boolean) ? 1 : 0;
}
