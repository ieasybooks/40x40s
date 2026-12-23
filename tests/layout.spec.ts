import { test, expect, button } from "./app";
import { night } from "@forties/design";

for (const [width, height] of [
  [320, 720],
  [390, 844],
  [1280, 880],
] as const) {
  test("Folio layout at " + width, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(button(page, "المكتبة")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    await expect(page.getByTestId("continuous")).toHaveCount(width < 900 ? 0 : 1);
    await page.screenshot({ path: testInfo.outputPath("library.png") });
    await button(page, "الأربعون القلبية").click();
    await button(page, "فهرس الكتاب").click();
    await button(page, "الحديث ١٤").click();
    await expect(page.getByTestId("entry-269")).toBeInViewport({ ratio: 0.6 });
    await expect(button(page, "الحديث ١٤، فتح فهرس الكتاب")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.screenshot({ path: testInfo.outputPath("reader.png") });
    await button(page, "إعدادات القراءة").click();
    await button(page, "ليلي").click();
    await button(page, "إغلاق").click();
    await expect(page.getByTestId("matn-269")).toBeInViewport();
    await button(page, "رجوع").click();
    await expect(button(page, "متابعة القراءة في الأربعون القلبية")).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath("night.png") });
  });
}
test("an inactive desktop reader cannot revert the place saved in another screen", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.goto("/");
  await button(page, "الحديث التالي").click();
  await button(page, "الأحاديث القدسية الأربعينية").click();
  await button(page, "فهرس الكتاب").click();
  await button(page, "الحديث ١٠").click();
  await button(page, "رجوع").click();
  await expect(button(page, "الحديث ١٠، فتح فهرس الكتاب")).toBeVisible();
  await expect(page.getByTestId("entry-385")).toBeInViewport();
});
test("system dark mode and phone spacing survive switching tabs", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const header = page.getByRole("heading", { name: "موسوعة الأربعين" });
  const card = button(page, "بدء القراءة في الأحاديث القدسية الأربعينية");
  const ink = await page.evaluate((color) => {
    const element = document.createElement("span");
    element.style.color = color;
    return element.style.color;
  }, night.ink);
  await expect(header).toHaveCSS("color", ink);
  const left = async () => (await card.boundingBox())?.x;
  expect(await left()).toBe(20);
  await button(page, "البحث").click();
  await button(page, "المكتبة").click();
  expect(await left()).toBe(20);
  await expect(header).toHaveCSS("color", ink);
});
