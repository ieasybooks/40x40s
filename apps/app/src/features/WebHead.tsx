import { brand } from "@forties/design";
import { digits, findPassage, SITE, type Library } from "@forties/library";
import { useEffect } from "react";
import { description, languages, pageNames, pagePath, pages, type Language } from "./infoContent";

function metadata(path: string, library: Library, lang: Language) {
  const page = pageNames.find((key) => pagePath(key, lang) === path);
  if (page) {
    const { title, description } = pages[page][lang];
    const name = lang === "en" ? "40x40s" : brand;
    return { title: title.includes(name) ? title : title + " · " + name, description, page };
  }
  const [, route, id] = path.split("/");
  if (route === "book") {
    const book = library.books.find((book) => book.id === Number(id));
    if (book) return { title: book.title + " · " + brand, description: [book.title, book.author, ...book.topics].join(" · ") };
  }
  if (route === "hadith") {
    const passage = findPassage(library, Number(id));
    if (passage)
      return {
        title: passage.book.title + " · الحديث " + digits(passage.hadith.number) + " · " + brand,
        description: passage.hadith.matn,
      };
  }
  if (path === "/") return { title: brand, description };
}

export function WebHead({ path, library }: { path: string; library: Library }) {
  const meta = metadata(path, library, path.startsWith("/en/") ? "en" : "ar");
  const lang = meta?.page && path.startsWith("/en/") ? "en" : "ar";
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
  }, [lang]);
  if (!meta)
    return (
      <>
        <title>{`الصفحة غير موجودة · ${brand}`}</title>
        <meta name="robots" content="noindex" />
      </>
    );
  const { title, description, page } = meta;
  const text = description.trim().replace(/\s+/g, " ");
  const excerpt = text.length > 175 ? text.slice(0, 175).replace(/\s+\S*$/, "") + "…" : text;
  return (
    <>
      <title>{title}</title>
      <link rel="canonical" href={SITE + path} />
      {page && languages.map((lang) => <link key={lang} rel="alternate" hrefLang={lang} href={SITE + pagePath(page, lang)} />)}
      <meta name="description" content={excerpt} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={excerpt} />
      <meta property="og:url" content={SITE + path} />
      <meta property="og:image" content={SITE + "/icon.png"} />
    </>
  );
}
