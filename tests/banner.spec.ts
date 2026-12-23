import { SITE } from "@forties/library";
import { button, expect, test } from "./app";

const appleId = process.env.EXPO_PUBLIC_APPLE_APP_ID;
const huaweiId = process.env.EXPO_PUBLIC_HUAWEI_APP_ID;
const googlePlay = "https://play.google.com/store/apps/details?id=com.ieasybooks.forties";
const appStore = appleId ? "https://apps.apple.com/app/id" + appleId : null;
const appGallery = huaweiId ? "https://appgallery.huawei.com/app/C" + huaweiId : null;

const android = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/142.0.0.0 Mobile Safari/537.36";
const safari = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 Version/18.5 Mobile/15E148 Safari/604.1";
const intent = (path: string) =>
  `intent://${path}#Intent;scheme=forties;package=com.ieasybooks.forties;S.browser_fallback_url=${encodeURIComponent(googlePlay)};end`;

test.describe("the mobile app banner", () => {
  test.use({ userAgent: android, hasTouch: true });
  test("Android gets the passage before Expo starts, follows navigation and can reclaim the space", async ({ page }) => {
    let resume!: () => void;
    const held = new Promise<void>((resolve) => {
      resume = resolve;
    });
    await page.route("**/_expo/static/js/**", async (route) => {
      await held;
      await route.fallback();
    });
    await page.goto("/hadith/269?from=share", { waitUntil: "commit" });
    const bar = page.locator("#app-banner");
    const link = bar.getByRole("link");
    const root = page.locator("#root");
    try {
      await expect(bar).toBeVisible();
      await expect(link).toHaveAttribute("href", intent("hadith/269?from=share"));
      await expect(page.getByTestId("matn-269")).toBeVisible();
      await expect(page.locator("body[data-ready]")).toHaveCount(0);
      expect((await root.boundingBox())!.y).toBe(60);
    } finally {
      resume();
    }
    await page.locator("body[data-ready]").waitFor();
    const box = (await root.boundingBox())!;
    expect(box.height + box.y).toBe(page.viewportSize()!.height);
    await button(page, "الحديث التالي").tap();
    await expect(link).toHaveAttribute("href", intent("hadith/270"));
    await bar.getByRole("button", { name: "إغلاق" }).tap();
    await expect(bar).toBeHidden();
    expect((await root.boundingBox())!.y).toBe(0);
    await button(page, "الحديث السابق").tap();
    await expect(page).toHaveURL(/\/hadith\/269$/);
    await expect(bar).toBeHidden();
    await page.reload();
    await expect(bar).toBeVisible();
  });

  test("the banner follows the page language and saved theme", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("reader.v1", JSON.stringify({ theme: "dark" })));
    await page.goto("/en/about");
    const bar = page.locator("#app-banner");
    await expect(bar.getByRole("link")).toHaveText("Open");
    await expect(bar).toHaveCSS("background-color", "rgb(32, 37, 34)");
    await page.getByRole("link", { name: "العربية" }).tap();
    await expect(bar.getByRole("link")).toHaveText("فتح");
    await expect(bar.getByRole("link")).toHaveAttribute("href", intent("about"));
    await expect(bar.getByRole("button")).toHaveAccessibleName("إغلاق");
  });

  test("a standalone web app keeps its full height", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
    await page.goto("/");
    await expect(page.locator("#app-banner")).toBeHidden();
    expect((await page.locator("#root").boundingBox())!.y).toBe(0);
  });

  test("returning to the library from a missing link restores the mobile banner", async ({ page }) => {
    await page.route("**/missing", (route) => route.fulfill({ status: 404, path: "apps/app/dist/404.html" }));
    await page.goto("/missing");
    await page.locator("body[data-ready]").waitFor();
    await expect(page.locator("#app-banner")).toHaveCount(0);
    await page.getByRole("link", { name: "العودة إلى المكتبة" }).click();
    await expect(page.locator("#app-banner a")).toHaveAttribute("href", intent(""));
  });

  test("the shareable app address redirects Android to the official package", async ({ page }) => {
    const requested = page.waitForRequest(googlePlay);
    await page.route("https://play.google.com/**", (route) => route.fulfill({ contentType: "text/html", body: "<title>Play</title>" }));
    await page.goto("/app", { waitUntil: "commit" });
    expect((await requested).url()).toBe(googlePlay);
    await expect(page).toHaveURL(googlePlay);
  });
});

for (const [device, userAgent, url] of [
  ["iPhone", safari, appleId ? null : "forties://book/8?from=share"],
  ["iOS Chrome", safari.replace("Version/18.5", "CriOS/141.0"), appStore ?? "forties://book/8?from=share"],
  ["Huawei", android + " HuaweiBrowser/15.0", appGallery ?? "forties://book/8?from=share"],
  ["Android in-app browser", android + " Instagram", googlePlay],
  ["HarmonyOS NEXT", android + " OpenHarmony HuaweiBrowser/15.0", null],
] as const) {
  test.describe(device, () => {
    test.use({ userAgent });
    test("offers the right app destination for this phone", async ({ page }) => {
      await page.goto("/book/8?from=share");
      const bar = page.locator("#app-banner");
      if (url) {
        await expect(bar).toBeVisible();
        await expect(bar.getByRole("link")).toHaveAttribute("href", url);
      } else await expect(bar).toBeHidden();
      if (appleId)
        await expect(page.locator('meta[name="apple-itunes-app"]')).toHaveAttribute(
          "content",
          `app-id=${appleId}, app-argument=${SITE}/book/8?from=share`,
        );
    });
  });
}

test.describe("iPhone app page", () => {
  test.use({ userAgent: safari });
  test("About opens the English app page with the iOS destination and a way back to the web", async ({ page }) => {
    await page.goto("/en/about");
    const download = page.getByRole("link", { name: "Get the mobile app" });
    await expect(download).toHaveAttribute("href", "/en/app");
    if (appStore) {
      await page.route("https://apps.apple.com/**", (route) => route.fulfill({ body: "<title>App Store</title>" }));
      await download.click();
      await expect(page).toHaveURL(appStore);
      return;
    }
    await download.click();
    await expect(page).toHaveURL(SITE + "/en/app");
    await expect(page.getByRole("link", { name: "Open the installed app" })).toHaveAttribute("href", "forties://");
    await expect(page.getByRole("link", { name: /Google Play/ })).toBeHidden();
    await page.getByRole("link", { name: "Read on the web" }).click();
    await expect(page.locator("#app-banner a")).toHaveAttribute("href", "forties://");
  });
});

test("desktop app pages have local badges and QR codes without another banner", async ({ page }) => {
  await page.setViewportSize({ width: 1120, height: 810 });
  await page.goto("/");
  await expect(page.locator("#app-banner")).toBeHidden();
  for (const lang of ["ar", "en"]) {
    const path = lang === "en" ? "/en/app" : "/app";
    await page.goto(lang === "en" ? "/en/about" : "/about");
    await expect(button(page, "المكتبة")).toBeVisible();
    await page.getByRole("link", { name: lang === "en" ? "Get the mobile app" : "تنزيل تطبيق الموسوعة" }).click();
    await expect(page).toHaveURL(SITE + path);
    await expect(page.locator("#app-banner,meta[name=apple-itunes-app]")).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", SITE + path);
    await expect(page.getByRole("link", { name: /Google Play/ })).toHaveAttribute("href", googlePlay);
    if (appStore) await expect(page.getByRole("link", { name: /App Store/ })).toHaveAttribute("href", appStore);
    if (appGallery) await expect(page.getByRole("link", { name: /AppGallery/ })).toHaveAttribute("href", appGallery);
    await expect(page.locator('img[src="/stores/qr-' + lang + '.svg"]')).toBeVisible();
    await expect.poll(() => page.evaluate(() => Array.from(document.images).every((img) => img.naturalWidth > 0))).toBe(true);
  }
});
