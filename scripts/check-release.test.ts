import { expect, test } from "bun:test";
import { catalog } from "@forties/library";
import source from "../content/library.json";
import { assertRelease } from "./check-release";
test("publishing an edit requires a higher revision and preserves permanent links", () => {
  const original = catalog.parse(source);
  const edited = structuredClone(original);
  edited.books[0]!.author += " ";
  expect(() => assertRelease(original, edited)).toThrow("revision");
  edited.revision++;
  assertRelease(original, edited);
  edited.books[0]!.hadiths.pop();
  expect(() => assertRelease(original, edited)).toThrow("Missing linked hadith");
});
