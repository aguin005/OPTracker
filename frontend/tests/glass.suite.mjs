const ARCS = ["east-blue", "alabasta", "skypiea", "water7", "thriller-bark", "summit-war", "fishman-island", "dressrosa", "whole-cake", "wano", "egghead", "elbaf"];

// The lowest contrast between some words and the glass behind them, measured
// on a picture of the page with the words taken away.
async function worstContrast(page, selector) {
  const boxes = await page.locator(selector).evaluateAll((all) => all.map((words) => {
    const range = document.createRange();
    range.selectNodeContents(words);
    const { x, y, width, height } = range.getBoundingClientRect();
    return { x, y, width, height, words: words.textContent, color: getComputedStyle(words).color };
  }).filter(({ width, y, height }) => width && y >= 0 && y + height <= innerHeight));
  const mute = await page.addStyleTag({ content: ".tab, .button { color: transparent !important }" });
  const picture = (await page.screenshot({ scale: "css" })).toString("base64");
  await mute.evaluate((style) => style.remove());
  return page.evaluate(async ({ boxes, picture }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${picture}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
    const brush = canvas.getContext("2d", { willReadFrequently: true });
    brush.drawImage(image, 0, 0);
    const light = (rgb) => rgb.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    return boxes.map(({ x, y, width, height, words, color }) => {
      const ink = light(color.match(/[\d.]+/g).map(Number));
      const { data } = brush.getImageData(Math.floor(x), Math.floor(y), Math.ceil(width), Math.ceil(height));
      let worst = 21;
      for (let i = 0; i < data.length; i += 4) {
        const back = light([data[i], data[i + 1], data[i + 2]]);
        worst = Math.min(worst, (Math.max(ink, back) + 0.05) / (Math.min(ink, back) + 0.05));
      }
      return { words, worst: Math.round(worst * 10) / 10 };
    });
  }, { boxes, picture });
}
const tooFaint = (measured, where) => measured.filter(({ worst }) => worst < 4.5).map((found) => ({ where, ...found }));
const LABELS = ".tabs > .tab > span:not(.icon)";

export default {
  "words on glass are readable over every sea": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, seed: { watchedByArc: { "east-blue": range(1, 20) } } });
    const faint = [];
    for (const id of ARCS) {
      await page.locator(".hero").evaluate((hero, id) => (hero.dataset.arc = id), id);
      const measured = await worstContrast(page, `.tabs > .tab:not(.tab-home) > span, .deck .button`);
      expect(measured.length, id).toBe(5);
      faint.push(...tooFaint(measured, id));
    }
    expect(faint).toEqual([]);
  },

  "the tabs are readable whatever scrolls under them": async ({ open, expect, range }) => {
    const page = await open({ mobile: true, hash: "books", seed: { watchedByArc: { "thriller-bark": range(326, 350) }, ownedOmnibus: range(1, 30) } });
    const faint = [];
    for (const view of ["books", "thriller-bark", "flag"]) {
      await page.evaluate((view) => (location.hash = view), view);
      await expect(page.locator(".head h2")).toHaveText(view === "books" ? "Books" : view === "flag" ? "Your flag" : "Episodes");
      for (const top of [0, 170, 400, 777]) {
        await page.evaluate((top) => scrollTo(0, top), top);
        const measured = await worstContrast(page, LABELS);
        expect(measured.length).toBe(4);
        faint.push(...tooFaint(measured, `${view} at ${top}`));
      }
    }
    expect(faint).toEqual([]);
  },

  "the drop sits on the open view, and dragging it opens another": async ({ open, expect }) => {
    for (const mobile of [true, false]) {
      const page = await open({ mobile, hash: "episodes" });
      const middle = async (selector) => {
        const { x, y, width, height } = await page.locator(selector).boundingBox();
        return { x: x + width / 2, y: y + height / 2 };
      };
      const gap = async (name) => Math.abs((await middle(".tabs-drop")).x - (await middle(`.tabs > .tab-${name}`)).x);
      await expect.poll(() => gap("episodes")).toBeLessThan(5);
      const labels = (tabs) => page.locator(`${tabs} > .tab > span:last-child`).evaluateAll((all) => all.map((label) => {
        const { x, y } = label.getBoundingClientRect();
        return `${label.textContent} ${Math.round(x)} ${Math.round(y)}`;
      }));
      expect(await labels(".tabs-inside")).toEqual(await labels(".tabs"));
      const [from, to] = [await middle(".tabs > .tab-episodes"), await middle(".tabs > .tab-flag")];
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move((from.x + to.x) / 2, from.y, { steps: 3 });
      await expect.poll(() => gap("books")).toBeLessThan(5);
      await expect(page).toHaveURL(/#episodes$/);
      await page.mouse.move(to.x + 6, to.y, { steps: 3 });
      await page.mouse.up();
      await expect(page).toHaveURL(/#flag$/);
      await expect.poll(() => gap("flag")).toBeLessThan(5);
      await page.locator(".tabs > .tab-books").click();
      await expect(page).toHaveURL(/#books$/);
    }
  },

  "the longest message stays inside its glass": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "elbaf" });
    await page.locator('.episode[data-n="1180"]').tap();
    const button = page.getByRole("button", { name: "episodes before it" });
    for (const width of [320, 360, 390, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await expect(button).toBeVisible();
      const spilled = await page.locator(".toast").evaluate((toast) => {
        const edge = toast.getBoundingClientRect();
        return [...toast.querySelectorAll("p, .button")].filter((part) => part.scrollWidth > part.clientWidth + 1 || part.getBoundingClientRect().right > edge.right - 4).length;
      });
      expect(spilled, `${width} wide`).toBe(0);
    }
  },

  "browsers that can't bend light still get glass": async ({ open, expect }) => {
    const page = await open({ mobile: true, init: () => delete Navigator.prototype.userAgentData });
    await expect(page.locator(".tabs .glass")).toHaveCSS("backdrop-filter", /blur/);
    await expect(page.locator(".glass-filter")).toHaveCount(0);
  },
};
