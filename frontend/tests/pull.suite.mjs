// Pulling along the red button, which marks a few episodes at once.
import { finger, pointIn } from "./fingers.mjs";

const ARCS = { "east-blue": [1, 61], alabasta: [62, 135], skypiea: [136, 206], water7: [207, 325], "thriller-bark": [326, 384], "summit-war": [385, 516], "fishman-island": [517, 574], dressrosa: [575, 746], "whole-cake": [747, 889], wano: [890, 1085], egghead: [1086, 1155], elbaf: [1156, 1180] };
const upTo = (last, but = []) => ({
  watchedByArc: Object.fromEntries(Object.entries(ARCS).map(([id, [from, to]]) => [id, Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((n) => n <= last && !but.includes(n))])),
});
const all = (data) => Object.values(data.watchedByArc).flat();
const red = (page) => page.locator(".pull");
const number = (page) => page.locator(".numeral > span:not(.odometer)");
const button = (page, name) => page.getByRole("button", { name, exact: true });
// How far to pull for this many: 12 px before it counts, and 27 for each.
const far = (many) => 12 + 27 * (many - 1);

export default {
  "a pull marks as many as it says, and one Undo brings them all back": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, seed: upTo(266) });
    const touch = await finger(page);
    const [x, y] = await pointIn(red(page), 0.2);
    await touch.down([x, y]);
    await touch.move([x, y], [x + far(6), y]);
    await expect(button(page, "Mark 6 watched")).toBeVisible();
    await touch.move([x + far(6), y], [x + far(4), y + 3]);
    await expect(button(page, "Mark 4 watched")).toBeVisible();
    await expect(number(page)).toHaveText("270");
    await expect(page.locator(".up-next-where")).toContainText("4 episodes");
    expect(all(await saved(page)).length).toBe(266);
    await touch.up();
    await expect(page.getByRole("status")).toContainText("Episodes 267 to 270 watched.");
    await expect(page.locator(".numeral")).toHaveText("271");
    await expect(button(page, "Mark watched")).toBeVisible();
    expect(all(await saved(page))).toEqual(all(upTo(270)));
    await button(page, "Undo").tap();
    await expect(page.locator(".numeral")).toHaveText("267");
    expect(all(await saved(page))).toEqual(all(upTo(266)));
  },

  "it works to the left too, and with a mouse": async ({ open, expect, saved }) => {
    const page = await open({ seed: upTo(266) });
    const [x, y] = await pointIn(red(page), 0.8);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - far(3), y, { steps: 5 });
    await expect(button(page, "Mark 3 watched")).toBeVisible();
    await page.mouse.up();
    await expect(page.locator(".numeral")).toHaveText("270");
    expect(all(await saved(page)).length).toBe(269);
  },

  "a pull can be taken back, and a cancelled one marks nothing": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, seed: upTo(266) });
    const touch = await finger(page);
    const [x, y] = await pointIn(red(page), 0.2);
    const pulled = [x + far(4), y];
    const untouched = async () => {
      await expect(page.locator(".numeral")).toHaveText("267");
      await expect(button(page, "Mark watched")).toBeVisible();
      await expect(page.locator(".pull-drop")).toHaveCount(0);
      expect(all(await saved(page)).length).toBe(266);
    };
    // Well off the button it lets go, and back on it holds again.
    await touch.down([x, y]);
    await touch.move([x, y], pulled);
    await touch.move(pulled, [pulled[0], y - 140]);
    await expect(number(page)).toHaveText("267");
    await touch.move([pulled[0], y - 140], pulled);
    await expect(button(page, "Mark 4 watched")).toBeVisible();
    await touch.move(pulled, [pulled[0], y - 140]);
    await touch.up();
    await untouched();
    // A call that comes in.
    await touch.down([x, y]);
    await touch.move([x, y], pulled);
    await expect(button(page, "Mark 4 watched")).toBeVisible();
    await touch.cancel();
    await untouched();
    // Turning the phone.
    await touch.down([x, y]);
    await touch.move([x, y], pulled);
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(button(page, "Mark watched")).toBeVisible();
    await touch.up();
    await untouched();
  },

  "it runs on into the next arc, and the cleared one still raises its flag": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, seed: upTo(323) });
    const touch = await finger(page);
    const [x, y] = await pointIn(red(page), 0.2);
    await touch.down([x, y]);
    await touch.move([x, y], [x + far(4), y]);
    await expect(number(page)).toHaveText("327");
    await expect(page.locator(".hero")).toHaveAttribute("data-arc", "thriller-bark");
    await touch.up();
    await expect(page.getByRole("dialog")).toContainText("Water Seven / Enies Lobby cleared");
    await expect(page.locator(".toast")).toHaveCount(0);
    await button(page, "Sail on").tap();
    await expect(page.locator(".numeral")).toHaveText("328");
    await button(page, "Undo").tap();
    await expect(page.locator(".numeral")).toHaveText("324");
    await expect(page.locator(".hero")).toHaveAttribute("data-arc", "water7");
    expect(all(await saved(page))).toEqual(all(upTo(323)));
  },

  "a tap that clears an arc can be undone after the flag": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, seed: upTo(324) });
    await button(page, "Mark watched").tap();
    await button(page, "Sail on").tap();
    await button(page, "Undo").tap();
    await expect(page.locator(".numeral")).toHaveText("325");
    expect(all(await saved(page)).length).toBe(324);
  },

  "it goes over the gaps and stops at the newest episode": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, seed: upTo(1180, [5, 700, 1180]) });
    const touch = await finger(page);
    const box = await red(page).boundingBox();
    const [x, y] = [box.x + 30, box.y + 30];
    const end = [box.x + box.width - 4, y];
    await touch.down([x, y]);
    await touch.move([x, y], [x + far(2), y]);
    await expect(number(page)).toHaveText("700");
    // At the end of the button the count runs on by itself.
    await touch.move([x + far(2), y], end);
    await page.waitForTimeout(600);
    await expect(button(page, "Mark 3 watched")).toBeVisible();
    await expect(number(page)).toHaveText("1180");
    await touch.up();
    await button(page, "Sail on").tap();
    await expect(page.locator(".up-next-where")).toContainText("Caught up with");
    await expect(red(page)).toHaveCount(0);
    expect(all(await saved(page)).length).toBe(1180);
    await button(page, "Undo").tap();
    await expect(page.locator(".numeral")).toHaveText("5");
    expect(all(await saved(page)).length).toBe(1177);
  },

  "a tap, a press that rests and the keyboard mark one": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true });
    const touch = await finger(page);
    await button(page, "Mark watched").tap();
    await expect(page.locator(".numeral")).toHaveText("2");
    await touch.down(await pointIn(red(page)));
    await expect(page.locator(".pull-on")).toHaveCount(1);
    await touch.up();
    await expect(page.locator(".numeral")).toHaveText("3");
    await red(page).press("Enter");
    await expect(page.locator(".numeral")).toHaveText("4");
    await red(page).press("Space");
    await expect(page.locator(".numeral")).toHaveText("5");
    expect(all(await saved(page))).toEqual([1, 2, 3, 4]);
  },

  "the gesture is explained once, and only when nothing's going on": async ({ open, expect }) => {
    const page = await open({ mobile: true, clock: true });
    const hint = page.locator(".hint");
    await page.clock.runFor(2000);
    await page.touchscreen.tap(200, 30);
    await page.clock.runFor(2000);
    await expect(hint).toHaveCount(0);
    await page.clock.runFor(1500);
    await expect(hint).toHaveText("Pull along the button to mark more");
    await page.clock.runFor(3000);
    await expect(hint).toHaveCount(1);
    await page.touchscreen.tap(200, 30);
    await expect(hint).toHaveCount(0);
    await page.reload();
    await page.clock.runFor(5000);
    await expect(page.getByText("Pull along the button")).toHaveCount(0);
  },
};
