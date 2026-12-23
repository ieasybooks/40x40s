import { digits } from "./arabic";
import { hadithPath, SITE, type Passage } from "./catalog";

export const email = "easybooksdev@gmail.com";
export const reasons = ["خطأ في المتن", "خطأ في السند", "خطأ في التخريج", "خطأ في التشكيل", "أخرى"] as const;
export type Reason = (typeof reasons)[number];
export function reference({ book, hadith: h }: Passage) {
  const location = `الحديث ${digits(h.number)} · ص ${digits(h.page)}`;
  const link = SITE + hadithPath(h.id);
  const source = [book.title, book.author, location].join("\n");
  const text = [h.sanad, h.matn, h.takhreej, "", source, link].filter((s) => s !== null).join("\n");
  return { location, link, source, text };
}
export function correction(passage: Passage & { revision: number }, reason: Reason, note: string) {
  const { source, link } = reference(passage);
  const subject = [reason, passage.book.title, "الحديث " + digits(passage.hadith.number)].join(" · ");
  const body = [reason, source, "إصدار المكتبة " + digits(passage.revision), link, note.trim() ? "\n" + note.trim() : null]
    .filter(Boolean)
    .join("\n");
  return { body, uri: `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` };
}
