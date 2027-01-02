// Pulling the flag up on a phone, to get at the episodes on the sea behind it.
import { finger, pointIn } from "./fingers.mjs";

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const ARCS = { "east-blue": [1, 61], alabasta: [62, 135], skypiea: [136, 206], water7: [207, 325], "thriller-bark": [326, 384], "summit-war": [385, 516], "fishman-island": [517, 574], dressrosa: [575, 746], "whole-cake": [747, 889], wano: [890, 1085], egghead: [1086, 1155], elbaf: [1156, 1180] };
const upTo = (last) => ({ watchedByArc: Object.fromEntries(Object.entries(ARCS).map(([id, [from, to]]) => [id, range(from, to).filter((n) => n <= last)])) });
const all = (data) => Object.values(data.watchedByArc).flat();
const cell = (page, n) => page.locator(`.log .episode[data-n="${n}"]`);
// The arcs on either side are there too, out of sight, for sailing to.
const log = (page) => page.locator(".log:visible");
const title = (page) => page.locator(".log-title:visible");
const button = (page, name) => page.getByRole("button", { name, exact: true });

async function start(open, seed, size) {
  const page = await open({ mobile: true, seed });
  if (size) await page.setViewportSize(size);
  await page.locator(".log .episode").first().waitFor({ state: "attached" });
  const touch = await finger(page);
  const height = (await page.locator(".hero-flag").boundingBox()).height;
  // From between the bones, where there's nothing else to touch.
  const from = await pointIn(page.locator(".hero-flag"), 0.5, 0.75);
  return {
    page, touch, from,
    to: (part) => [from[0] + 4, from[1] - part * height],
    async raise() {
      await touch.down(from);
      await touch.move(from, [from[0] + 4, from[1] - 0.6 * height]);
      await touch.up();
    },
  };
}
const isUp = async (expect, page) => {
  await expect(page.locator(".hero-lifted")).toHaveCount(1);
  await expect(log(page)).toHaveCount(1);
  await expect(page.locator(".scene")).toHaveCSS("opacity", "0");
};
const isDown = async (expect, page) => {
  await expect(page.locator(".hero-lifting")).toHaveCount(0);
  await expect(log(page)).toHaveCount(0);
  await expect(page.locator(".scene")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".numeral")).toBeInViewport({ ratio: 1 });
};

export default {
  "pulled up, it shows the episodes, and they're marked like in Episodes": async ({ open, expect, saved }) => {
    const { page, touch, raise } = await start(open, upTo(266));
    await isDown(expect, page);
    await raise();
    await isUp(expect, page);
    await expect(title(page)).toHaveText("Water Seven / Enies Lobby60 of 119");
    await expect(cell(page, 267)).toHaveAccessibleName("Episode 267, next up");
    await expect(cell(page, 267)).toBeInViewport({ ratio: 1 });
    await cell(page, 267).tap();
    await expect(title(page)).toContainText("61 of 119");
    await cell(page, 271).tap();
    await button(page, "Mark 3 before it").tap();
    expect(all(await saved(page))).toEqual(all(upTo(271)));
    // Held and dragged, it marks a run.
    const [a, b] = [await pointIn(cell(page, 273)), await pointIn(cell(page, 276))];
    await touch.down(a);
    await expect(cell(page, 273)).toHaveAttribute("aria-pressed", "true");
    await touch.move(a, b);
    await touch.up();
    await expect(cell(page, 276)).toHaveAttribute("aria-pressed", "true");
    expect((await saved(page)).watchedByArc.water7.slice(-5)).toEqual([271, 273, 274, 275, 276]);
    // A swipe scrolls, and marks nothing.
    const top = () => page.locator(".log-scroll:visible").evaluate((element) => element.scrollTop);
    const before = await top();
    await touch.down(b);
    await touch.move(b, [b[0], b[1] - 120]);
    await touch.up();
    await expect.poll(top).toBeGreaterThan(before + 50);
    await isUp(expect, page);
    expect(all(await saved(page)).length).toBe(275);
  },

  "let go too early, or called off, it falls back": async ({ open, expect, saved }) => {
    const { page, touch, from, to } = await start(open, upTo(266));
    await touch.down(from);
    await touch.move(from, to(0.3));
    await expect(page.locator(".hero-lifting")).toHaveCount(1);
    await page.waitForTimeout(120);
    await touch.up();
    await isDown(expect, page);
    await touch.down(from);
    await touch.move(from, to(0.6));
    await touch.cancel();
    await isDown(expect, page);
    // Turned on the way up.
    await touch.down(from);
    await touch.move(from, to(0.6));
    await page.setViewportSize({ width: 844, height: 390 });
    await touch.up();
    await isDown(expect, page);
    await page.setViewportSize({ width: 390, height: 664 });
    // A second finger on the red button doesn't mark anything.
    await touch.down(from);
    await touch.move(from, to(0.3));
    await touch.on("touchStart", [to(0.3), await pointIn(page.locator(".pull"))]);
    await touch.on("touchEnd", [to(0.3)]);
    await page.waitForTimeout(120);
    await touch.up();
    await isDown(expect, page);
    await button(page, "Mark watched").tap();
    expect(all(await saved(page)).length).toBe(267);
  },

  "there's more than one way down": async ({ open, expect }) => {
    const { page, touch, raise } = await start(open, upTo(266));
    const pullDown = async (at) => {
      await touch.down(at);
      await touch.move(at, [at[0] + 3, at[1] + 260]);
      await touch.up();
    };
    await raise();
    await pullDown([200, 20]);
    await isDown(expect, page);
    await raise();
    await page.touchscreen.tap(200, 20);
    await isDown(expect, page);
    await raise();
    await button(page, "Home").tap();
    await isDown(expect, page);
    await raise();
    await button(page, "Lower the flag").press("Enter");
    await isDown(expect, page);
    // Among the episodes it scrolls, until they're at the top.
    await raise();
    await isUp(expect, page);
    const scroller = page.locator(".log-scroll:visible");
    const [x, y] = await pointIn(scroller, 0.5, 0.2);
    expect(await scroller.evaluate((element) => element.scrollTop)).toBeGreaterThan(40);
    await touch.down([x, y]);
    await touch.move([x, y], [x, y + 60]);
    await touch.up();
    await isUp(expect, page);
    await scroller.evaluate((element) => element.scrollTo(0, 0));
    await pullDown([x, y]);
    await isDown(expect, page);
    // And another view and back.
    await raise();
    await button(page, "Books").tap();
    await expect(page.locator(".log")).toHaveCount(0);
    await button(page, "Home").tap();
    await isDown(expect, page);
    await page.locator(".log .episode").first().waitFor({ state: "attached" });
    await raise();
    await isUp(expect, page);
  },

  "the red button marks from up there too, and a pull shows among the episodes": async ({ open, expect, saved }) => {
    const { page, touch, raise } = await start(open, upTo(266));
    await raise();
    await button(page, "Mark watched").tap();
    await expect(cell(page, 268)).toHaveAccessibleName("Episode 268, next up");
    await button(page, "Undo").tap();
    await expect(cell(page, 267)).toHaveAccessibleName("Episode 267, next up");
    const [x, y] = await pointIn(page.locator(".pull"), 0.2);
    await touch.down([x, y]);
    await touch.move([x, y], [x + 93, y]);
    await expect(button(page, "Mark 4 watched")).toBeVisible();
    await expect(cell(page, 270)).toHaveAttribute("aria-pressed", "true");
    await expect(cell(page, 271)).toHaveAccessibleName("Episode 271, next up");
    expect(all(await saved(page)).length).toBe(266);
    await touch.move([x + 93, y], [x + 93, y - 140]);
    await expect(cell(page, 267)).toHaveAttribute("aria-pressed", "false");
    await touch.move([x + 93, y - 140], [x + 93, y]);
    await touch.up();
    await expect(cell(page, 270)).toHaveAttribute("aria-pressed", "true");
    expect(all(await saved(page)).length).toBe(270);
    await button(page, "Undo").tap();
    await isUp(expect, page);
    await page.touchscreen.tap(200, 20);
    await isDown(expect, page);
    await expect(page.locator(".numeral")).toHaveText("267");
  },

  "a cleared arc makes room for the next one": async ({ open, expect, saved }) => {
    const { page, raise } = await start(open, upTo(325 - 2));
    await raise();
    await button(page, "Mark all 119").tap();
    await button(page, "Sail on").tap();
    await isUp(expect, page);
    await expect(title(page)).toHaveText("Thriller Bark0 of 59");
    await expect(cell(page, 326)).toBeInViewport({ ratio: 1 });
    await button(page, "Undo").tap();
    await expect(title(page)).toContainText("Water Seven");
    await expect(cell(page, 324)).toBeInViewport({ ratio: 1 });
    expect(all(await saved(page)).length).toBe(323);
  },

  "it lifts with nothing watched, and with everything": async ({ open, expect }) => {
    for (const [last, words] of [[0, "East Blue0 of 61"], [1180, "ElbafCleared"]]) {
      const { page, raise } = await start(open, upTo(last));
      await raise();
      await isUp(expect, page);
      await expect(title(page)).toHaveText(words);
      await expect(cell(page, last || 1)).toBeInViewport({ ratio: 1 });
      await page.touchscreen.tap(200, 20);
      await isDown(expect, page);
    }
  },

  "all of it is within reach on every phone, upright and on its side": async ({ open, expect }) => {
    const { page, touch } = await start(open, upTo(1000));
    for (const [width, height] of [[320, 454], [320, 568], [390, 560], [430, 932], [820, 1180], [844, 390], [667, 375], [568, 320]]) {
      const size = `${width} by ${height}`;
      await page.setViewportSize({ width, height });
      await expect.poll(() => page.evaluate(() => {
        const hero = document.querySelector(".hero");
        return hero.style.getPropertyValue("--flag") === `${hero.querySelector(".hero-flag").offsetWidth}px` && hero.className.includes("hero-lifts");
      }), { message: size }).toBe(true);
      await expect(page.locator(".hero-lifting"), size).toHaveCount(0);
      // Above the message about the episode before.
      const from = await pointIn(page.locator(".hero-flag"), 0.5, 0.4);
      await touch.down(from);
      await touch.move(from, [from[0], from[1] - height * 0.55]);
      await touch.up();
      await expect(log(page), size).toHaveCount(1);
      await expect(cell(page, 1001), size).toBeInViewport({ ratio: 1 });
      const boxes = await page.evaluate(() => Object.fromEntries([".hem", ".log-title", ".log-scroll", ".pull", ".deck-foot", ".tabs"].map((selector) => {
        const seen = [...document.querySelectorAll(selector)].find((element) => getComputedStyle(element).visibility === "visible");
        return [selector, seen.getBoundingClientRect().toJSON()];
      })));
      expect(boxes[".log-scroll"].height, size).toBeGreaterThan(100);
      expect(boxes[".log-title"].top, size).toBeGreaterThanOrEqual(boxes[".hem"].bottom - 1);
      // Nothing lies over the episodes, whether they're above the button or beside it.
      const beside = boxes[".log-scroll"].right <= boxes[".pull"].left;
      expect(boxes[".log-scroll"].bottom, size).toBeLessThanOrEqual(beside ? boxes[".tabs"].top : boxes[".pull"].top);
      expect(boxes[".deck-foot"].bottom, size).toBeLessThanOrEqual(boxes[".tabs"].top);
      const on = await cell(page, 1002).getAttribute("aria-pressed");
      await cell(page, 1002).tap();
      await expect(cell(page, 1002), size).toHaveAttribute("aria-pressed", on === "true" ? "false" : "true");
      await button(page, "Home").tap();
    }
  },

  "where the first screen doesn't fit, it still scrolls": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await page.setViewportSize({ width: 568, height: 240 });
    const touch = await finger(page);
    await touch.down([440, 60]);
    await touch.move([440, 60], [440, 10]);
    await touch.up();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20);
    await expect(page.locator(".hero-lifts")).toHaveCount(0);
  },

  "the flag explains itself once, after the button has": async ({ open, expect }) => {
    const page = await open({ mobile: true, clock: true, init: () => location.protocol !== "about:" && !localStorage.getItem("op-tracker-hints") && localStorage.setItem("op-tracker-hints", '["pull"]') });
    await page.clock.runFor(4000);
    await expect(page.locator(".hint")).toHaveText("Pull the flag up to see the episodes");
    await page.clock.runFor(3000);
    await page.reload();
    await page.clock.runFor(5000);
    await expect(page.getByText("Pull the flag up")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("op-tracker-hints"))).toContain("lift");
  },

  "on a computer the episodes are beside the flag, and it stays": async ({ open, expect }) => {
    const page = await open({ seed: upTo(266) });
    await expect(page.locator(".hero-arriving")).toHaveCount(0);
    const [x, y] = await pointIn(page.locator(".hero-flag"), 0.5, 0.75);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y - 300, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
    await expect(page.locator(".log")).toHaveCount(0);
    await expect(page.locator(".scene")).toBeInViewport({ ratio: 1 });
  },
};
