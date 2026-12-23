import { button, test, expect } from "./app";
import { digits, SITE, CONTENT_PATH, catalog, findPassage, published } from "@forties/library";
import source from "../content/library.json" with { type: "json" };

test("canceling share leaves the clipboard alone and failed copies offer manual selection", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: async () => {
        throw new DOMException("Canceled", "AbortError");
      },
    });
    Object.defineProperty(navigator, "clipboard", {
      value: {
        async writeText() {
          sessionStorage.setItem("copyAttempted", "yes");
          throw new DOMException("Access denied", "NotAllowedError");
        },
      },
    });
    document.execCommand = () => false;
  });
  await page.goto("/hadith/269");
  await button(page, "مشاركة الحديث").click();
  await button(page, "مشاركة النص").click();
  expect(await page.evaluate(() => sessionStorage.getItem("copyAttempted"))).toBeNull();
  await button(page, "نسخ الرابط").click();
  await expect(page.getByText(/حدّد النص وانسخه يدويًا/)).toBeVisible();
  await expect(page.getByRole("dialog").getByText(/40x40s\.com\/hadith\/269/)).toBeVisible();
});

test("copy, native web share, source and email drafts include the right reference", async ({ page, context }, testInfo) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      value: async (data: ShareData) => {
        sessionStorage.setItem("share", JSON.stringify(data));
      },
    });
    window.open = (url, target) => {
      sessionStorage.setItem("external", String(url));
      sessionStorage.setItem("target", String(target));
      return null;
    };
  });
  const tap = (name: string) => button(page, name).click();
  await page.goto("/hadith/269");
  await tap("مشاركة الحديث");
  await page.screenshot({ path: testInfo.outputPath("share.png") });
  await tap("نسخ الحديث مع المصدر");
  await expect(page.getByText("نُسخ الحديث مع المصدر")).toBeVisible();
  const text = await page.evaluate(() => navigator.clipboard.readText());
  const { book, hadith: h } = findPassage(catalog.parse(source), 269)!;
  const location = "الحديث " + digits(h.number) + " · ص " + digits(h.page);
  if (h.takhreej) expect(text).toContain(h.takhreej);
  expect(text).toContain(location);
  expect(text).toContain(SITE + "/hadith/269");
  await tap("مشاركة النص");
  expect(await page.evaluate(() => sessionStorage.getItem("share"))).toBe(JSON.stringify({ text }));
  await tap("مشاركة الرابط فقط");
  expect(await page.evaluate(() => sessionStorage.getItem("share"))).toBe(JSON.stringify({ url: SITE + "/hadith/269" }));
  await tap("إغلاق");
  await tap("المزيد");
  await tap("مصدر الحديث");
  await expect(page.getByText([book.title, book.author, location].join(" "), { exact: true })).toBeVisible();
  await expect(button(page, "مصدر الكتاب")).toHaveCount(0);
  await tap("إغلاق");
  await tap("فهرس الكتاب");
  await expect(page.getByRole("dialog").getByText(book.author, { exact: true })).toBeVisible();
  await expect(button(page, "مصدر الكتاب")).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem("external"))).toBeNull();
  await tap("إغلاق");
  await tap("المزيد");
  await tap("الإبلاغ عن خطأ");
  await tap("خطأ في التشكيل");
  await page.getByLabel("ملاحظاتك", { exact: true }).fill("ملاحظة & #");
  await tap("إرسال بالبريد الإلكتروني");
  const draft = new URL((await page.evaluate(() => sessionStorage.getItem("external")))!);
  expect(await page.evaluate(() => sessionStorage.getItem("target"))).toBe("_self");
  expect(draft.protocol).toBe("mailto:");
  expect(draft.searchParams.get("body")).toContain("ملاحظة & #");
  expect(draft.searchParams.get("body")).toContain(SITE + "/hadith/269");
  await tap("نسخ البلاغ");
  await expect(page.getByText("نُسخ البلاغ")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(draft.searchParams.get("body"));
  await page.screenshot({ path: testInfo.outputPath("report.png") });
});
test("first launch with no update endpoint, a correction mid-read, and an offline restart", async ({ page }) => {
  let checks = 0;
  let finish!: () => void;
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const data = published(catalog.parse(source));
  data.revision++;
  const entry = data.books.find((b) => b.id === 8)!.hadiths.find((h) => h.id === 269)!;
  const before = entry.page;
  entry.page++;
  await page.route("**" + CONTENT_PATH, async (route) => {
    checks++;
    if (checks !== 2) return route.abort();
    await pending;
    return route.fulfill({ json: data });
  });
  await page.goto("/");
  await button(page, "البحث").click();
  await page.getByRole("textbox").fill("القلبية ١٤");
  await button(page, "الأربعون القلبية · الحديث ١٤").click();
  await button(page, "حفظ الحديث").click();
  expect(checks).toBe(1);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(button(page, "إزالة من المحفوظات")).toBeVisible();

  await expect(page.getByText("ص " + digits(before), { exact: true })).toBeVisible();
  finish();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("library.v1"))).not.toBeNull();
  await expect(page.getByText("ص " + digits(before), { exact: true })).toBeVisible();
  await button(page, "المزيد").click();
  await button(page, "الإبلاغ عن خطأ").click();
  await button(page, "أخرى").click();
  await expect(page.getByText("إصدار المكتبة " + digits(source.revision))).toBeVisible();
  await page.reload();
  await expect(page.getByText("ص " + digits(entry.page), { exact: true })).toBeVisible();
  await expect(button(page, "إزالة من المحفوظات")).toBeVisible();
  expect(checks).toBe(3);
});
test("support pages, category filter and book-scoped search", async ({ page }) => {
  const tap = (name: string) => button(page, name).click();
  await page.goto("/");
  await tap("تصفية الكتب");
  await tap("تزكية");
  await expect(button(page, "الأربعون القلبية")).toBeVisible();
  await expect(button(page, "الأربعون في دلائل التوحيد")).toHaveCount(0);
  await tap("البحث");
  await tap("تحديد الكتاب");
  await tap("الأربعون القلبية");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("textbox").fill("١٤");
  await expect(button(page, "الأربعون القلبية · الحديث ١٤")).toBeVisible();
  await expect(page.getByText("النتائج · ١", { exact: true })).toBeVisible();
  await tap("القائمة");
  await tap("الدعم والتواصل");
  await expect(page).toHaveURL(/\/support$/);
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/support$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact & support");
  await page.getByRole("link", { name: "privacy policy", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/privacy$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + "/en/privacy");
  await expect(page).toHaveTitle("Privacy policy · 40x40s");
  await page.getByRole("link", { name: "العربية", exact: true }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.getByRole("link", { name: "شروط الاستخدام" }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await page.getByRole("link", { name: "عن الموسوعة" }).click();
  await expect(page).toHaveURL(/\/about$/);
  await page.getByRole("link", { name: "رجوع" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("١٤");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", SITE + "/");
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
});
