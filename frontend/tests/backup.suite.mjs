import { readFileSync } from "node:fs";

const SEED = { watchedByArc: { dressrosa: [601, 602, 603] }, ownedOmnibus: [24] };
const pick = (page, body) =>
  page.locator("input[type=file]").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(typeof body === "string" ? body : JSON.stringify(body)) });

export default {
  "export downloads a dated copy of everything": async ({ open, expect }) => {
    const page = await open({ seed: SEED, hash: "flag", time: "2031-03-09T12:00:00Z" });
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export backup" }).click()]);
    expect(download.suggestedFilename()).toBe("one-piece-tracker-2031-03-09.json");
    expect(JSON.parse(readFileSync(await download.path(), "utf8"))).toEqual({ version: 1, ...SEED });
  },

  "a backup is dated by your own calendar": async ({ open, expect }) => {
    for (const [timezoneId, time, day] of [["America/Los_Angeles", "2031-01-01T04:00:00Z", "2030-12-31"], ["Asia/Tokyo", "2031-02-28T16:00:00Z", "2031-03-01"]]) {
      const page = await open({ hash: "flag", timezoneId, time });
      const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export backup" }).click()]);
      expect(download.suggestedFilename()).toBe(`one-piece-tracker-${day}.json`);
    }
  },

  "on a phone export goes to the share sheet": async ({ open, expect }) => {
    const page = await open({ seed: SEED, hash: "flag", mobile: true, time: "2031-03-09T12:00:00Z" });
    await page.evaluate(() => {
      navigator.canShare = () => true;
      navigator.share = async ({ files }) => (window.shared = { name: files[0].name, text: await files[0].text() });
    });
    await page.getByRole("button", { name: "Export backup" }).tap();
    await expect.poll(() => page.evaluate(() => window.shared?.name)).toBe("one-piece-tracker-2031-03-09.json");
    expect(JSON.parse(await page.evaluate(() => window.shared.text))).toEqual({ version: 1, ...SEED });
  },

  "import asks first, replaces everything and can be undone": async ({ open, expect, saved }) => {
    const page = await open({ seed: SEED, hash: "flag" });
    const backup = { version: 1, watchedByArc: { egghead: [1090, 1091] }, ownedOmnibus: [36, 37] };
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Import backup" }).click();
    await chooser;
    const ask = page.getByRole("dialog", { name: "Replace your progress with this backup?" });
    await pick(page, backup);
    await expect(ask).toContainText("The backup has 2 episodes and 2 omnibus volumes.");
    await ask.getByRole("button", { name: "Cancel" }).click();
    await expect.poll(() => saved(page)).toEqual({ version: 1, ...SEED });
    await pick(page, backup);
    await ask.getByRole("button", { name: "Replace" }).click();
    await expect.poll(() => saved(page)).toEqual(backup);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(() => saved(page)).toEqual({ version: 1, ...SEED });
  },

  "a backup from the old server imports, minus what does not fit": async ({ open, expect, saved }) => {
    const page = await open({ hash: "flag" });
    await pick(page, { arcs: [{ arcId: "skypiea", watchedEpisodes: [150, 151, 4000] }], ownedOmnibus: [10, 77] });
    await expect(page.getByRole("dialog")).toContainText("The backup has 2 episodes and 2 omnibus volumes.");
    await page.getByRole("button", { name: "Replace" }).click();
    await expect.poll(async () => (await saved(page)).watchedByArc.skypiea).toEqual([150, 151, 4000]);
    await expect(page.locator(".rank-link")).toContainText("Rookie Pirate");
    // Volume 77 does not exist, so only one book counts.
    await page.getByRole("button", { name: "Books" }).click();
    await expect(page.locator(".head-stat")).toHaveText("1 of 38 on your shelf");
  },

  "a file that is not a backup is refused": async ({ open, expect, saved }) => {
    const page = await open({ seed: SEED, hash: "flag" });
    for (const body of ["not json at all", { hello: 1 }]) {
      await page.reload();
      await pick(page, body);
      await expect(page.getByRole("status")).toContainText("That file isn't a One Piece Tracker backup.");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }
    await expect.poll(() => saved(page)).toEqual({ version: 1, ...SEED });
  },

  "start over asks first, erases and can be undone": async ({ open, expect, saved }) => {
    const page = await open({ seed: SEED, hash: "flag" });
    const ask = page.getByRole("dialog", { name: "Erase everything and start over?" });
    await page.getByRole("button", { name: "Start over" }).click();
    await expect(ask).toContainText("This clears 3 episodes and 1 omnibus volume from this browser.");
    await expect(ask.getByRole("button", { name: "Cancel" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(ask).toHaveCount(0);
    await expect.poll(() => saved(page)).toEqual({ version: 1, ...SEED });
    await page.getByRole("button", { name: "Start over" }).click();
    await ask.getByRole("button", { name: "Erase everything" }).click();
    await expect.poll(() => saved(page)).toEqual({ version: 1, watchedByArc: {}, ownedOmnibus: [] });
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(() => saved(page)).toEqual({ version: 1, ...SEED });
  },

  "storage that fills up later is explained, until saving works again": async ({ open, expect, errors, saved }) => {
    const page = await open();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await page.evaluate(() => {
      window.setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    });
    await page.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.getByRole("alert")).toContainText("couldn't be saved");
    for (const message of errors.splice(0)) expect(message).toContain("Couldn't save progress");
    await page.evaluate(() => { Storage.prototype.setItem = window.setItem; });
    await page.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.getByRole("alert")).toHaveCount(0);
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"]).toEqual([1, 2]);
  },

  "blocked storage is explained": async ({ open, expect, errors }) => {
    const page = await open({ init: () => (Storage.prototype.setItem = () => { throw new Error("blocked"); }) });
    await expect(page.getByRole("alert")).toContainText("your progress will be lost when you close this page");
    await page.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.locator(".numeral")).toHaveText("2");
    for (const message of errors.splice(0)) expect(message).toContain("Couldn't save progress");
  },
};
