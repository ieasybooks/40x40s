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
