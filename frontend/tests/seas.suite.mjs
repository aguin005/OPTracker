const ARCS = ["east-blue", "alabasta", "skypiea", "water7", "thriller-bark", "summit-war", "fishman-island", "dressrosa", "whole-cake", "wano", "egghead", "elbaf"];

export default {
  "every arc has a sea of its own, and words on it are readable": async ({ open, expect }) => {
    const page = await open();
    const seas = await page.evaluate((ids) => {
      const probe = document.body.appendChild(document.createElement("div"));
      const brush = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const light = (colour) => {
        brush.fillStyle = colour;
        brush.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...brush.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const contrast = (a, b) => (Math.max(light(a), light(b)) + 0.05) / (Math.min(light(a), light(b)) + 0.05);
      return ids.map((id) => {
        probe.dataset.arc = id;
        probe.style.transition = "none";
        const colour = (name) => getComputedStyle(probe).getPropertyValue(name).trim();
        const words = colour("--on-sea");
        return { id, sea: colour("--sea"), worst: Math.min(contrast(words, colour("--sea")), contrast(words, colour("--deep"))) };
      });
    }, ARCS);
    expect(new Set(seas.map(({ sea }) => sea)).size).toBe(ARCS.length);
    expect(seas.filter(({ worst }) => worst < 4.5)).toEqual([]);
  },

  "opening an arc shows its island": async ({ open, expect }) => {
    const page = await open({ hash: "episodes" });
    for (const id of ARCS.slice(1)) {
      await page.locator(`#arc-${id} .arc-row`).click();
      await expect(page.locator(".arc-open")).toHaveAttribute("data-arc", id);
      await expect.poll(() => page.locator(".arc-open .island path").count()).toBeGreaterThan(2);
    }
  },

  "the flag flies over the arc you're in, and over the one you point at": async ({ open, expect, range }) => {
    const page = await open({ seed: { watchedByArc: { "east-blue": range(1, 60) } } });
    const hero = page.locator(".hero");
    await expect(hero).toHaveAttribute("data-arc", "east-blue");
    await page.getByRole("button", { name: "Set your place" }).first().click();
    await page.getByRole("textbox").fill("900");
    await expect(hero).toHaveAttribute("data-arc", "wano");
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect(hero).toHaveAttribute("data-arc", "east-blue");
    await page.getByRole("button", { name: "Mark watched" }).click();
    await page.getByRole("button", { name: "Sail on" }).click();
    await expect(hero).toHaveAttribute("data-arc", "alabasta");
  },

  "the first screen fits every phone without scrolling": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, seed: { watchedByArc: { "east-blue": range(1, 61) } } });
    for (const [width, height] of [[320, 568], [360, 640], [375, 667], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
      await page.setViewportSize({ width, height });
      const spare = () => page.evaluate(() => document.querySelector(".tabs").getBoundingClientRect().top - document.querySelector(".deck-foot").getBoundingClientRect().bottom);
      await expect.poll(spare, { message: `${width} by ${height}` }).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), `${width} by ${height}`).toBeLessThanOrEqual(0);
    }
  },

  "the entrance plays once and then lets go": async ({ open, expect }) => {
    const page = await open();
    await expect(page.locator(".hero-arriving")).toHaveCount(0);
  },
};
