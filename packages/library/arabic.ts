const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
const marks = /[\u064B-\u065F\u0670\u06d6-\u06edـ]/g;
export function normalize(text: string) {
  return text
    .normalize("NFKD")
    .replace(marks, "")
    .replace(/ٱ/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x6f0))
    .replace(/[٠-٩]/g, (d) => String(arabicDigits.indexOf(d)))
    .replace(/[^\p{L}\d]+/gu, " ")
    .trim()
    .toLowerCase();
}

export const digits = (n: number) => String(n).replace(/\d/g, (d) => arabicDigits[+d]!);
