const book = (page, n) => page.locator(`.book[data-n="${n}"]`);

export default {
  "tapping a book shelves it and takes it off again": async ({ open, expect, saved }) => {
    const page = await open({ hash: "books" });
    await expect(page.locator(".book")).toHaveCount(38);
    await expect(book(page, 14)).toHaveAccessibleName("Omnibus 14, volumes 40 to 42");
    await book(page, 14).click();
    await expect(book(page, 14)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".head-stat")).toHaveText("1 of 38 on your shelf");
    await expect.poll(async () => (await saved(page)).ownedOmnibus).toEqual([14]);
    await book(page, 14).click();
    await expect.poll(async () => (await saved(page)).ownedOmnibus).toEqual([]);
  },

  "every book carries the volumes inside it, and the label fits the cover": async ({ open, expect, range }) => {
    for (const mobile of [false, true]) {
      const page = await open({ seed: { ownedOmnibus: range(1, 38) }, hash: "books", mobile });
      await expect(page.locator(".book-label")).toHaveText(range(1, 38).map((n) => `${3 * n - 2}-${3 * n - 1}-${3 * n}`));
      await page.evaluate(() => document.fonts.ready);
      const tooWide = await page.locator(".book").evaluateAll((books) => books.filter((book) => {
        const text = document.createRange();
        text.selectNodeContents(book.querySelector(".book-label"));
        return text.getBoundingClientRect().width > book.getBoundingClientRect().width - 4;
      }).map((book) => book.textContent));
      expect(tooWide).toEqual([]);
    }
  },

  "a keyboard shelves a book and it is still there after a reload": async ({ open, expect }) => {
    const page = await open({ hash: "books" });
    await book(page, 23).focus();
    await page.keyboard.press("Enter");
    await expect(book(page, 23)).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(book(page, 23)).toHaveAttribute("aria-pressed", "true");
  },

  "dragging along a shelf paints the last books and fills it": async ({ open, expect, range, saved }) => {
    const page = await open({ seed: { ownedOmnibus: range(1, 27).concat(range(31, 38)) }, hash: "books" });
    await book(page, 28).scrollIntoViewIfNeeded();
    const from = await book(page, 28).boundingBox();
    const to = await book(page, 30).boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
    await page.mouse.up();
    const flag = page.getByRole("dialog", { name: "The shelf is full" });
    await expect(flag).toContainText("All 38 omnibus volumes are yours.");
    await expect.poll(async () => (await saved(page)).ownedOmnibus).toEqual(range(1, 38));
    await page.keyboard.press("Escape");
    await expect(flag).toHaveCount(0);
  },

  "Undo never takes back a book you shelved in the meantime": async ({ open, expect, saved }) => {
    const page = await open({ mobile: true });
    await page.getByRole("button", { name: "Mark watched" }).tap();
    await page.getByRole("button", { name: "Books" }).tap();
    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    await book(page, 3).tap();
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    await expect.poll(() => saved(page)).toEqual({ version: 1, watchedByArc: { "east-blue": [1] }, ownedOmnibus: [3] });
  },

  "the bounty, rank and flag steps follow your progress": async ({ open, expect, range }) => {
    const page = await open({ seed: { ownedOmnibus: range(1, 19) }, hash: "flag" });
    await expect(page.locator(".head-stat")).toHaveText("3 of 9 steps drawn");
    await expect(page.locator(".bounty-number")).toHaveText("750,000,000");
    await expect(page.locator(".bounty")).toContainText("You're a Supernova, and 30% makes you a Warlord of the Sea.");
    await expect(page.locator(".step-drawn")).toHaveCount(3);
    await expect(page.locator(".steps [aria-current=step]")).toContainText("A jaw underneath");
  },

  "a new visitor starts at the very beginning": async ({ open, expect }) => {
    const page = await open();
    await expect(page.locator(".numeral")).toHaveText("1");
    await expect(page.locator(".up-next-where")).toContainText("East Blue");
    await expect(page.locator(".rank-link")).toContainText("Rookie Pirate");
    await expect(page.getByRole("status")).toBeEmpty();
  },

  "saved progress from an older version is cleaned up and kept": async ({ open, expect, saved }) => {
    const page = await open({ seed: { profile: { name: "Pat Example" }, watchedByArc: { "east-blue": [3, 2, 2, -4, "9"] }, ownedOmnibus: [8, 8] } });
    await expect(page.locator(".numeral")).toHaveText("1");
    await expect.poll(() => saved(page)).toEqual({ version: 1, watchedByArc: { "east-blue": [2, 3] }, ownedOmnibus: [8] });
  },

  "unreadable saved data still opens the app": async ({ open, expect, errors }) => {
    const page = await open({ seed: "{not json" });
    await expect(page.locator(".numeral")).toHaveText("1");
    await expect.poll(() => errors.length).toBeGreaterThan(0);
    for (const message of errors.splice(0)) expect(message).toContain("Couldn't read saved progress");
  },
};
