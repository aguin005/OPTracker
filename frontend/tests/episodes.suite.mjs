const middle = async (locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const cell = (page, n) => page.locator(`.episode[data-n="${n}"]`);

export default {
  "one arc is open at a time, starting with yours": async ({ open, expect, range }) => {
    const page = await open({ seed: { watchedByArc: { "east-blue": range(1, 61) } }, hash: "episodes" });
    await expect(page.locator(".arc-row")).toHaveCount(12);
    await expect(page.locator(".episode")).toHaveCount(74);
    await expect(page.locator(".episode-next")).toHaveAccessibleName("Episode 62, next up");
    await page.locator("#arc-skypiea .arc-row").click();
    await expect(page.locator(".episode")).toHaveCount(71);
    await expect(page).toHaveURL(/#skypiea$/);
    await page.locator("#arc-skypiea .arc-row").click();
    await expect(page.locator(".episode")).toHaveCount(0);
    await expect(page).toHaveURL(/#episodes$/);
  },

  "a click toggles one episode": async ({ open, expect, saved }) => {
    const page = await open({ hash: "skypiea" });
    await cell(page, 143).click();
    await expect(cell(page, 143)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#arc-skypiea .bar-note")).toHaveText("1 of 71");
    await expect(page.locator(".head-stat")).toHaveText("1 of 1,180 watched");
    await cell(page, 143).click();
    await expect(cell(page, 143)).toHaveAttribute("aria-pressed", "false");
    await expect.poll(async () => (await saved(page)).watchedByArc.skypiea).toEqual([]);
  },

  "dragging with a mouse paints a run, and erases one": async ({ open, expect, range, saved }) => {
    const page = await open({ hash: "alabasta" });
    const drag = async (from, to) => {
      await page.mouse.move(...(await middle(cell(page, from))));
      await page.mouse.down();
      await page.mouse.move(...(await middle(cell(page, to))), { steps: 12 });
      await page.mouse.up();
    };
    const watched = async () => (await saved(page)).watchedByArc.alabasta;
    await drag(73, 78);
    await expect.poll(watched).toEqual(range(73, 78));
    await drag(75, 78);
    await expect.poll(watched).toEqual([73, 74]);
  },

  "a quick drag leaves no gaps, and still offers the episodes before it": async ({ open, expect, range, saved }) => {
    const page = await open({ hash: "alabasta" });
    const drag = async (from, to) => {
      await page.mouse.move(...(await middle(cell(page, from))));
      await page.mouse.down();
      await page.mouse.move(...(await middle(cell(page, to))), { steps: 2 });
      await page.mouse.up();
    };
    const watched = async () => (await saved(page)).watchedByArc.alabasta;
    await drag(71, 80);
    await expect.poll(watched).toEqual(range(71, 80));
    await expect(page.getByRole("status")).toBeEmpty();
    await drag(80, 71);
    await expect.poll(watched).toEqual([]);
    await drag(80, 71);
    await expect.poll(watched).toEqual(range(71, 80));
    await page.getByRole("button", { name: "Mark the 70 episodes before it" }).click();
    await expect.poll(watched).toEqual(range(62, 80));
  },

  "arrow keys move around the grid and Enter or Space marks": async ({ open, expect, saved }) => {
    const page = await open({ hash: "alabasta" });
    await cell(page, 62).focus();
    await page.keyboard.press("ArrowRight");
    await expect(cell(page, 63)).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(cell(page, 73)).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Space");
    await expect.poll(async () => (await saved(page)).watchedByArc.alabasta).toEqual([72, 73]);
    await page.keyboard.press("ArrowUp");
    await expect(cell(page, 62)).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(cell(page, 62)).toBeFocused();
    // Alt and an arrow is the browser's own way back.
    await page.keyboard.press("Alt+ArrowRight");
    await expect(cell(page, 62)).toBeFocused();
  },

  "an arc links to the books that cover it": async ({ open, expect }) => {
    const page = await open({ hash: "wano" });
    await page.getByRole("button", { name: "Read it in volumes 91 to 105" }).click();
    await expect(page).toHaveURL(/#books$/);
    await expect(page.locator(".head h2")).toHaveText("Books");
  },

  "the books of an arc are on screen when you come from it": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "wano" });
    await page.getByRole("button", { name: "Read it in volumes" }).tap();
    await expect(page.locator('.shelf[data-arc="wano"]')).toBeInViewport({ ratio: 1 });
  },

  "another open tab stays in step": async ({ open, expect }) => {
    const page = await open();
    const other = await page.context().newPage();
    await other.goto(page.url());
    await other.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.locator(".numeral")).toHaveText("2");
    await expect(page.getByRole("status")).toBeEmpty();
  },
};
