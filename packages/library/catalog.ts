import { digits, normalize } from "./arabic";
import { z } from "zod";

export const SITE = "https://40x40s.com";
export const CONTENT_PATH = "/content/v1/library.json";
export const hadithPath = (id: number) => `/hadith/${id}` as const;
export const bookPath = (id: number) => `/book/${id}` as const;

const id = z.int().positive();
const text = z.string().refine((s) => !!s.trim() && s.trim() !== "EMPTY");
const entry = z.object({
  id,
  number: id,
  page: id,
  section: text,
  title: text.nullable(),
  sanad: text.nullable(),
  matn: text,
  takhreej: text.nullable(),
});
const volume = z.object({
  id,
  title: text,
  author: text,
  shortAuthor: text.optional(),
  topics: z.array(text).min(1),
  link: z.url({ protocol: /^https$/ }),
  hadiths: z.array(entry).min(1),
});
export const catalog = z.object({ revision: id, books: z.array(volume).min(1) }).superRefine(({ books }, ctx) => {
  const ids = new Set<number>(),
    entries = new Set<number>();
  for (const b of books) {
    if (ids.has(b.id)) ctx.addIssue({ code: "custom", message: `Duplicate book ID ${b.id}` });
    ids.add(b.id);
    let last = 0;
    for (const h of b.hadiths) {
      if (entries.has(h.id)) ctx.addIssue({ code: "custom", message: `Duplicate hadith ID ${h.id}` });
      if (h.number <= last) ctx.addIssue({ code: "custom", message: `Book ${b.id} has an out-of-order or repeated number ${h.number}` });
      entries.add(h.id);
      last = h.number;
    }
  }
});
export type Library = z.infer<typeof catalog>;
export type Book = z.infer<typeof volume>;
export type Edition = { book: Book; revision: number };
export type Hadith = z.infer<typeof entry>;
export type Passage = { book: Book; hadith: Hadith };
export function findPassage(library: Library, id: number): Passage | undefined {
  for (const book of library.books) {
    const hadith = book.hadiths.find((h) => h.id === id);
    if (hadith) return { book, hadith };
  }
}

export function headings(h: Hadith) {
  const label = h.section.trim().replace(/:$/, "");
  const ordinal = label.startsWith("الحديث ");
  const same = (title: string) => normalize(title) === normalize(h.matn);
  return {
    number: ordinal ? label : `الحديث ${digits(h.number)}`,
    chapter: ordinal || same(h.section) ? null : h.section,
    title: h.title && h.title !== h.section && !same(h.title) ? h.title : null,
  };
}
