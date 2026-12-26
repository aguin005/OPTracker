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

  "a tap shelves a book": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true, hash: "books" });
    await page.locator('.book[data-n="33"]').tap();
    await expect.poll(async () => (await saved(page)).ownedOmnibus).toEqual([33]);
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
