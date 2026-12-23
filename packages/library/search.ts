import type { Book, Library, Passage } from "./catalog";

import { normalize } from "./arabic";
export type Result = { book: Book; passage?: Passage; excerpt: string };
export function searchIndex(library: Library) {
  const books = library.books.map((book) => ({
    book,
    labels: [book.title, book.author, book.shortAuthor, ...book.topics].filter((s): s is string => !!s).map(field),
    entries: book.hadiths.map((hadith) => ({
      hadith,
      fields: [hadith.matn, hadith.sanad, hadith.section, hadith.title, hadith.takhreej].filter((s): s is string => !!s).map(field),
    })),
  }));
  return (query: string, bookId?: number): Result[] => {
    const words = normalize(query).split(" ").filter(Boolean);
    if (!words.length) return [];
    const numbers = words.filter((w) => /^\d+$/.test(w));
    const terms = words.filter((w) => !numbers.includes(w));
    const hits: Result[] = [];
    for (const { book, labels, entries } of books) {
      if (bookId !== undefined && book.id !== bookId) continue;
      const missing = terms.filter((w) => !labels.some((f) => f.key.includes(w)));
      if (!missing.length && !numbers.length) {
        const label = labels.find((f) => terms.every((w) => f.key.includes(w)));
        hits.push({ book, excerpt: label?.text ?? book.title });
      }
      for (const { hadith, fields } of entries) {
        if (!numbers.every((n) => Number(n) === hadith.number)) continue;
        const required = numbers.length || missing.length ? missing : terms;
        if (!required.every((w) => fields.some((f) => f.key.includes(w)))) continue;
        const best = fields.find((f) => required.some((w) => f.key.includes(w)));
        hits.push({ book, passage: { book, hadith }, excerpt: best?.text ?? hadith.matn });
      }
    }
    return hits;
  };
}
const field = (text: string) => ({ text, key: normalize(text) });
export function highlighted(text: string, query: string) {
  const terms = normalize(query).split(" ").filter(Boolean);
  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      match: terms.some((term) => normalize(part).includes(term)),
    }));
}
