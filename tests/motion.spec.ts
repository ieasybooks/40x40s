import type { Page } from "@playwright/test";
import { button, expect, test } from "./app";

async function trackReader(page: Page) {
  await page.locator("body[data-ready]").waitFor();
  const reader = page.getByTestId("continuous");
  await page.evaluate(() => document.fonts.ready);
  const samples = await reader.evaluateHandle((node) => {
    const steps: number[] = [];
    node.addEventListener("scroll", () => steps.push(node.scrollTop));
    return steps;
  });
  return {
    aligned: (id: number) =>
      expect
        .poll(() =>
          page
            .getByTestId("entry-" + id)
            .evaluate((item) =>
              Math.abs(item.getBoundingClientRect().top - item.closest('[data-testid="continuous"]')!.getBoundingClientRect().top),
            ),
        )
        .toBeLessThan(1),
    movedThrough: async () => {
      const end = await reader.evaluate((node) => node.scrollTop);
      return samples.evaluate((steps, end) => steps.some((y) => Math.abs(y - end) > 1), end);
    },
    reset: () =>
      samples.evaluate((steps) => {
        steps.length = 0;
      }),
  };
}

test("short jumps scroll, repeated taps keep their destination and the index skips intervening passages", async ({ page }) => {
  await page.goto("/book/8");
  const next = button(page, "الحديث التالي");
  const reader = await trackReader(page);
  await next.click();
  await reader.aligned(257);
  expect(await reader.movedThrough()).toBe(true);
  await next.click();
  await next.click();
  await reader.aligned(259);
  await expect(button(page, "الحديث ٤، فتح فهرس الكتاب")).toBeVisible();
  await button(page, "فهرس الكتاب").click();
  await reader.reset();
  await button(page, "الحديث ٣٠").click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await reader.aligned(285);
  expect(await reader.movedThrough()).toBe(false);
  await page.reload();
  await expect(button(page, "الحديث ٣٠، فتح فهرس الكتاب")).toBeVisible();
  await reader.aligned(285);
});

test("manual scrolling interrupts an animated jump and saves the actual passage", async ({ page }) => {
  await page.goto("/book/8");
  const reader = await trackReader(page);
  await page.getByTestId("continuous").evaluate((node) => {
    node.addEventListener(
      "scroll",
      () => {
        node.scrollTop = 0;
      },
      { once: true },
    );
  });
  await button(page, "الحديث التالي").click();
  await expect.poll(reader.movedThrough).toBe(true);
  await expect(button(page, "الحديث ١، فتح فهرس الكتاب")).toBeVisible();
  await reader.aligned(256);
  await page.reload();
  await page.locator("body[data-ready]").waitFor();
  await expect(button(page, "الحديث ١، فتح فهرس الكتاب")).toBeVisible();
  await reader.aligned(256);
});

test("reduced motion skips transitions and scrolls straight to the selected passage", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const effects = await page.evaluateHandle(() => {
    const effects: string[] = [];
    document.addEventListener("animationstart", (e) => effects.push(e.animationName));
    document.addEventListener("transitionstart", (e) => effects.push(e.propertyName));
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      effects.push("animate");
      return animate.apply(this, args);
    };
    return effects;
  });
  await button(page, "البحث").click();
  await button(page, "المكتبة").click();
  await button(page, "الأربعون القلبية").click();
  const reader = await trackReader(page);
  await button(page, "الحديث التالي").click();
  await reader.aligned(257);
  expect(await reader.movedThrough()).toBe(false);
  await button(page, "حفظ الحديث ٢").click();
  await expect(button(page, "إزالة الحديث ٢ من المحفوظات")).toBeVisible();
  await button(page, "إعدادات القراءة").click();
  await button(page, "ليلي").click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await effects.jsonValue()).toEqual([]);
});

test("opening a long chain keeps the next passage aligned", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("reader.v1", JSON.stringify({ collapseChains: true })));
  await page.goto("/book/1");
  const reader = await trackReader(page);
  await button(page, "عرض السند للحديث ١").click();
  await button(page, "الحديث التالي").click();
  await reader.aligned(2);
  await expect(button(page, "الحديث ٢، فتح فهرس الكتاب")).toBeVisible();
});

test("the restored night theme is in place before color transitions start", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.addInitScript(() => {
    document.addEventListener("transitionstart", (event) => {
      if (event.propertyName === "background-color") sessionStorage.setItem("initialFade", "yes");
    });
  });
  await page.goto("/");
  await page.locator("body[data-ready]").waitFor();
  expect(await page.evaluate(() => sessionStorage.getItem("initialFade"))).toBeNull();
});
