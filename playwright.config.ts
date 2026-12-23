import { defineConfig } from "@playwright/test";
import { SITE } from "@forties/library";

export default defineConfig({
  testDir: "./tests",
  timeout: 30000,
  expect: { timeout: 6000 },
  workers: 2,
  use: { baseURL: SITE, viewport: { width: 390, height: 844 }, locale: "ar", colorScheme: "light", screenshot: "only-on-failure" },
});
