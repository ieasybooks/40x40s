import { catalog, CONTENT_PATH, SITE, type Library } from "@forties/library";
import { execFileSync } from "node:child_process";
import source from "../content/library.json";

export function assertRelease(previous: Library, next: Library) {
  if (
    next.revision < previous.revision ||
    (next.revision === previous.revision && JSON.stringify(previous.books) !== JSON.stringify(next.books))
  ) {
    throw new Error("Increase content/library.json revision before publishing changes.");
  }
  for (const b of previous.books) {
    const book = next.books.find((n) => n.id === b.id);
    if (!book) throw new Error("Missing book " + b.id);
    const ids = new Set(book.hadiths.map((h) => h.id));
    for (const h of b.hadiths) if (!ids.has(h.id)) throw new Error("Missing linked hadith " + h.id);
  }
}
if (import.meta.main) {
  const next = catalog.parse(source);
  const base = process.argv[2];
  if (base) {
    if (execFileSync("git", ["ls-tree", "--name-only", base, "--", "content/library.json"], { encoding: "utf8" }).trim()) {
      const old = execFileSync("git", ["show", base + ":content/library.json"], { encoding: "utf8", maxBuffer: 10_000_000 });
      assertRelease(catalog.parse(JSON.parse(old)), next);
    }
  } else {
    const response = await fetch(SITE + CONTENT_PATH, { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Could not verify the published content. HTTP " + response.status);
    assertRelease(catalog.parse(await response.json()), next);
    const association = await fetch(SITE + "/.well-known/assetlinks.json", { cache: "no-store", signal: AbortSignal.timeout(15000) });
    if (!association.ok) throw new Error("Could not check Android app links.");
    const live = await association.json();
    if (!Array.isArray(live)) throw new Error("Expected an Android association list.");
    if (live.length && !process.env.ANDROID_CERT_SHA256?.trim()) throw new Error("Set ANDROID_CERT_SHA256 to preserve Android app links.");
  }
}
