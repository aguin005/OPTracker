// The other suites run with Reduce Motion on, so everything is there at once.
// These run with motion, and look at what's on screen on the way.
const moving = async (open, options) => {
  const page = await open({ mobile: true, ...options });
  await page.locator(".hero-arriving").waitFor({ state: "detached" });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  return page;
};
// Runs `look` in the page on every frame while `act` happens and just after.
const watch = async (page, look, act, ms = 700) => {
  await page.evaluate((source) => {
    const look = new Function(`return (${source})()`);
    window.frames = [];
    window.watching = true;
    (function next() {
      window.frames.push(look());
      if (window.watching) requestAnimationFrame(next);
    })();
  }, String(look));
  await act();
  await page.waitForTimeout(ms);
  return page.evaluate(() => ((window.watching = false), window.frames));
};
const button = (page, name) => page.getByRole("button", { name });

export default {
  "there is always a number on the water": async ({ open, expect }) => {
    const page = await moving(open);
    const strongest = () => Math.max(...[...document.querySelectorAll(".numeral > span")].map((number) => Number(getComputedStyle(number).opacity)));
    const marking = await watch(page, strongest, () => button(page, "Mark watched").tap());
    expect(Math.min(...marking)).toBeGreaterThan(0.8);
    const undoing = await watch(page, strongest, () => button(page, "Undo").tap());
    expect(Math.min(...undoing)).toBeGreaterThan(0.8);
    await expect(page.locator(".numeral")).toHaveText("1");
  },

  "a second message takes over from the first without a blink": async ({ open, expect }) => {
    const page = await moving(open);
    await button(page, "Mark watched").tap();
    await page.waitForTimeout(600);
    const seen = await watch(page, () => Number(getComputedStyle(document.querySelector(".toast") ?? document.createElement("i")).opacity), () => button(page, "Mark watched").tap());
    expect(Math.min(...seen)).toBe(1);
    await expect(page.getByRole("status")).toContainText("Episode 2 watched.");
  },

  "a message can be pulled away, and one that isn't comes back": async ({ open, expect }) => {
    const page = await moving(open);
    await button(page, "Mark watched").tap();
    await page.waitForTimeout(600);
    const session = await page.context().newCDPSession(page);
    const pull = async (far, pause) => {
      const { x, y } = await page.locator(".toast p").boundingBox();
      const send = (type, down) => session.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: x + 20, y: y + 5 + down }] });
      await send("touchStart", 0);
      for (let i = 1; i <= 5; i++) await send("touchMove", (far * i) / 5);
      await page.waitForTimeout(pause);
      const held = await page.locator(".toast").evaluate((toast) => toast.style.translate);
      await send("touchEnd");
      return held;
    };
    expect(await pull(20, 200)).toBe("0px 20px");
    await page.waitForTimeout(400);
    await expect(page.locator(".toast")).toHaveCSS("opacity", "1");
    await pull(50, 0);
    await expect(page.locator(".toast")).toHaveCount(0);
    // It's only put away: the episode is still marked.
    await expect(page.locator(".numeral")).toHaveText("2");
    await button(page, "Set your place").tap();
    await expect(page.getByRole("dialog")).toBeVisible();
  },

  "a dialog comes from its button, and can't be answered twice": async ({ open, expect, range, saved }) => {
    const page = await moving(open, { hash: "flag", seed: { watchedByArc: { "east-blue": range(1, 12) } } });
    const from = await button(page, "Start over").boundingBox();
    const boxes = await watch(page, () => {
      const box = document.querySelector("dialog")?.getBoundingClientRect();
      return box && { x: box.x + box.width / 2, width: box.width };
    }, () => button(page, "Start over").tap());
    const [first] = boxes.filter(Boolean);
    expect(first.width).toBeLessThan(boxes.at(-1).width * 0.9);
    expect(first.x).toBeLessThan(boxes.at(-1).x);
    expect(first.x).toBeGreaterThan(from.x);
    const erase = button(page, "Erase everything");
    await erase.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await button(page, "Undo").tap();
    await expect.poll(async () => (await saved(page)).watchedByArc["east-blue"]).toEqual(range(1, 12));
  },

  "arcs slide open and shut under the finger, and leave nothing behind": async ({ open, expect }) => {
    const page = await moving(open, { hash: "episodes" });
    const row = (id) => page.locator(`#arc-${id} .arc-row`);
    await row("skypiea").evaluate((element) => element.scrollIntoView({ block: "center" }));
    const top = (await row("skypiea").boundingBox()).y;
    const below = await watch(page, () => document.querySelector("#arc-water7").getBoundingClientRect().top, () => row("skypiea").tap());
    const steps = below.slice(1).map((y, i) => Math.abs(y - below[i]));
    expect(steps.filter((step) => step > 1).length).toBeGreaterThan(5);
    expect(Math.abs((await row("skypiea").boundingBox()).y - top)).toBeLessThan(2);
    // Changing your mind halfway.
    await row("skypiea").tap();
    await page.waitForTimeout(120);
    await row("skypiea").tap();
    await page.waitForTimeout(700);
    await expect(page.locator("#arc-skypiea .episode")).toHaveCount(71);
    await expect(page.locator(".episodes")).toHaveCount(1);
    await expect(page.locator(".bars-sliding")).toHaveCount(0);
    expect(Math.abs((await row("skypiea").boundingBox()).y - top)).toBeLessThan(2);
  },

  "the ring fills up to your new place": async ({ open, expect }) => {
    const page = await moving(open);
    await button(page, "Set your place").tap();
    await page.getByRole("textbox").fill("900");
    const lengths = await watch(page, () => [...document.querySelectorAll(".ring-watched")].reduce((sum, path) => sum + path.getTotalLength(), 0), () => button(page, "Set my place").tap(), 1200);
    const full = lengths.at(-1);
    expect(lengths.filter((length) => length > full * 0.02 && length < full * 0.98).length).toBeGreaterThan(5);
    expect(lengths.every((length, i) => !i || length >= lengths[i - 1] - 0.1)).toBe(true);
    await expect(page.locator(".ring-watched")).toHaveCount(10);
  },

  "the flag goes back up after an arc is cleared": async ({ open, expect, range }) => {
    const page = await moving(open, { seed: { watchedByArc: { "east-blue": range(1, 60) } } });
    await button(page, "Mark watched").tap();
    await page.waitForTimeout(800);
    const tops = await watch(page, () => document.querySelector(".triumph-flag")?.getBoundingClientRect().top ?? null, () => button(page, "Sail on").tap());
    expect(tops.filter((top) => top !== null && top < -40).length).toBeGreaterThan(5);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(button(page, "Mark watched")).toBeInViewport({ ratio: 1 });
  },
};
