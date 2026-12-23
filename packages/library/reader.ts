import { z } from "zod";
import type { Book, Passage } from "./catalog";

const key = z.int().positive();
const state = z.looseObject({
  bookmarks: z
    .array(key.catch(0))
    .catch([])
    .transform((ids) => [...new Set(ids.filter(Boolean))]),
  places: z.record(z.string(), key.catch(0)).catch({}),
  lastBook: key.nullable().catch(null),
  theme: z.enum(["system", "light", "dark"]).catch("system"),
  size: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).catch(1),
  collapseChains: z.boolean().catch(false),
});
export type Reader = z.infer<typeof state>;
export const initialReader: Reader = state.parse({});
export function readState(raw: string | null): Reader {
  if (!raw) return initialReader;
  try {
    return state.parse(JSON.parse(raw));
  } catch {
    return initialReader;
  }
}
export function toggleBookmark(reader: Reader, id: number): Reader {
  const list = reader.bookmarks;
  return { ...reader, bookmarks: list.includes(id) ? list.filter((n) => n !== id) : [id, ...list] };
}
export function remember(reader: Reader, { book, hadith }: Passage): Reader {
  if (reader.places[book.id] === hadith.id && reader.lastBook === book.id) return reader;
  return { ...reader, lastBook: book.id, places: { ...reader.places, [book.id]: hadith.id } };
}
export function readingIndex(reader: Reader, book: Book) {
  return Math.max(
    0,
    book.hadiths.findIndex((h) => h.id === reader.places[book.id]),
  );
}
