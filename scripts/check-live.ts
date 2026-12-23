import { CONTENT_PATH, SITE, bookPath, hadithPath } from "@forties/library";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import { languages, pageNames, pagePath } from "../apps/app/src/features/infoContent";

const dist = new URL("../apps/app/dist/", import.meta.url);
const book = bookPath(8);
const passage = hadithPath(269);
const information = pageNames.flatMap((page) => languages.map((lang) => pagePath(page, lang)));
const www = new URL(passage + "?from=share", SITE);
www.hostname = "www." + www.hostname;

async function get(url: string | URL, status = 200) {
  const response = await fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (response.status !== status) throw new Error(`${url} returned ${response.status}, expected ${status}`);
  return response;
}

async function matches(path: string, file: string, type: string) {
  const response = await get(SITE + path);
  if (!response.headers.get("content-type")?.startsWith(type)) throw new Error("Wrong content type for " + path);
  const expected = await readFile(new URL(file, dist));
  if (!expected.equals(new Uint8Array(await response.arrayBuffer()))) throw new Error("Live file differs from this build at " + path);
}

async function verify() {
  const redirect = await get(www, 308);
  if (redirect.headers.get("location") !== SITE + www.pathname + www.search) throw new Error("www lost the path or query");
  await get(SITE + "/missing-page-check", 404);
  await Promise.all([
    matches("/", "index.html", "text/html"),
    matches("/og-card.png", "og-card.png", "image/png"),
    matches("/apple-touch-icon.png", "apple-touch-icon.png", "image/png"),
    ...languages.map((lang) => matches(`/stores/qr-${lang}.svg`, `stores/qr-${lang}.svg`, "image/svg+xml")),
    ...[book, passage, "/app", "/en/app", ...information].map((path) => matches(path, path.slice(1) + ".html", "text/html")),
    ...[CONTENT_PATH, "/.well-known/apple-app-site-association", "/.well-known/assetlinks.json"].map((path) =>
      matches(path, path.slice(1), "application/json"),
    ),
    matches("/sitemap.xml", "sitemap.xml", "application/xml"),
  ]);
}

// Cloudflare can still serve the previous version briefly after the upload.
for (let attempt = 1; ; attempt++) {
  try {
    await verify();
    console.log(`${SITE} serves this build, including the library, shared links and app associations.`);
    break;
  } catch (error) {
    if (attempt >= 12) throw error;
    console.warn(String(error));
    await delay(10_000);
  }
}
