import { z } from "zod";
import type { Book, Passage } from "./catalog";

const key = z.int().positive();
const state = z.object({
  bookmarks: z.array(key),
  places: z.record(z.string(), key),
  lastBook: key.nullable(),
  theme: z.enum(["system", "light", "dark"]),
  size: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  collapseChains: z.boolean(),
});
export type Reader = z.infer<typeof state>;
export const initialReader: Reader = { bookmarks: [], places: {}, lastBook: null, theme: "system", size: 1, collapseChains: false };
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
