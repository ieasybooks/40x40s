import { beforeExpo, button, expect, test, whileLoading } from "./app";
import { day, night } from "@forties/design";
import type { Page } from "@playwright/test";

for (const width of [320, 390, 1120]) {
  test(`the first library layout holds at ${width}px while Expo loads`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ colorScheme: "dark" });
    const first = button(page, "الأحاديث القدسية الأربعينية");
    const card = button(page, "بدء القراءة في الأحاديث القدسية الأربعينية");
    const passage = page.getByTestId("matn-376");
    const visible = width < 900 ? card : passage;
    const bounds = () => Promise.all([first.boundingBox(), visible.boundingBox()]);
    const before = await beforeExpo(page, "/", async () => {
      await expect(first).toBeVisible();
      await expect(visible).toBeInViewport();
      await expect(width < 900 ? passage : card).toBeHidden();
      await expect(page.locator("html")).toHaveCSS("background-color", "rgb(23, 27, 25)");
      return bounds();
    });
    expect(await bounds()).toEqual(before);
  });
}

test("a saved theme and shared hadith have their final appearance before the app starts", async ({ page }) => {
  await page.setViewportSize({ width: 1080, height: 800 });
  await page.addInitScript(() => localStorage.setItem("reader.v1", JSON.stringify({ theme: "dark", lastBook: 4 })));
  const text = page.getByTestId("matn-269");
  const state = async () => ({
    box: await text.boundingBox(),
    ink: await text.evaluate((node) => getComputedStyle(node).color),
  });
  const before = await beforeExpo(page, "/hadith/269", async () => {
    await expect(text).toBeVisible();
    await expect(button(page, "الأربعون القلبية")).toBeInViewport();
    await expect(page.locator("html")).toHaveCSS("background-color", "rgb(23, 27, 25)");
    await expect(page.locator('meta[name="theme-color"][media*="light"]')).toHaveAttribute("content", night.paper);
    return state();
  });
  expect(await state()).toEqual(before);
  await button(page, "إعدادات القراءة").click();
  await button(page, "نهاري").click();
  await expect(page.locator('meta[name="theme-color"][media*="dark"]')).toHaveAttribute("content", day.paper);
});

async function rememberAndTrackFirstPassage(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("reader.v1", JSON.stringify({ lastBook: 8, places: { 8: 269 } }));
    function sample() {
      const flow = document.querySelector('[data-testid="continuous"]');
      if (flow?.clientHeight && getComputedStyle(flow).visibility === "visible") {
        const top = flow.getBoundingClientRect().top;
        const first = Array.from(flow.querySelectorAll('[data-testid^="entry-"]')).find(
          (item) => item.getBoundingClientRect().bottom > top + 1,
        );
        sessionStorage.setItem("first-passage", first?.getAttribute("data-testid") ?? "none");
      } else requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
}

test("the saved hadith is the first visible passage on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await rememberAndTrackFirstPassage(page);
  await page.addInitScript(() => {
    document.addEventListener("transitionstart", (event) => {
      if ((event.target as Element).closest('[data-part="open-book"]')) sessionStorage.setItem("book-fade", event.propertyName);
    });
  });
  await beforeExpo(page, "/", async () => {
    await expect(button(page, "الأربعون القلبية")).toBeInViewport();
    await page.evaluate(() => {
      const script = document.createElement("script");
      script.src = "/unrelated.js";
      document.head.append(script);
      return new Promise<void>((resolve) => script.addEventListener("error", () => resolve(), { once: true }));
    });
    await expect(page.getByTestId("continuous")).toBeHidden();
  });
  await expect(page.getByTestId("matn-269")).toBeInViewport();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("first-passage"))).toBe("entry-269");
  expect(await page.evaluate(() => sessionStorage.getItem("book-fade"))).toBeNull();
});

test("a book measures the saved passage after the Arabic font loads", async ({ page }) => {
  await rememberAndTrackFirstPassage(page);
  await whileLoading(page, "**/Kitab-Regular*.ttf", async () => {
    await page.goto("/book/8", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("continuous")).toBeHidden();
  });
  await expect(page.getByTestId("matn-269")).toBeInViewport();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("first-passage"))).toBe("entry-269");
});

test("a stalled font cannot move text once the reader is visible", async ({ page }) => {
  await rememberAndTrackFirstPassage(page);
  const passage = page.getByTestId("matn-269");
  const layout = () =>
    passage.evaluate((node) => ({
      font: getComputedStyle(node).fontFamily,
      box: node.getBoundingClientRect().toJSON(),
    }));
  const before = await whileLoading(page, "**/Kitab-Regular*.ttf", async () => {
    await page.goto("/book/8", { waitUntil: "domcontentloaded" });
    await expect(passage).toBeInViewport();
    return layout();
  });
  await page.evaluate(() => document.fonts.ready);
  expect(await layout()).toEqual(before);
});

test("a failed app script still leaves the book readable", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reader.v1", JSON.stringify({ places: { 8: 269 } })));
  await page.route("**/_expo/static/js/**", (route) => route.abort());
  await page.goto("/book/8");
  await expect(page.getByTestId("matn-256")).toBeVisible();
});
