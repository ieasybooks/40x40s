import { expect, test } from "bun:test";
import source from "../../content/library.json";
import { catalog, findPassage, correction, reference, email } from "./index";

const library = catalog.parse(source);
test("complete quotes and permanent addresses survive every available and missing field", () => {
  for (const book of library.books)
    for (const hadith of book.hadiths) {
      const { link, text } = reference({ book, hadith });
      expect(link).toBe("https://40x40s.com/hadith/" + hadith.id);
      expect(text).toContain(hadith.matn);
      expect(text).toContain(book.author);
      expect(text).toContain(book.title);
      if (hadith.sanad) expect(text).toContain(hadith.sanad);
      if (hadith.takhreej) expect(text).toContain(hadith.takhreej);
      expect(text).not.toMatch(/EMPTY|undefined|null/);
    }
});
test("Arabic report drafts preserve punctuation and keep all notes in the body", () => {
  const passage = findPassage(library, 269)!;
  const note = "اختبار & ?# + %\nنصّ";
  const { uri, body } = correction({ ...passage, revision: 24 }, "خطأ في التشكيل", note);
  const url = new URL(uri);
  expect(url.pathname).toBe(email);
  expect(url.searchParams.get("subject")).toContain("خطأ في التشكيل");
  expect(url.searchParams.get("body")).toBe(body);
  expect(body).toContain(note);
  expect(body).toContain("إصدار المكتبة ٢٤");
  expect(body).toContain("الحديث ١٤ · ص ١٢٥");
  expect(body).toContain("https://40x40s.com/hadith/269");
});
