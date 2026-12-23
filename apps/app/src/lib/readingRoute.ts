import { findPassage, type Book, type Hadith, type Library } from "@forties/library";

export function readingRoute(path: string, library: Library): { book: Book; hadith?: Hadith } | undefined {
  const match = /^\/(book|hadith)\/(\d+)$/.exec(path);
  if (!match) return;
  const id = Number(match[2]);
  if (match[1] === "hadith") return findPassage(library, id);
  const book = library.books.find((b) => b.id === id);
  if (book) return { book };
}
