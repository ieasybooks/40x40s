import type { BrowserContext } from "@playwright/test";
import { existsSync } from "node:fs";
import { resolve, sep } from "node:path";
import { SITE } from "@forties/library";

const root = resolve("apps/app/dist");
export async function useExport(context: BrowserContext) {
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== SITE) return route.abort();
    const name = resolve(root, "." + decodeURIComponent(url.pathname));
    const file = [name + ".html", name + "/index.html", name].find((path) => path.startsWith(root + sep) && existsSync(path));
    if (!file) return route.fulfill({ status: 404 });
    return route.fulfill({ path: file });
  });
}
