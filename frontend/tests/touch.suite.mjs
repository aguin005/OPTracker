// Real touch events through the browser's input pipeline, so a swipe scrolls
// and a held finger behaves like one.
const finger = async (page) => {
  const session = await page.context().newCDPSession(page);
  const send = (type, x, y) => session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
  return {
    down: ([x, y]) => send("touchStart", x, y),
    async move([x1, y1], [x2, y2]) {
      for (let i = 1; i <= 8; i++) await send("touchMove", x1 + ((x2 - x1) * i) / 8, y1 + ((y2 - y1) * i) / 8);
    },
    up: () => send("touchEnd"),
  };
};
const cell = (page, n) => page.locator(`.episode[data-n="${n}"]`);
const middle = async (locator) => {
  await locator.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = await locator.boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};

export default {
  "a tap toggles an episode once": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, hash: "summit-war" });
    await cell(page, 402).tap();
    await expect(cell(page, 402)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await saved(page)).watchedByArc["summit-war"]).toEqual([402]);
    await cell(page, 402).tap();
    await expect(cell(page, 402)).toHaveAttribute("aria-pressed", "false");
  },

  "a swipe over the grid scrolls and marks nothing": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "summit-war", clock: true });
    const touch = await finger(page);
    const [x, y] = await middle(cell(page, 455));
    const before = await page.evaluate(() => scrollY);
    await touch.down([x, y]);
    await touch.move([x, y], [x, y - 220]);
    await touch.up();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100);
    await page.clock.runFor(1000);
    await expect(page.locator('.episode[aria-pressed="true"]')).toHaveCount(0);
  },

  "holding and then dragging paints a run without scrolling": async ({ open, expect, range, saved }) => {
    const page = await open({ mobile: true, hash: "summit-war" });
    const touch = await finger(page);
    const from = await middle(cell(page, 443));
    const box = await cell(page, 463).boundingBox();
    const to = [box.x + box.width / 2, box.y + box.height / 2];
    const before = await page.evaluate(() => scrollY);
    await touch.down(from);
    await expect(cell(page, 443)).toHaveAttribute("aria-pressed", "true");
    await touch.move(from, [to[0], from[1]]);
    await touch.move([to[0], from[1]], to);
    await touch.up();
    await expect(cell(page, 463)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await saved(page)).watchedByArc["summit-war"]).toContain(443);
    expect(await page.evaluate(() => scrollY)).toBe(before);
  },

  "a tap right after a fast drag still counts": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    const touch = await finger(page);
    const flick = async (from, to) => {
      await touch.down(from);
      await touch.move(from, to);
      await touch.up();
    };
    const tab = (name) => page.getByRole("button", { name, exact: true });
    const [home, flag] = [await middle(tab("Home")), await middle(tab("Flag"))];
    await flick(home, flag);
    await expect(tab("Flag")).toHaveAttribute("aria-current", "page");
    await tab("Books").tap();
    await expect(tab("Books")).toHaveAttribute("aria-current", "page");
    await tab("Home").tap();

    // The message is pulled away to get at the button behind it.
    await page.getByRole("button", { name: "Mark watched" }).tap();
    const [x, y] = await middle(page.locator(".toast p"));
    await flick([x, y], [x, y + 80]);
    await page.getByRole("button", { name: "Set your place" }).tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).tap();

    // And the ring's marker, which asks where you are when it's let go.
    const place = await page.locator(".ring-place > circle").boundingBox();
    const from = [place.x + place.width / 2, place.y + place.height / 2];
    await flick(from, [from[0] + 20, from[1] - 90]);
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  },

  "a tap shelves a book": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, hash: "books" });
    await page.locator('.book[data-n="33"]').tap();
    await expect.poll(async () => (await saved(page)).ownedOmnibus).toEqual([33]);
  },

  "a raised flag is whole on a phone": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, hash: "water7", seed: { watchedByArc: { water7: range(207, 324) } } });
    for (const [width, height] of [[320, 568], [360, 640], [390, 664], [390, 844], [844, 390]]) {
      await page.setViewportSize({ width, height });
      await cell(page, 325).tap();
      const flag = page.getByRole("dialog");
      await expect(flag).toBeVisible();
      expect(await flag.locator("svg").first().evaluate((svg) => svg.getBoundingClientRect().top), `${width} by ${height}`).toBeGreaterThanOrEqual(0);
      await expect(flag.getByRole("button")).toBeInViewport({ ratio: 1 });
      await flag.getByRole("button").tap();
      await cell(page, 325).tap();
    }
  },

  "after clearing an arc the next one is on screen": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, hash: "episodes", seed: { watchedByArc: { "east-blue": range(1, 60) } } });
    await cell(page, 61).tap();
    await page.getByRole("button", { name: "Sail on" }).tap();
    await expect(page.locator("#arc-alabasta .arc-row")).toBeInViewport({ ratio: 0.95 });
    await expect(cell(page, 62)).toBeInViewport({ ratio: 0.95 });
  },

  "an arc opened from a link keeps clear of the notch": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 59, bottom: 34 } });
    const point = await page.locator(".ring-arc").nth(9).locator(".ring-hit").evaluate((path) => {
      const at = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM());
      return [at.x, at.y];
    });
    await page.touchscreen.tap(...point);
    await expect(page).toHaveURL(/#wano$/);
    await expect.poll(async () => Math.round((await page.locator("#arc-wano .arc-row").boundingBox()).y)).toBe(59);
  },

  "episode numbers keep apart on the narrowest phones": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "egghead" });
    for (const width of [320, 344, 360, 390]) {
      await page.setViewportSize({ width, height: 640 });
      const spare = await page.evaluate(async () => {
        await document.fonts.ready;
        const text = document.createRange();
        return Math.min(...[...document.querySelectorAll(".episode")].map((button) => {
          text.selectNodeContents(button.firstElementChild);
          return button.getBoundingClientRect().width - text.getBoundingClientRect().width;
        }));
      });
      expect(spare, `${width} wide`).toBeGreaterThan(2);
    }
  },

  "numbers stay on their bone, also at its ends": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, hash: "wano", seed: { watchedByArc: { wano: range(890, 1085) } } });
    for (const width of [320, 390, 430]) {
      await page.setViewportSize({ width, height: 640 });
      const spare = await page.evaluate(async () => {
        await document.fonts.ready;
        const text = document.createRange();
        return Math.min(...[...document.querySelectorAll(".run-starts, .run-ends")].map((button) => {
          text.selectNodeContents(button.firstElementChild);
          const [cell, number, shaft] = [button.getBoundingClientRect(), text.getBoundingClientRect(), getComputedStyle(button, "::before")];
          return Math.min(number.left - cell.left - parseFloat(shaft.left), cell.right - parseFloat(shaft.right) - number.right);
        }));
      });
      expect(spare, `${width} wide`).toBeGreaterThan(0);
    }
  },

  "nothing needs sideways scrolling on a narrow phone": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await page.setViewportSize({ width: 320, height: 568 });
    for (const name of ["Home", "Episodes", "Books", "Flag"]) {
      await page.getByRole("navigation").getByRole("button", { name }).tap();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await page.getByRole("navigation").getByRole("button", { name: "Home" }).tap();
    await expect(page.getByRole("button", { name: "Mark watched" })).toBeInViewport({ ratio: 1 });
  },
};
