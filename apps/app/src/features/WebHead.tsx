import { brand, night } from "@forties/design";
import { digits, findPassage, SITE, type Library } from "@forties/library";
import { useEffect } from "react";
import { useUnstableGlobalHref } from "expo-router";
import { description, languages, pageNames, pagePath, pages, type Language } from "./infoContent";
import { usePalette } from "../lib/session";
import { appPath, isAppPage, routeEvent } from "./stores/links";

function metadata(path: string, library: Library, lang: Language) {
  if (isAppPage(path))
    return {
      title: lang === "en" ? "The 40x40s app" : "تطبيق موسوعة الأربعين",
      description: lang === "en" ? "Read and search Arabic hadith collections on your phone." : description,
    };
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
  const en = path.startsWith("/en/");
  const meta = metadata(path, library, en ? "en" : "ar");
  const lang = meta && en ? "en" : "ar";
  const theme = usePalette() === night ? "night" : "day";
  const href = useUnstableGlobalHref();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    window.dispatchEvent(new CustomEvent(routeEvent, { detail: href.split("#")[0] }));
  }, [lang, href]);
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
      {isAppPage(path) && <meta name="robots" content="noindex" />}
      <link rel="canonical" href={SITE + path} />
      {(page || isAppPage(path)) &&
        languages.map((lang) => (
          <link key={lang} rel="alternate" hrefLang={lang} href={SITE + (page ? pagePath(page, lang) : appPath(lang))} />
        ))}
      <meta name="description" content={excerpt} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={excerpt} />
      <meta property="og:url" content={SITE + path} />
      <meta property="og:image" content={SITE + "/og-card.png"} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={en ? "40x40s Hadith Library" : brand} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}
