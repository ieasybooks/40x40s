import { email, SITE } from "@forties/library";
import { button, test, expect } from "./app";

const titles = {
  about: ["عن الموسوعة", "About 40x40s"],
  support: ["الدعم والتواصل", "Contact & support"],
  privacy: ["سياسة الخصوصية", "Privacy policy"],
  terms: ["شروط الاستخدام", "Terms of use"],
} as const;

test.describe("public information without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
  for (const lang of ["ar", "en"]) {
    test(`the ${lang} pages have working links, dates and matching metadata`, async ({ page }) => {
      const en = lang === "en";
      for (const [name, labels] of Object.entries(titles)) {
        const path = (en ? "/en/" : "/") + name;
        await page.goto(path);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("html")).toHaveAttribute("dir", en ? "ltr" : "rtl");
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(labels[en ? 1 : 0]);
        await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + path);
        await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", SITE + path);
        await expect(page.locator('link[hreflang="ar"]')).toHaveAttribute("href", SITE + "/" + name);
        await expect(page.locator('link[hreflang="en"]')).toHaveAttribute("href", SITE + "/en/" + name);
        if (name === "about") {
          await expect(page.getByText(en ? /\d+ books · \d+ entries/ : /الكتب [٠-٩]+ · الأحاديث [٠-٩]+/)).toBeVisible();
        } else {
          await expect(page.getByRole("link", { name: email }).first()).toHaveAttribute("href", "mailto:" + email);
        }
        if (name === "privacy" || name === "terms")
          await expect(page.getByText(en ? /Last updated \d+/ : /آخر تحديث [٠-٩]+/)).toBeVisible();
        if (name === "support")
          await expect(page.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", "https://github.com/ieasybooks/40x40s/issues");
        await expect(page.getByRole("link", { name: en ? "Back" : "رجوع" })).toHaveAttribute("href", "/");
        await page.getByRole("link", { name: en ? "العربية" : "English" }).click();
        await expect(page).toHaveURL(SITE + (en ? "/" : "/en/") + name);
      }
    });
  }
});

test("the wide library remains Arabic beside English pages and opens books in RTL", async ({ page }) => {
  await page.setViewportSize({ width: 1150, height: 800 });
  await page.goto("/en/privacy");
  await expect(page.getByRole("heading", { name: "Privacy policy" })).toHaveCSS("direction", "ltr");
  const book = button(page, "الأربعون القلبية");
  await expect(book).toHaveCSS("direction", "rtl");
  await expect(page.getByTestId("books").locator('[aria-current="true"]')).toHaveCount(0);
  await book.click();
  await expect(page).toHaveURL(/\/book\/8$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + "/book/8");
  await expect(page).toHaveTitle(/الأربعون القلبية/);
  await button(page, "رجوع").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "Privacy policy" })).toBeVisible();
});
