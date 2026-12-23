import { SITE, bookPath, hadithPath, catalog, CONTENT_PATH, published } from "@forties/library";
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { expo } from "../apps/app/app.json";
import { languages, pageNames, pagePath, pages } from "../apps/app/src/features/infoContent";
import source from "../content/library.json";
import { appPath } from "../apps/app/src/features/stores/links";
import { appleLinks, androidLinks } from "./app-links";

const root = resolve(import.meta.dir, "../apps/app/dist");
const library = catalog.parse(source);
const read = (path: string) => readFileSync(root + path, "utf8");
const write = (path: string, value: string) => writeFileSync(root + path, value);
const xml = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const routes: string[] = [];
function finish(path: string, marker: string) {
  const file = (path === "/" ? "/index" : path) + ".html";
  const html = read(file);
  const head = html.slice(0, html.indexOf("</head>"));
  if (!html.slice(head.length).includes(marker)) throw new Error("Wrong or missing rendered content at " + path);
  if (!head.includes(`<link rel="canonical" href="${SITE + path}"/>`) || !head.includes('<meta property="og:description"'))
    throw new Error("Missing page metadata at " + path);
  if (path.startsWith("/en/") && !head.includes('<html dir="ltr" lang="en">')) throw new Error("Wrong document language at " + path);
  if (!head.includes('<meta name="robots" content="noindex"')) routes.push(path);
}
if (read(CONTENT_PATH) !== JSON.stringify(published(library))) throw new Error("Library differs from bundle");
copyFileSync(resolve(import.meta.dir, "../apps/app", expo.icon), root + "/icon.png");
finish("/", "books");
for (const lang of languages) finish(appPath(lang), 'id="stores"');
for (const page of pageNames) {
  for (const lang of languages) finish(pagePath(page, lang), xml(pages[page][lang].title));
}
for (const b of library.books) {
  finish(bookPath(b.id), "entry-" + b.hadiths[0]!.id + '"');
  for (const h of b.hadiths) finish(hadithPath(h.id), "matn-" + h.id + '"');
}
copyFileSync(root + "/+not-found.html", root + "/404.html");
write(
  "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes.map((route) => "<url><loc>" + SITE + route + "</loc></url>").join("\n") +
    "\n</urlset>",
);
write("/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + SITE + "/sitemap.xml\n");
mkdirSync(root + "/.well-known", { recursive: true });
write("/.well-known/apple-app-site-association", JSON.stringify(appleLinks()));
write("/.well-known/assetlinks.json", JSON.stringify(androidLinks()));
write(
  "/_headers",
  `/.well-known/apple-app-site-association
  Content-Type: application/json
/_expo/static/*
  Cache-Control: public, max-age=31536000, immutable
${CONTENT_PATH}
  Cache-Control: public, max-age=0, must-revalidate
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
`,
);
console.log(`Verified ${routes.length} sitemap pages and ${languages.length} app pages for ${SITE}`);
