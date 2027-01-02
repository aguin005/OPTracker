// Swiping the sea on the first screen, along the twelve arcs, and everything
// that can be done from there together with the flag and the red button.
import { finger, pointIn } from "./fingers.mjs";

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const ARCS = { "east-blue": [1, 61], alabasta: [62, 135], skypiea: [136, 206], water7: [207, 325], "thriller-bark": [326, 384], "summit-war": [385, 516], "fishman-island": [517, 574], dressrosa: [575, 746], "whole-cake": [747, 889], wano: [890, 1085], egghead: [1086, 1155], elbaf: [1156, 1180] };
const upTo = (last) => ({ watchedByArc: Object.fromEntries(Object.entries(ARCS).map(([id, [from, to]]) => [id, range(from, to).filter((n) => n <= last)])) });
const all = (data) => Object.values(data.watchedByArc).flat();
const cell = (page, n) => page.locator(`.log .episode[data-n="${n}"]`);
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function start(open, seed, size) {
  const page = await open({ mobile: true, seed });
  if (size) await page.setViewportSize(size);
  await stowed(page);
  const touch = await finger(page);
  const swipe = async (from, [across, down], end = "up") => {
    await touch.down(from);
    await touch.move(from, [from[0] + across, from[1] + down]);
    // Standing still before it lets go, so that only how far it went counts.
    if (end) await page.waitForTimeout(110);
    if (end) await touch[end]();
  };
  const sea = (across = 0.8) => pointIn(page.locator(".hero > .scenery"), across, 0.6);
  const { width } = await page.locator(".hero > .scenery").boundingBox();
  return {
    page, touch, swipe, sea, width,
    // Any number of arcs on, or back.
    async sail(arcs) {
      for (let i = 0; i < Math.abs(arcs); i++) await swipe(await sea(arcs > 0 ? 0.85 : 0.15), [-Math.sign(arcs) * width * 0.6, 6]);
    },
    async raise() {
      const flag = page.locator(".hero-flag");
      const { height } = await flag.boundingBox();
      await swipe(await pointIn(flag, 0.5, 0.75), [4, -0.6 * height]);
      await page.locator(".hero-lifted").waitFor();
    },
  };
}
const stowed = (page) => page.locator(".log .episode").first().waitFor({ state: "attached" });

const isAt = async (expect, page, arc, text) => {
  await expect(page.locator(".hero")).toHaveAttribute("data-arc", arc);
  await expect(page.locator(".hero .island:visible")).toHaveAttribute("data-arc", arc);
  if (text) await expect(page.locator(".pages > :visible")).toHaveText(text);
};
// As it was before there was any sailing: nothing is left on the page, apart from
// what the number and the red button keep there.
const isHome = async (expect, page, arc, text) => {
  await isAt(expect, page, arc, text);
  await expect(page.locator(".hero-sailing")).toHaveCount(0);
  await expect(page.locator(".sea-hat:visible")).toHaveCount(0);
  await expect(page.locator(".scene > g:first-child .part-hat")).toBeVisible();
  await expect(page.locator(".swap > :last-child:visible")).toHaveCount(0);
  const left = await page.evaluate(() => [".scenery", ".deck", ".up-next", ".island:not([style*=hidden])", ".crest-front", ".part-hat", ".swap > :first-child"].map((part) => document.querySelector(`.hero ${part}`).getAttribute("style")).join(""));
  for (const colour of ["--sea", "--sky", "--deep"]) expect(left).not.toContain(colour);
  expect(left.replace(/--[a-z]+: [^;]+;|null/g, "").trim()).toBe("");
};

export default {
  "a swipe sails to the next arc, and a button brings you back": async ({ open, expect, saved }) => {
    const { page, sail } = await start(open, upTo(805));
    await isHome(expect, page, "whole-cake", "806Next episodeWhole Cake");
    await sail(1);
    await isAt(expect, page, "wano", "890196 episodesWano");
    await expect(button(page, "Mark watched")).toBeHidden();
    await expect(button(page, "Set your place")).toBeHidden();
    await expect(page.locator(".sea-hat:visible")).toHaveAttribute("data-hat", "9");
    await sail(2);
    await isAt(expect, page, "elbaf", "115625 episodesElbaf");
    // There's nothing after the last one.
    await sail(1);
    await isAt(expect, page, "elbaf");
    await button(page, "Back to 806").tap();
    await isHome(expect, page, "whole-cake", "806Next episodeWhole Cake");
    await sail(-1);
    await isAt(expect, page, "dressrosa", "575ClearedDressrosa");
    await sail(1);
    await isHome(expect, page, "whole-cake", "806Next episodeWhole Cake");
    expect(all(await saved(page)).length).toBe(805);
  },

  "let go too early, or called off, it goes back to where it was": async ({ open, expect, saved }) => {
    const { page, touch, swipe, sail, sea, width } = await start(open, upTo(805));
    const from = await sea();
    await swipe(from, [-0.3 * width, 0]);
    await isHome(expect, page, "whole-cake");
    await swipe(from, [-0.7 * width, 0], null);
    await expect(page.locator(".hero")).toHaveAttribute("data-arc", "wano");
    await expect(page.locator(".hero")).toHaveClass(/hero-sailing/);
    await touch.cancel();
    await isHome(expect, page, "whole-cake");
    // From another arc, back is that one.
    await sail(1);
    await swipe(from, [-0.7 * width, 0], "cancel");
    await isAt(expect, page, "wano");
    await expect(button(page, "See its episodes")).toBeVisible();
    await button(page, "Back to 806").tap();
    // Turned on the way.
    await swipe(from, [-0.7 * width, 0], null);
    await page.setViewportSize({ width: 844, height: 390 });
    await touch.up();
    await isHome(expect, page, "whole-cake");
    await page.setViewportSize({ width: 390, height: 664 });
    // A second finger on the red button doesn't mark anything.
    await swipe(from, [-0.2 * width, 0], null);
    const held = [from[0] - 0.2 * width, from[1]];
    await touch.on("touchStart", [held, await pointIn(page.locator(".pull"))]);
    await touch.on("touchEnd", [held]);
    await page.waitForTimeout(110);
    await touch.up();
    await isHome(expect, page, "whole-cake");
    // And the edge of the screen belongs to the phone.
    await swipe([6, from[1]], [0.7 * width, 0]);
    await isHome(expect, page, "whole-cake");
    expect(all(await saved(page)).length).toBe(805);
  },

  "it starts and stops at either end, with nothing watched and with everything": async ({ open, expect }) => {
    for (const [last, home, back, far, text] of [[0, "east-blue", "Back to 1", "elbaf", "115625 episodesElbaf"], [1180, "elbaf", "Back to 1180", "east-blue", "1ClearedEast Blue"]]) {
      const { page, sail } = await start(open, upTo(last));
      const way = last ? -1 : 1;
      await sail(-way);
      await isHome(expect, page, home);
      await sail(11 * way);
      await isAt(expect, page, far, text);
      await button(page, back).tap();
      await isHome(expect, page, home);
    }
  },

  "behind the flag you can sail as well, and mark what's there": async ({ open, expect, saved }) => {
    const { page, swipe, raise, width } = await start(open, upTo(805));
    await raise();
    await expect(page.locator(".log")).toHaveCount(3);
    const scroller = page.locator(".log-scroll:visible");
    const on = await pointIn(scroller, 0.85, 0.5);
    await swipe(on, [-0.6 * width, 8]);
    await isAt(expect, page, "wano");
    await expect(page.locator(".log-title:visible")).toHaveText("Wano Country0 of 196");
    expect(all(await saved(page)).length).toBe(805);
    await cell(page, 890).tap();
    await expect(page.locator(".log-title:visible")).toHaveText("Wano Country1 of 196");
    await isAt(expect, page, "wano");
    expect(all(await saved(page)).length).toBe(806);
    // The message about the ones before it swipes away.
    await swipe(await pointIn(page.locator(".toast"), 0.3), [0, 130]);
    await expect(page.locator(".toast")).toHaveCount(0);
    // A finger that only wanted to scroll does.
    await swipe(on, [6, -120]);
    await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(50);
    await isAt(expect, page, "wano");
    // The flag comes down over this sea, and goes up again from it.
    await button(page, "Lower the flag").last().tap();
    await expect(page.locator(".hero-lifting")).toHaveCount(0);
    await isAt(expect, page, "wano", "8901 of 196 watchedWano");
    await raise();
    await expect(page.locator(".log-title:visible")).toHaveText("Wano Country1 of 196");
    await expect(cell(page, 890)).toBeInViewport({ ratio: 1 });
    await button(page, "Back to 806").tap();
    await expect(page.locator(".log-title:visible")).toHaveText("Whole Cake Island Saga59 of 143");
    await expect(cell(page, 806)).toBeInViewport({ ratio: 1 });
    await button(page, "Mark watched").tap();
    await expect(cell(page, 807)).toHaveAccessibleName("Episode 807, next up");
  },

  "with the flag up, a pull goes on into the next arc's episodes, and Undo comes back from anywhere": async ({ open, expect, saved }) => {
    const { page, touch, swipe, raise, width } = await start(open, upTo(203));
    const title = page.locator(".log-title:visible");
    await raise();
    const [x, y] = await pointIn(page.locator(".pull"), 0.2);
    await touch.down([x, y]);
    await touch.move([x, y], [x + 147, y]);
    await expect(button(page, "Mark 6 watched")).toBeVisible();
    await expect(title).toHaveText("Water Seven / Enies Lobby3 of 119");
    await expect(cell(page, 209)).toHaveAttribute("aria-pressed", "true");
    await expect(cell(page, 210)).toHaveAccessibleName("Episode 210, next up");
    await touch.move([x + 147, y], [x + 40, y]);
    await expect(title).toHaveText("Sky Island70 of 71");
    await expect(cell(page, 205)).toBeInViewport({ ratio: 1 });
    await touch.move([x + 40, y], [x + 147, y]);
    await touch.up();
    await button(page, "Sail on").tap();
    await expect(title).toHaveText("Water Seven / Enies Lobby3 of 119");
    await expect(page.locator(".log")).toHaveCount(3);
    const on = await pointIn(page.locator(".log-scroll:visible"), 0.15, 0.5);
    await swipe(on, [0.6 * width, 0]);
    await swipe(on, [0.6 * width, 0]);
    await expect(title).toHaveText("AlabastaCleared");
    // Turned round in between, it's all still there.
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(title).toHaveText("AlabastaCleared");
    await expect(page.locator(".hero-lifted")).toHaveCount(1);
    await page.setViewportSize({ width: 390, height: 664 });
    await button(page, "Undo").tap();
    await expect(title).toHaveText("Sky Island68 of 71");
    await expect(cell(page, 204)).toHaveAccessibleName("Episode 204, next up");
    await expect(cell(page, 204)).toBeInViewport({ ratio: 1 });
    expect(all(await saved(page)).length).toBe(203);
    // A whole arc that isn't yours, and its own way back.
    await swipe(on, [0.6 * width, 0]);
    await button(page, "Unmark all 74").tap();
    await expect(title).toHaveText("Alabasta0 of 74");
    await expect(cell(page, 62)).toHaveAccessibleName("Episode 62, next up");
    await button(page, "Undo").tap();
    await expect(title).toHaveText("Sky Island68 of 71");
    await page.touchscreen.tap(200, 20);
    await expect(page.locator(".hero-lifting")).toHaveCount(0);
    await isHome(expect, page, "skypiea", "204Next episodeSky Island");
    expect(all(await saved(page)).length).toBe(203);
  },

  "touching a sea that's still on its way stops it, and marks nothing": async ({ open, expect, saved }) => {
    const { page, touch, raise, width } = await start(open, upTo(805));
    await raise();
    await expect(page.locator(".log")).toHaveCount(3);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const from = await pointIn(page.locator(".log-scroll:visible"), 0.85, 0.5);
    const to = [from[0] - 0.6 * width, from[1]];
    for (let i = 0; i < 3; i++) {
      await touch.down(from);
      await touch.move(from, to, 4);
      await touch.up();
      await touch.down(to);
      await touch.up();
    }
    await expect(page.locator(".hero-underway")).toHaveCount(0);
    await expect(page.locator(".hero .island:visible")).toHaveCount(1);
    await expect(page.locator(".hero-lifted")).toHaveCount(1);
    expect(all(await saved(page)).length).toBe(805);
  },

  "an arc's own button shows its episodes, and another view starts afresh": async ({ open, expect }) => {
    const { page, sail, sea } = await start(open, upTo(266));
    await sail(2);
    await button(page, "See its episodes").tap();
    await expect(page.locator(".log-title:visible")).toHaveText("Summit War0 of 132");
    await expect(cell(page, 385)).toBeInViewport({ ratio: 1 });
    await button(page, "Books").tap();
    await expect(page.locator(".hero")).toBeHidden();
    await button(page, "Home").tap();
    await expect(page.locator(".hero-lifting")).toHaveCount(0);
    await isHome(expect, page, "water7", "267Next episodeWater Seven");
    await stowed(page);
    // A tap on the island does the same as the button, and Home comes home.
    await sail(-1);
    await page.touchscreen.tap(...await sea(0.5));
    await expect(page.locator(".log-title:visible")).toHaveText("Sky IslandCleared");
    await button(page, "Home").tap();
    await expect(page.locator(".hero-lifting")).toHaveCount(0);
    await isHome(expect, page, "water7", "267Next episodeWater Seven");
  },

  "Undo, and a place that moves, bring you back to your own arc": async ({ open, expect, saved }) => {
    const { page, touch, sail } = await start(open, upTo(888));
    await button(page, "Mark watched").tap();
    await button(page, "Sail on").tap();
    await isHome(expect, page, "wano", "890Next episodeWano");
    await sail(2);
    await isAt(expect, page, "elbaf");
    await button(page, "Undo").tap();
    await isHome(expect, page, "whole-cake", "889Next episodeWhole Cake");
    expect(all(await saved(page)).length).toBe(888);
    // The marker on the ring points at another arc, and that's the one to see.
    await sail(-1);
    await isAt(expect, page, "dressrosa");
    const marker = await pointIn(page.locator(".ring-place circle"));
    const ring = await page.locator(".scene").boundingBox();
    await touch.down(marker);
    await touch.move(marker, [ring.x + ring.width * 0.16, ring.y + ring.height * 0.5]);
    await expect(page.locator(".hero-sailing")).toHaveCount(0);
    await expect(page.locator(".up-next")).toContainText("Watched up to");
    await touch.cancel();
    await isHome(expect, page, "whole-cake", "889Next episodeWhole Cake");
    expect(all(await saved(page)).length).toBe(888);
  },

  "a pull runs on into the next sea, and then you can sail from there": async ({ open, expect, saved }) => {
    const { page, touch, sail } = await start(open, upTo(203));
    const [x, y] = await pointIn(page.locator(".pull"), 0.2);
    await touch.down([x, y]);
    await touch.move([x, y], [x + 147, y]);
    await expect(button(page, "Mark 6 watched")).toBeVisible();
    await isAt(expect, page, "water7", "2096 episodesWater Seven");
    await touch.move([x + 147, y], [x + 40, y]);
    await isAt(expect, page, "skypiea", "2052 episodesSky Island");
    await touch.move([x + 40, y], [x + 147, y]);
    await touch.up();
    await button(page, "Sail on").tap();
    await isHome(expect, page, "water7", "210Next episodeWater Seven");
    await sail(-1);
    await isAt(expect, page, "skypiea", "136ClearedSky Island");
    await button(page, "Undo").tap();
    await isHome(expect, page, "skypiea", "204Next episodeSky Island");
    expect(all(await saved(page)).length).toBe(203);
  },

  "every button is within reach wherever you sail, on every phone": async ({ open, expect }) => {
    const { page, swipe } = await start(open, upTo(1000));
    for (const [width, height] of [[320, 454], [320, 568], [390, 664], [820, 1180], [844, 390], [568, 320]]) {
      const size = `${width} by ${height}`;
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => document.querySelector(".hero").style.getPropertyValue("--flag") === `${document.querySelector(".hero-flag").offsetWidth}px`), { message: size }).toBe(true);
      const sea = page.locator(".hero > .scenery");
      const wide = (await sea.boundingBox()).width;
      await swipe(await pointIn(sea, 0.9, 0.5), [-0.6 * wide, 0]);
      await isAt(expect, page, "egghead", "108670 episodesEgghead");
      const tabs = await page.locator(".tabs").boundingBox();
      for (const name of ["See its episodes", "Back to 1001"]) {
        await expect(button(page, name), size).toBeInViewport({ ratio: 1 });
        const { y, height: tall } = await button(page, name).boundingBox();
        expect(y + tall, size).toBeLessThanOrEqual(tabs.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), size).toBe(0);
      await button(page, "Back to 1001").tap();
      await isHome(expect, page, "wano");
    }
  },

  "on a computer it sails with the mouse, and opens the arc beside it": async ({ open, expect }) => {
    const page = await open({ seed: upTo(266) });
    await expect(page.locator(".hero-arriving")).toHaveCount(0);
    const [x, y] = await pointIn(page.locator(".hero > .scenery"), 0.8, 0.6);
    const drag = async (far) => {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + far, y, { steps: 8 });
      await page.waitForTimeout(110);
      await page.mouse.up();
    };
    await drag(-350);
    await isAt(expect, page, "thriller-bark", "32659 episodesThriller Bark");
    await button(page, "See its episodes").click();
    await expect(page.locator("#arc-thriller-bark .episodes")).toBeVisible();
    expect(new URL(page.url()).hash).toBe("#thriller-bark");
    // It stays where it is while you look around beside it.
    await isAt(expect, page, "thriller-bark");
    await page.locator('#arc-thriller-bark .episode[data-n="326"]').click();
    await isAt(expect, page, "thriller-bark", "3261 of 59 watchedThriller Bark");
    await button(page, "Back to 267").click();
    await isHome(expect, page, "water7", "267Next episodeWater Seven");
  },

  "the sea explains itself once, as the last of the three": async ({ open, expect }) => {
    const page = await open({ mobile: true, clock: true, init: () => location.protocol !== "about:" && !localStorage.getItem("op-tracker-hints") && localStorage.setItem("op-tracker-hints", '["pull","lift"]') });
    await page.clock.runFor(4000);
    await expect(page.locator(".hint")).toHaveText("Swipe the sea to see the other arcs");
    await page.clock.runFor(3000);
    await page.reload();
    await page.clock.runFor(5000);
    await expect(page.locator(".hint")).toHaveCount(0);
  },
};
