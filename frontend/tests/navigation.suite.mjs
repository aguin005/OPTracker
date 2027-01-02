const tab = (page, name) => page.getByRole("navigation", { name: "Views" }).getByRole("button", { name });

export default {
  "on a phone the tabs switch views and back returns home": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await expect(page.locator(".hero")).toBeVisible();
    await expect(page.locator(".panel")).toBeHidden();
    await tab(page, "Books").tap();
    await expect(page.locator(".head h2")).toHaveText("Books");
    await expect(page.locator(".hero")).toBeHidden();
    await tab(page, "Flag").tap();
    await expect(page).toHaveURL(/#flag$/);
    await expect(tab(page, "Flag")).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(page.locator(".hero")).toBeVisible();
    await expect(page).not.toHaveURL(/#/);
  },

  "the Home tab goes back without leaving extra history": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    const length = () => page.evaluate(() => [history.length, history.state?.opened ?? false]);
    await tab(page, "Episodes").tap();
    await tab(page, "Books").tap();
    const [entries] = await length();
    await tab(page, "Home").tap();
    await expect(page).not.toHaveURL(/#/);
    await expect.poll(length).toEqual([entries, false]);
  },

  "a double tap on Home stays in the app": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await page.goto(page.url().replace("OPTracker/", "OPTracker/?again"));
    await tab(page, "Books").tap();
    await tab(page, "Home").dblclick();
    await expect(page.locator(".app")).toHaveAttribute("data-view", "home");
    await page.waitForTimeout(150);
    await expect(page).toHaveURL(/OPTracker\/\?again$/);
    // And the next trip works the same.
    await tab(page, "Flag").tap();
    await tab(page, "Home").tap();
    await expect(page).toHaveURL(/OPTracker\/\?again$/);
  },

  "going back takes an open dialog with it": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await tab(page, "Flag").tap();
    await page.getByRole("button", { name: "Start over" }).tap();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".app")).toHaveAttribute("data-view", "home");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  },

  "on a computer the flag stays beside every view": async ({ open, expect }) => {
    const page = await open();
    await expect(page.locator(".head h2")).toHaveText("Episodes");
    await expect(tab(page, "Home")).toBeHidden();
    await tab(page, "Books").click();
    await expect(page.locator(".hero")).toBeVisible();
    await expect(page.locator(".book")).toHaveCount(38);
  },

  "the drop on the tabs only follows a pressed mouse, and the keyboard works after a drag": async ({ open, expect }) => {
    const page = await open();
    const middle = async (name) => {
      const box = await tab(page, name).boundingBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    const [x, y] = await middle("Books");
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 200, { steps: 4 });
    await page.mouse.up();
    await page.mouse.move(x + 40, y, { steps: 4 });
    await expect(page.locator(".tabs-held")).toHaveCount(0);
    await page.mouse.down();
    await page.mouse.move(...(await middle("Flag")), { steps: 6 });
    await expect(page.locator(".tabs-held")).toHaveCount(1);
    await page.mouse.up();
    await expect(page).toHaveURL(/#flag$/);
    await tab(page, "Books").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#books$/);
  },

  "with Reduce Motion, tapping the open tab goes to the top at once": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "books" });
    await page.evaluate(() => scrollTo(0, 900));
    expect(await tab(page, "Books").evaluate((button) => (button.click(), scrollY))).toBe(0);
  },

  "links open their view or arc, and unknown ones go home": async ({ open, expect }) => {
    const page = await open({ hash: "egghead", mobile: true });
    await expect(page.locator("#arc-egghead .arc-row")).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#arc-egghead .arc-row")).toBeInViewport();
    await page.goto(page.url().replace("#egghead", "#flag"));
    await expect(page.locator(".head h2")).toHaveText("Your flag");
    await page.goto(page.url().replace("#flag", "#no-such-place"));
    await expect(page.locator(".app")).toHaveAttribute("data-view", "home");
  },

  "a link to an arc brings it up while the app is open": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    const top = async () => Math.abs(Math.round((await page.locator("#arc-egghead .arc-row").boundingBox())?.y ?? -1));
    for (const from of ["", "#books", "#east-blue"]) {
      await page.evaluate((hash) => (location.hash = hash), from);
      await page.evaluate(() => (location.hash = "#egghead"));
      await expect.poll(top, from).toBe(0);
      await expect(page.locator("#arc-egghead .episode")).toHaveCount(70);
    }
  },

  "a stretch of the ring opens its arc": async ({ open, expect }) => {
    const page = await open();
    const point = await page.locator(".ring-arc").nth(9).locator(".ring-hit").evaluate((path) => {
      const at = path.getPointAtLength(path.getTotalLength() / 2).matrixTransform(path.getScreenCTM());
      return [at.x, at.y];
    });
    await page.mouse.click(...point);
    await expect(page).toHaveURL(/#wano$/);
    await expect(page.locator("#arc-wano .arc-row")).toHaveAttribute("aria-expanded", "true");
  },

  "the rank and bounty open your flag": async ({ open, expect }) => {
    const page = await open({ mobile: true });
    await page.locator(".rank-link").tap();
    await expect(page).toHaveURL(/#flag$/);
    await expect(page.locator(".steps li")).toHaveCount(9);
  },

  "a half-finished update leaves the offline copy working": async ({ open, expect, errors, base }) => {
    const page = await open({ serviceWorkers: "allow", seed: { watchedByArc: { "east-blue": [1, 2, 3] } } });
    const context = page.context();
    const names = () => page.evaluate(async () => {
      const keys = await Promise.all((await caches.keys()).map(async (name) => (await caches.open(name)).keys()));
      return keys.flat().map(({ url }) => url.split("/").at(-1)).sort();
    });
    await expect.poll(async () => (await names()).length).toBeGreaterThan(10);
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    const before = await names();
    const html = await (await page.request.get(base)).text();
    const list = await (await page.request.get(`${base}precache.json`)).json();
    const script = html.match(/index-[\w-]+\.js/)[0];
    const inNew = (text) => text.replaceAll(script, "index-new.js");
    let asked = 0;
    await context.route(/index-new\.js/, (route) => route.abort());
    await context.route(/precache\.json/, (route) => (asked += 1, route.fulfill({ json: JSON.parse(inNew(JSON.stringify(list))) })));
    // First the new list with the old page, which the browser can still have
    // from a few minutes ago. Then the new page, but not the script it needs.
    for (const body of [html, inNew(html)]) {
      const last = asked;
      await context.route(/OPTracker\/$/, (route) => route.fulfill({ contentType: "text/html", body }));
      await page.reload();
      await expect.poll(() => asked).toBeGreaterThan(last);
      await page.waitForTimeout(200);
      expect(await names()).toEqual(before);
    }
    await context.unrouteAll();
    errors.length = 0;
    await context.setOffline(true);
    await page.reload();
    await expect(page.locator(".numeral")).toHaveText("4");
  },

  "it still opens with no connection": async ({ open, expect }) => {
    const page = await open({ serviceWorkers: "allow", seed: { watchedByArc: { "east-blue": [1, 2, 3] } } });
    const missing = () => page.evaluate(async () => {
      const listed = await (await fetch("precache.json")).json();
      const found = await Promise.all(listed.map((name) => caches.match(new URL(name, location.href).href, { ignoreVary: true })));
      return found.filter((response) => !response).length;
    });
    await expect.poll(missing).toBe(0);
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    await page.context().setOffline(true);
    await page.reload();
    await expect(page.locator(".numeral")).toHaveText("4");
  },
};
