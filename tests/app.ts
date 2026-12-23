import { expect, test as base, type Page } from "@playwright/test";
import { useExport } from "./export";

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await useExport(page.context());
    await use(page);
    expect(errors).toEqual([]);
  },
});
export { expect };
export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

export async function beforeExpo<T>(page: Page, path: string, inspect: () => Promise<T>) {
  let resume!: () => void;
  const held = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route("**/_expo/static/js/**", async (route) => {
    await held;
    await route.fallback();
  });
  try {
    await page.goto(path, { waitUntil: "commit" });
    return await inspect();
  } finally {
    resume();
    await page.locator("body[data-ready]").waitFor();
  }
}
