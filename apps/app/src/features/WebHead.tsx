import { brand, day, night } from "@forties/design";
import { digits, SITE, type Library } from "@forties/library";
import { useEffect, useLayoutEffect } from "react";
import { useUnstableGlobalHref } from "expo-router";
import { description, languages, pageNames, pagePath, pages, type Language } from "./infoContent";
import { useSession } from "../lib/session";
import { readingRoute } from "../lib/readingRoute";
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
  const target = readingRoute(path, library);
  if (target) {
    const { book, hadith } = target;
    if (hadith) return { title: book.title + " · الحديث " + digits(hadith.number) + " · " + brand, description: hadith.matn };
    return { title: book.title + " · " + brand, description: [book.title, book.author, ...book.topics].join(" · ") };
  }
  if (path === "/") return { title: brand, description };
}

export function WebHead({ path, library }: { path: string; library: Library }) {
  const en = path.startsWith("/en/");
  const meta = metadata(path, library, en ? "en" : "ar");
  const lang = meta && en ? "en" : "ar";
  const {
    ready,
    reader: { theme },
  } = useSession();
  const href = useUnstableGlobalHref();
  useLayoutEffect(() => {
    if (!ready) return;
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme === "dark" ? "night" : "day";
    for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      const dark = theme === "dark" || (theme === "system" && meta.media.includes("dark"));
      meta.content = dark ? night.paper : day.paper;
    }
  }, [ready, theme]);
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
