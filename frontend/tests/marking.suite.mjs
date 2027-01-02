export default {
  "Mark watched saves the episode, moves on and can be undone": async ({ open, expect, range, saved }) => {
    const page = await open({ seed: { watchedByArc: { "east-blue": range(1, 17) } } });
    await expect(page.locator(".numeral")).toHaveText("18");
    await page.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.locator(".numeral")).toHaveText("19");
    await expect(page.getByRole("status")).toContainText("Episode 18 watched.");
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"].length).toBe(18);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.locator(".numeral")).toHaveText("18");
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"]).toEqual(range(1, 17));
  },

  "finishing an arc raises its flag once, and progress survives a reload": async ({ open, expect, range }) => {
    const page = await open({ seed: { watchedByArc: { "east-blue": range(1, 60) } } });
    await page.getByRole("button", { name: "Mark watched" }).click();
    const flag = page.getByRole("dialog", { name: "East Blue cleared" });
    await expect(flag).toContainText("All 61 episodes. Next stop: Alabasta.");
    await flag.getByRole("button", { name: "Sail on" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".up-next-where b")).toHaveText("Alabasta");
    await page.reload();
    await expect(page.locator(".numeral")).toHaveText("62");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  },

  "jumping ahead offers to fill in the episodes before": async ({ open, expect, range, saved }) => {
    const page = await open({ hash: "east-blue" });
    await page.locator('.episode[data-n="7"]').click();
    await page.getByRole("button", { name: "Mark the 6 episodes before it" }).click();
    await expect(page.getByRole("status")).toContainText("Watched up to episode 7.");
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"]).toEqual(range(1, 7));
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"]).toEqual([7]);
  },

  "a whole arc can be marked, unmarked and brought back": async ({ open, expect, saved }) => {
    const page = await open({ hash: "thriller-bark" });
    const count = async () => (await saved(page)).watchedByArc["thriller-bark"]?.length;
    await page.getByRole("button", { name: "Mark all 59" }).click();
    await page.getByRole("dialog", { name: "Thriller Bark cleared" }).getByRole("button", { name: "Sail on" }).click();
    await expect.poll(count).toBe(59);
    await expect(page.locator("#arc-thriller-bark .bar-note")).toHaveText("Cleared");
    await page.getByRole("button", { name: "Unmark all 59" }).click();
    await expect.poll(count).toBe(0);
    await expect(page.getByRole("status")).toContainText("Thriller Bark unmarked.");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(count).toBe(59);
  },

  "marking a whole arc can be undone once its flag is down": async ({ open, expect, range, saved }) => {
    const page = await open({ hash: "thriller-bark", seed: { watchedByArc: { "thriller-bark": range(326, 330) } } });
    const marked = async () => (await saved(page)).watchedByArc["thriller-bark"];
    await page.getByRole("button", { name: "Mark all 59" }).click();
    await page.getByRole("button", { name: "Sail on" }).click();
    await expect.poll(async () => (await marked()).length).toBe(59);
    await expect(page.getByRole("status")).toContainText("Thriller Bark marked.");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(marked).toEqual(range(326, 330));
  },

  "the last episode of all finishes the voyage": async ({ open, expect, range }) => {
    const arcs = { "east-blue": [1, 61], alabasta: [62, 135], skypiea: [136, 206], water7: [207, 325], "thriller-bark": [326, 384], "summit-war": [385, 516], "fishman-island": [517, 574], dressrosa: [575, 746], "whole-cake": [747, 889], wano: [890, 1085], egghead: [1086, 1155], elbaf: [1156, 1179] };
    const watchedByArc = Object.fromEntries(Object.entries(arcs).map(([id, [a, b]]) => [id, range(a, b)]));
    const page = await open({ seed: { watchedByArc, ownedOmnibus: range(1, 38) } });
    await page.getByRole("button", { name: "Mark watched" }).click();
    await page.getByRole("dialog", { name: "You drew Luffy's flag" }).getByRole("button", { name: "Sail on" }).click();
    await expect(page.locator(".up-next-where")).toContainText("Caught up with");
    await expect(page.locator(".rank-link")).toContainText("King of the Pirates");
    await page.getByRole("button", { name: "See your flag" }).click();
    await expect(page.locator(".head-stat")).toHaveText("9 of 9 steps drawn");
  },

  "a message leaves on its own after a while": async ({ open, expect }) => {
    const page = await open({ clock: true });
    await page.getByRole("button", { name: "Mark watched" }).click();
    await expect(page.getByRole("status")).toContainText("Episode 1 watched.");
    await page.clock.runFor(8100);
    await expect(page.getByRole("status")).toBeEmpty();
  },
};
