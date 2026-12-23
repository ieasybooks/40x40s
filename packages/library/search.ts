import type { Book, Passage } from "./catalog";
import { normalize } from "./arabic";

export type Result = { book: Book; passage?: Passage; excerpt: string };
const field = (text: string) => ({ text, key: normalize(text) });
const fields = (items: (string | null | undefined)[]) => items.filter((s): s is string => !!s).map(field);
const numberLabels = new Set(["الحديث", "حديث", "رقم"]);

export function searchIndex(library: { books: Book[] }) {
  const books = library.books.map((book) => ({
    book,
    labels: fields([book.title, book.author, book.shortAuthor, ...book.topics]),
    entries: book.hadiths.map((hadith) => ({
      hadith,
      parts: fields([hadith.matn, hadith.sanad, hadith.section, hadith.title, hadith.takhreej]),
    })),
  }));
  return (query: string, bookId?: number): Result[] => {
    const words = normalize(query).split(" ").filter(Boolean);
    if (!words.length) return [];
    const numbers = words.filter((w) => /^\d+$/.test(w));
    const terms = numbers.length ? words.filter((w) => !numbers.includes(w) && !numberLabels.has(w)) : words;
    const hits: Result[] = [],
      citations: Result[] = [];
    for (const { book, labels, entries } of books) {
      if (bookId !== undefined && book.id !== bookId) continue;
      const missing = terms.filter((w) => !labels.some((f) => f.key.includes(w)));
      if (!missing.length && !numbers.length && !bookId) {
        const label = labels.find((f) => terms.every((w) => f.key.includes(w)));
        hits.push({ book, excerpt: label && label.text !== book.title ? label.text : book.author });
      }
      const required = numbers.length ? missing : terms;
      for (const { hadith, parts } of entries) {
        const printed = numbers.every((w) => Number(w) === hadith.number);
        const sought = printed ? required : words;
        if (!sought.every((w) => parts.some((f) => f.key.includes(w)))) continue;
        const best = parts.find((f) => sought.some((w) => f.key.includes(w)));
        (printed ? hits : citations).push({ book, passage: { book, hadith }, excerpt: best?.text ?? hadith.matn });
      }
    }
    return hits.length ? hits : citations;
  };
}
export function highlighted(text: string, query: string) {
  const terms = normalize(query).split(" ").filter(Boolean);
  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((part) => {
      const key = normalize(part);
      return { text: part, match: terms.some((w) => key.includes(w)) };
    });
}
