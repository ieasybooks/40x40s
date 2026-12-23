import { expect, test } from "bun:test";
import { bookPath, hadithPath } from "@forties/library";
import { pageNames, languages, pagePath } from "../apps/app/src/features/infoContent";
import source from "../content/library.json";
import { appleLinks, androidLinks, preserveAndroidLinks, apkCertificate } from "./app-links";

test("the Android filter and Apple association claim reader links while store policies stay on the web", () => {
  const detail = appleLinks().applinks.details[0]!;
  expect(detail.appIDs).toEqual(["KJ597HLVMB.com.ieasybooks.forties"]);
  const patterns = detail.components.map((component) => component["/"]);
  const claimed = (path: string) => patterns.some((rule) => (rule.endsWith("*") ? path.startsWith(rule.slice(0, -1)) : path === rule));
  for (const path of ["/", "/app", "/en/app"]) expect(claimed(path)).toBe(true);
  for (const book of source.books) {
    expect(claimed(bookPath(book.id))).toBe(true);
    for (const h of book.hadiths) expect(claimed(hadithPath(h.id))).toBe(true);
  }
  for (const lang of languages) for (const page of pageNames) expect(claimed(pagePath(page, lang))).toBe(false);
  for (const path of ["/app-ads.txt", "/content/v1/library.json", "/.well-known/assetlinks.json", "/unknown"])
    expect(claimed(path)).toBe(false);
});

test("keep the release APK signature and refuse to drop any live Play certificate", () => {
  const apk = androidLinks("");
  expect(apk[0]!.target.sha256_cert_fingerprints).toEqual([apkCertificate]);
  const play = Array(32).fill("AB").join(":");
  const both = androidLinks([play.toLowerCase(), apkCertificate].join(","));
  expect(both[0]!.target.sha256_cert_fingerprints).toEqual([apkCertificate, play]);
  preserveAndroidLinks([], apk);
  preserveAndroidLinks(apk, both);
  expect(() => preserveAndroidLinks(both, apk)).toThrow("ANDROID_CERT_SHA256");
  expect(() => androidLinks("not-signed")).toThrow("Malformed");
});
