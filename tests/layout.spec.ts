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
    if (width < 900) {
      await expect(page.getByTestId("books").locator('[aria-current="true"]')).toHaveCount(0);
      await expect(button(page, "متابعة القراءة في الأربعون القلبية")).toBeVisible();
    } else {
      await expect(button(page, "الأربعون القلبية")).toHaveAttribute("aria-current", "true");
      await expect(page.getByRole("button", { name: /^متابعة القراءة في/ })).toHaveCount(0);
    }
    await page.screenshot({ path: testInfo.outputPath("night.png") });
  });
}
test("switching books leaves every row and the scrolled sidebar in place", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 780 });
  await page.goto("/");
  const books = page.getByTestId("books");
  const current = books.locator('[aria-current="true"]');
  await expect(current).toHaveAccessibleName("الأحاديث القدسية الأربعينية");
  await expect(books.getByRole("button", { name: /^بدء القراءة في/ })).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
  await books.evaluate((list) => {
    list.scrollTop = list.scrollHeight;
  });
  const positions = () =>
    books.evaluate((list) => ({
      scrollTop: list.scrollTop,
      rows: Array.from(list.querySelectorAll('[role="button"]'), (row) => row.getBoundingClientRect().top),
    }));
  const before = await positions();
  expect(before.scrollTop).toBeGreaterThan(0);
  for (const title of ["الأربعون القلبية", "الأربعون حديثاً في قواعد من الأحكام الشرعية وفضائل الأعمال والزهد"]) {
    await button(page, title).click();
    await expect(button(page, "فهرس " + title)).toBeVisible();
    await expect(current).toHaveAccessibleName(title);
    expect(await positions()).toEqual(before);
  }
  await page.goBack();
  await expect(current).toHaveAccessibleName("الأربعون القلبية");
  expect(await positions()).toEqual(before);
});

test("a shared hadith highlights its own book without replacing the saved place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1120, height: 800 });
  await page.goto("/book/8");
  await button(page, "الحديث التالي").click();
  await expect(button(page, "الحديث ٢، فتح فهرس الكتاب")).toBeVisible();
  await page.goto("/book/4");
  await button(page, "الحديث التالي").click();
  await expect(button(page, "الحديث ٢، فتح فهرس الكتاب")).toBeVisible();
  await page.goto("/hadith/269?from=share");
  const current = page.getByTestId("books").locator('[aria-current="true"]');
  await expect(current).toHaveAccessibleName("الأربعون القلبية");
  await page.goto("/");
  await expect(current).toHaveAccessibleName("الأربعون في السيرة النبوية");
  await expect(button(page, "الحديث ٢، فتح فهرس الكتاب")).toBeVisible();
  await expect(page.getByTestId("entry-94")).toBeInViewport();
  await button(page, "الأربعون القلبية").click();
  await expect(current).toHaveAccessibleName("الأربعون القلبية");
  await expect(button(page, "الحديث ٢، فتح فهرس الكتاب")).toBeVisible();
  await expect(page.getByTestId("entry-257")).toBeInViewport();
});

test("the book cover and count stay inside the keyboard outline and hover background", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.goto("/");
  const first = button(page, "الأحاديث القدسية الأربعينية");
  const next = button(page, "الأربعون في السيرة النبوية");
  await expect(first).toHaveAttribute("aria-current", "true");
  await button(page, "تصفية الكتب").press("Tab");
  await expect(first).toBeFocused();
  await next.hover();
  await expect(first).toHaveCSS("outline-style", "solid");
  const hoverOpacity = () => next.evaluate((row) => Number(getComputedStyle(row, "::after").opacity));
  await expect.poll(hoverOpacity).toBeGreaterThan(0);
  await expect(first).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  for (const book of [first, next]) {
    const row = (await book.boundingBox())!;
    const cover = (await book.getByTestId("book-cover").boundingBox())!;
    const count = (await book.getByText(/حديثًا$/).boundingBox())!;
    expect(count.x - row.x).toBeGreaterThanOrEqual(12);
    expect(row.x + row.width - (cover.x + cover.width)).toBeGreaterThanOrEqual(12);
    expect(cover.y - row.y).toBeGreaterThanOrEqual(8);
    expect(row.y + row.height - (cover.y + cover.height)).toBeGreaterThanOrEqual(8);
  }
  await next.click();
  await expect(next).toHaveAttribute("aria-current", "true");
  await expect.poll(hoverOpacity).toBe(0);
  await expect(next).toHaveCSS("outline-style", "none");
});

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
