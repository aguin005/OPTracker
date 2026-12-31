const openDialog = async (page) => {
  await page.getByRole("button", { name: "Set your place" }).click();
  return page.getByRole("dialog", { name: "Which episode did you watch last?" });
};
const total = async (saved, page) => Object.values((await saved(page)).watchedByArc).flat().length;

export default {
  "only a number that would change something can be saved": async ({ open, expect }) => {
    const page = await open();
    const dialog = await openDialog(page);
    const input = dialog.getByRole("textbox");
    const save = dialog.getByRole("button", { name: "Set my place" });
    await expect(input).toBeFocused();
    await expect(save).toBeDisabled();
    for (const text of ["9999", "ten"]) {
      await input.fill(text);
      await expect(dialog.locator("#place-hint")).toHaveText(/^Enter a number from 0 to 1,?180\.$/);
      await expect(save).toBeDisabled();
    }
    await input.fill("0");
    await expect(dialog.locator("#place-hint")).toHaveText("That's the very start, which is where you are now.");
    await expect(save).toBeDisabled();
  },

  "moving your place forward fills in the episodes, with undo": async ({ open, expect, saved }) => {
    const page = await open();
    const dialog = await openDialog(page);
    await dialog.getByRole("textbox").fill("213");
    await expect(dialog.locator("#place-hint")).toHaveText("That's in Water Seven / Enies Lobby. Marks 213 episodes as watched.");
    await expect(page.locator(".numeral")).toHaveText("213");
    await page.keyboard.press("Enter");
    await expect(page.locator(".numeral")).toHaveText("214");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(() => total(saved, page)).toBe(213);
    await page.getByRole("button", { name: "Undo" }).click();
    await expect.poll(() => total(saved, page)).toBe(0);
  },

  "moving your place back unmarks what comes after": async ({ open, expect, range, saved }) => {
    const page = await open({ seed: { watchedByArc: { "east-blue": range(1, 45), alabasta: [90] } } });
    const dialog = await openDialog(page);
    await dialog.getByRole("textbox").fill("12");
    await expect(dialog.locator("#place-hint")).toHaveText("That's in East Blue. Unmarks the 34 episodes after it.");
    await dialog.getByRole("button", { name: "Set my place" }).click();
    await expect(page.locator(".numeral")).toHaveText("13");
    await expect.poll(() => total(saved, page)).toBe(12);
  },

  "Cancel, Escape and a click outside all leave things as they were": async ({ open, expect, saved }) => {
    const page = await open();
    const closers = [
      (dialog) => dialog.getByRole("button", { name: "Cancel" }).click(),
      () => page.keyboard.press("Escape"),
      () => page.mouse.click(8, 8),
    ];
    for (const close of closers) {
      const dialog = await openDialog(page);
      await dialog.getByRole("textbox").fill("77");
      await close(dialog);
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(page.locator(".numeral")).toHaveText("1");
    }
    await expect.poll(() => total(saved, page)).toBe(0);
  },

  "a tap on the dialog itself, or selecting the number, does not close it": async ({ open, expect }) => {
    const page = await open();
    const dialog = await openDialog(page);
    const input = dialog.getByRole("textbox");
    await input.fill("777");
    const [sheet, field] = [await dialog.boundingBox(), await input.boundingBox()];
    const line = field.y + field.height / 2;
    await page.mouse.click(sheet.x + 10, line);
    await expect(input).toHaveValue("777");
    // Selecting the number from right to left, and letting go outside.
    await page.mouse.move(field.x + field.width / 2, line);
    await page.mouse.down();
    await page.mouse.move(sheet.x - 60, line, { steps: 5 });
    await page.mouse.up();
    await expect(input).toHaveValue("777");
  },

  "dragging the marker round the ring sets your place": async ({ open, expect, saved }) => {
    const page = await open();
    const top = await page.locator(".scene").evaluate((svg) => {
      const at = new DOMPoint(300, 18).matrixTransform(svg.getScreenCTM());
      return [at.x, at.y];
    });
    const marker = await page.locator(".ring-place circle").boundingBox();
    await page.mouse.move(marker.x + marker.width / 2, marker.y + marker.height / 2);
    await page.mouse.down();
    await page.mouse.move(...top, { steps: 8 });
    await expect(page.locator(".up-next-where")).toContainText("Watched up to");
    await page.mouse.up();
    const dialog = page.getByRole("dialog");
    const value = Number(await dialog.getByRole("textbox").inputValue());
    // The top of the ring is about halfway through the show.
    expect(value).toBeGreaterThan(540);
    expect(value).toBeLessThan(640);
    await dialog.getByRole("button", { name: "Set my place" }).click();
    await expect.poll(() => total(saved, page)).toBe(value);
  },

  "Set your place is on the flag view too": async ({ open, expect }) => {
    const page = await open({ mobile: true, hash: "flag" });
    await page.locator(".saved").getByRole("button", { name: "Set your place" }).tap();
    await expect(page.getByRole("dialog", { name: "Which episode did you watch last?" })).toBeVisible();
  },
};
