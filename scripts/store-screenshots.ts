import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { SITE } from "@forties/library";
import { brand, day } from "@forties/design";
import { languages } from "../apps/app/store/store.json";
import { useExport } from "../tests/export";

const browser = await chromium.launch();

async function save(stores: string[], filename: string, png: Buffer) {
  for (const store of stores) {
    for (const lang of Object.keys(languages)) {
      const path = join("apps/app/store/screenshots", store, lang, filename);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, png);
    }
  }
}

async function screens(device: string, width: number, height: number, deviceScaleFactor: number) {
  const stores = device === "phone" ? ["google-play", "appgallery"] : ["app-store"];
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor,
    locale: "ar",
    hasTouch: true,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  await useExport(page.context());
  const snap = async (name: string) => {
    await page.evaluate(() => document.fonts.ready);
    await save(stores, device + "/" + name + ".png", await page.screenshot({ animations: "disabled", caret: "hide" }));
  };
  const tap = (name: string) => page.getByRole("button", { name, exact: true }).click();
  await page.goto(SITE);
  await page.getByRole("button", { name: "المكتبة", exact: true }).waitFor();
  if (device === "ipad") await page.getByTestId("continuous").waitFor();
  await snap("01-library");
  await tap("الأربعون القلبية");
  await tap("فهرس الكتاب");
  await tap("الحديث ١٤");
  await page.getByRole("button", { name: "الحديث ١٤، فتح فهرس الكتاب" }).waitFor();
  await snap("02-reader");
  await tap("رجوع");
  await tap("البحث");
  const input = page.getByRole("textbox");
  await input.fill("العلم");
  await input.blur();
  await page.getByText(/النتائج ·/).waitFor();
  await snap("03-search");
  await page.goto(SITE + "/hadith/218");
  await tap("إعدادات القراءة");
  await tap("ليلي");
  await tap("إغلاق");
  await page.getByRole("button", { name: "ليلي", exact: true }).waitFor({ state: "hidden" });
  await snap("04-night");
  await page.close();
}

async function artwork() {
  const page = await browser.newPage({ viewport: { width: 1024, height: 500 } });
  const icon = await readFile("apps/app/assets/app/icon.png", "base64");
  const font = await readFile("packages/design/fonts/NotoNaskhArabicUI-600.ttf", "base64");
  await page.setContent(`<html dir="rtl" lang="ar"><style>
    @font-face{font-family:Naskh;src:url(data:font/ttf;base64,${font})}
    body{margin:0;display:flex;align-items:center;justify-content:center;gap:52px;background:${day.green};color:${day.onGreen};font:84px Naskh}
    img{width:330px}
  </style><img src="data:image/png;base64,${icon}"><div>${brand}</div></html>`);
  await page.evaluate(() => document.fonts.ready);
  await save(["google-play"], "feature-graphic.png", await page.screenshot());
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.screenshot({ path: "apps/app/public/og-card.png" });
  for (const [store, size] of [
    ["google-play", 512],
    ["appgallery", 216],
  ] as const) {
    await page.setViewportSize({ width: size, height: size });
    await page.addStyleTag({ content: "div{display:none} img{width:100%}" });
    await save([store], "icon.png", await page.screenshot());
  }
  await page.setViewportSize({ width: 180, height: 180 });
  await page.screenshot({ path: "apps/app/public/apple-touch-icon.png" });
  await page.close();
}

try {
  await artwork();
  await screens("iphone", 402, 874, 3);
  await screens("ipad", 1032, 1376, 2);
  await screens("phone", 432, 768, 2.5);
} finally {
  await browser.close();
}
