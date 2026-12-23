import { SITE, bookPath, hadithPath, catalog, digits, CONTENT_PATH, published } from "@forties/library";
import { brand } from "@forties/design";
import { readFileSync, writeFileSync, copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { expo } from "../apps/app/app.json";
import { description, pages } from "../apps/app/src/features/infoContent";
import source from "../content/library.json";

const root = resolve(import.meta.dir, "../apps/app/dist");
const library = catalog.parse(source);
const read = (path: string) => readFileSync(root + path, "utf8");
const write = (path: string, value: string) => writeFileSync(root + path, value);
const xml = (s: string) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const routes: string[] = [];
function finish(path: string, title: string, marker: string, summary: string) {
  const file = (path === "/" ? "/index" : path) + ".html";
  const html = read(file);
  if (!html.includes(marker)) throw new Error("Wrong or missing rendered content at " + path);
  const address = SITE + path;
  const label = xml(path === "/" ? brand : title + " · " + brand);
  const text = summary.trim().replace(/\s+/g, " ");
  const excerpt = xml(text.length > 175 ? text.slice(0, 175).replace(/\s+\S*$/, "") + "…" : text);
  const head = [
    `<title>${label}</title>`,
    `<link rel="canonical" href="${address}"/>`,
    `<meta name="description" content="${excerpt}"/>`,
    `<meta property="og:title" content="${label}"/>`,
    `<meta property="og:description" content="${excerpt}"/>`,
    `<meta property="og:url" content="${address}"/>`,
    `<meta property="og:image" content="${SITE}/icon.png"/>`,
  ].join("");
  const output = html.replace(/<meta name="description"[^>]*\/>/, "").replace(/<title>[^<]*<\/title>/, () => head);
  if (!output.includes(head)) throw new Error("Missing page metadata at " + path);
  write(file, output);
  routes.push(path);
}
if (read(CONTENT_PATH) !== JSON.stringify(published(library))) throw new Error("Library differs from bundle");
copyFileSync(resolve(import.meta.dir, "../apps/app", expo.icon), root + "/icon.png");
finish("/", brand, "books", description);
for (const [path, page] of Object.entries(pages)) finish("/" + path, page.title, page.title, page.body[0]!);
for (const b of library.books) {
  finish(bookPath(b.id), b.title, "entry-" + b.hadiths[0]!.id + '"', [b.title, b.author, ...b.topics].join(" · "));
  for (const h of b.hadiths) finish(hadithPath(h.id), b.title + " · الحديث " + digits(h.number), "matn-" + h.id + '"', h.matn);
}
copyFileSync(root + "/+not-found.html", root + "/404.html");
write(
  "/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    routes.map((route) => "<url><loc>" + SITE + route + "</loc></url>").join("\n") +
    "\n</urlset>",
);
write("/robots.txt", "User-agent: *\nAllow: /\nSitemap: " + SITE + "/sitemap.xml\n");
const host = new URL(SITE).host;
if (!expo.ios.associatedDomains.includes("applinks:" + host)) throw new Error("Wrong associated domain");
const components = expo.android.intentFilters
  .flatMap((f) => f.data)
  .map((link) => {
    if (link.host !== host || link.scheme !== "https") throw new Error("Wrong Android app link origin");
    return { "/": link.pathPrefix + "*" };
  });
for (const path of routes.filter((route) => /^\/(hadith|book)\//.test(route))) {
  if (!components.some((c) => path.startsWith(c["/"].slice(0, -1)))) throw new Error("App links do not cover " + path);
}
mkdirSync(root + "/.well-known", { recursive: true });
write(
  "/.well-known/apple-app-site-association",
  JSON.stringify({
    applinks: {
      details: [
        {
          appIDs: [expo.ios.appleTeamId + "." + expo.ios.bundleIdentifier],
          components,
        },
      ],
    },
  }),
);
const fingerprints = (process.env.ANDROID_CERT_SHA256 ?? "")
  .split(",")
  .map((x) => x.trim().toUpperCase())
  .filter(Boolean);
if (fingerprints.some((f) => !/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f)))
  throw new Error("Malformed Android signing certificate fingerprint");
if (!fingerprints.length) console.warn("No Play signing fingerprint supplied. Android links will open on the web.");
write(
  "/.well-known/assetlinks.json",
  JSON.stringify(
    fingerprints.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: { namespace: "android_app", package_name: expo.android.package, sha256_cert_fingerprints: fingerprints },
          },
        ]
      : [],
  ),
);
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
console.log(`Verified ${routes.length} routes for ${SITE}`);
