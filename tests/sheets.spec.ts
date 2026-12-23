import { button, expect, test } from "./app";

test("the sheet rises from below, follows its grip and leaves the reader in place", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reader.v1", JSON.stringify({ places: { 8: 269 } })));
  await page.goto("/book/8");
  await page.locator("body[data-ready]").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const frame = page.getByTestId("continuous");
  await expect(page.getByTestId("entry-269")).toBeInViewport({ ratio: 0.6 });
  const before = await frame.evaluate((el) => el.scrollTop);
  const grip = page.getByTestId("sheet-grip");
  const shade = page.locator('[data-part="backdrop"]');
  const panel = page.locator('[data-part="sheet"]');
  const samples = await page.evaluateHandle(() => {
    const samples: number[] = [];
    function sample() {
      const sheet = document.querySelector('[data-part="sheet"]');
      if (sheet) {
        const { top, height } = sheet.getBoundingClientRect();
        samples.push((innerHeight - top) / height);
      } else if (samples.length) return;
      requestAnimationFrame(sample);
    }
    sample();
    return samples;
  });
  await button(page, "إعدادات القراءة").click();
  await expect(shade).toHaveCSS("opacity", "1");
  expect(await samples.evaluate((values) => values.some((v) => v < 0.1))).toBe(true);
  expect(await samples.evaluate((values) => values.some((v) => v > 0.1 && v < 0.99))).toBe(true);
  const start = (await grip.boundingBox())!;
  const y = start.y + start.height / 2;
  const x = start.x + start.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 40, { steps: 5 });
  await expect.poll(async () => (await grip.boundingBox())?.y).toBeCloseTo(start.y + 40, 0);
  await expect(shade).toHaveCSS("opacity", "1");
  await page.mouse.move(x, y + 4, { steps: 4 });
  await page.mouse.up();
  await expect.poll(async () => (await grip.boundingBox())?.y).toBeCloseTo(start.y, 0);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 130, { steps: 10 });
  await expect.poll(async () => (await grip.boundingBox())?.y).toBeGreaterThan(start.y + 80);
  await page.mouse.up();
  await expect(panel).toHaveCount(0);
  expect(await frame.evaluate((el) => el.scrollTop)).toBe(before);
});

test("a report stays open when the home reader becomes a single-column library", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  await button(page, "المزيد للحديث ١").click();
  await button(page, "الإبلاغ عن خطأ").click();
  await button(page, "خطأ في المتن").click();
  const note = page.getByLabel("ملاحظاتك", { exact: true });
  await note.fill("يرجى مراجعة الكلمة الأولى");
  for (const width of [768, 1024]) {
    await page.setViewportSize({ width, height: 768 });
    await expect(page.getByTestId("continuous")).toHaveCount(width < 900 ? 0 : 1);
    await expect(note).toHaveValue("يرجى مراجعة الكلمة الأولى");
  }
  await button(page, "إغلاق").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a nested report keeps its note after rotating, and Escape dismisses it from the keyboard", async ({ page }) => {
  await page.goto("/book/8");
  await button(page, "المزيد للحديث ٢").click();
  await button(page, "الإبلاغ عن خطأ").click();
  const dialog = page.getByRole("dialog", { name: "الإبلاغ عن خطأ" });
  await expect(dialog).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.activeElement?.textContent)).toBe("الإبلاغ عن خطأ");
  await button(page, "خطأ في التشكيل").click();
  const note = page.getByLabel("ملاحظاتك", { exact: true });
  await note.fill("راجِع ضبط الكلمة");
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(note).toHaveValue("راجِع ضبط الكلمة");
  await expect(dialog.getByText(/الحديث ٢ · ص/).first()).toBeAttached();
  await note.focus();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
});

test("the book index keeps its position while filtering, and only the backdrop dismisses on an outside tap", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/book/8");
  await button(page, "فهرس الكتاب").click();
  const field = page.getByRole("textbox", { name: "البحث في الكتاب" });
  await field.focus();
  const top = (await field.boundingBox())!.y;
  await field.fill("لايوجد");
  await expect(page.getByText("لا توجد نتائج في هذا الكتاب")).toBeVisible();
  expect((await field.boundingBox())!.y).toBe(top);
  await button(page, "مسح البحث").click();
  await expect(field).toBeFocused();
  await expect(button(page, "الحديث ١")).toBeInViewport();
  await page.mouse.click(10, 4);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
