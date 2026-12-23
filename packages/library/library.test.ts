import { test, expect } from "bun:test";
import source from "../../content/library.json";
import {
  catalog,
  published,
  findPassage,
  headings,
  initialReader,
  normalize,
  searchIndex,
  highlighted,
  remember,
  toggleBookmark,
  readingIndex,
  readState,
  refresh,
  restore,
} from "./index";

const library = catalog.parse(source);
const search = searchIndex(library);
const passage = findPassage(library, 269)!;
test("search keeps printed numbering separate from stable identity", () => {
  for (const q of ["القلبية ١٤", "الْقَلْبِيَّةُ ١٤"]) {
    expect(search(q).map((h) => h.passage?.hadith.id)).toEqual([269]);
  }
  expect(
    search("محمد صالح المنجد 14")
      .map((h) => h.passage?.hadith.id)
      .sort((a, b) => a! - b!),
  ).toEqual([66, 269]);
  expect(search("السيرة ٤٣")[0]?.passage?.hadith.number).toBe(43);
  expect(search("٣١", 10)).toHaveLength(0);
  expect(search("٣٢", 10)[0]?.passage?.hadith.number).toBe(32);
});
test("match Arabic with alif variants and vowels without changing original glyphs", () => {
  const text = passage.hadith.matn;
  expect(normalize("إِنَّـمَا")).toBe("انما");
  const parts = highlighted(text, "يؤمن");
  expect(parts.map((t) => t.text).join("")).toBe(text);
  expect(parts.find((t) => t.match)?.text).toContain("يُؤْمِنُ");
  expect(search("البخاري", 8).some((hit) => hit.passage?.hadith.id === 269)).toBe(true);
  expect(search("EMPTY")).toHaveLength(0);
  expect(headings(passage.hadith)).toEqual({ number: "الحديث الرابع عشر", title: null, chapter: null });
});
test("reading positions and bookmarks survive independently across launches and reordered books", () => {
  const elsewhere = findPassage(library, 216)!;
  const saved = toggleBookmark(remember(initialReader, passage), elsewhere.hadith.id);
  const restored = readState(JSON.stringify(remember(saved, elsewhere)));
  expect(readingIndex(restored, passage.book)).toBe(13);
  expect(readingIndex(restored, { ...passage.book, hadiths: passage.book.hadiths.slice(1) })).toBe(12);
  expect(toggleBookmark(restored, 216).bookmarks).toEqual([]);
  expect(restored.bookmarks).toEqual([216]);
  expect(readState("{")).toEqual(initialReader);
});
test("malformed, incomplete, stale or offline responses never replace the active snapshot", async () => {
  const current = { library };
  const revision = library.revision + 1;
  for (const data of [
    null,
    { ...published(library), revision, books: library.books.slice(1) },
    { ...published(library), revision, books: library.books.concat(library.books) },
    { ...published(library), revision: 0 },
  ]) {
    expect(await refresh(current, "/", async () => Response.json(data))).toBe(current);
  }
  expect(
    await refresh(current, "/", async () => {
      throw new Error("offline");
    }),
  ).toBe(current);
  expect(restore(library, "bad").library).toBe(library);
});
test("updates keep ETags through launches and only install a complete newer library", async () => {
  const initial = await refresh({ library }, "/", async () => Response.json(published(library), { headers: { etag: '"one"' } }));
  const cached = restore(library, JSON.stringify(initial));
  expect(cached.library).toBe(library);
  let tag: string | null = null;
  const hit = await refresh(cached, "/", async (_, init) => {
    tag = new Headers(init.headers).get("if-none-match");
    return new Response(null, { status: 304 });
  });
  expect(String(tag)).toEqual('"one"');
  expect(hit).toBe(cached);
  const newer = { ...library, revision: library.revision + 1 };
  const updated = await refresh(cached, "/", async () => Response.json(published(newer)));
  expect(restore(library, JSON.stringify(updated)).library.revision).toBe(newer.revision);
  expect(restore(newer, JSON.stringify(initial)).library).toBe(newer);
});
test("a damaged setting cannot erase good bookmarks or positions", () => {
  const user = readState(JSON.stringify({ theme: "invalid", size: 3, bookmarks: [216, -1, 269], places: { 8: 269 }, other: "kept" }));
  expect(user.bookmarks).toEqual([216, 269]);
  expect(user.theme).toBe("system");
  expect(user.size).toBe(3);
  expect(user.other).toBe("kept");
  expect(readingIndex(user, passage.book)).toBe(13);
});
test("a printed number is independent of the editorial heading and numeric citations remain searchable", () => {
  expect(search("الحديث ۱۴")).toHaveLength(library.books.length);
  expect(search("البقرة 159").some((h) => h.book.id === 7)).toBe(true);
  expect(search("محمد رسول").every((h) => !h.passage || normalize(Object.values(h.passage.hadith).join(" ")).includes("محمد"))).toBe(true);
});
