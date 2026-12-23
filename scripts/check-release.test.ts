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

test("an existing hadith cannot be reassigned to another book", () => {
  const original = catalog.parse(source);
  const next = structuredClone(original);
  next.revision++;
  const moved = next.books[0]!.hadiths.pop()!;
  const destination = next.books[1]!.hadiths;
  destination.push({ ...moved, number: destination.at(-1)!.number + 1 });
  expect(() => assertRelease(original, catalog.parse(next))).toThrow("Missing linked hadith " + moved.id);
});
