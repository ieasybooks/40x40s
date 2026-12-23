import { brand } from "@forties/design";
import { fonts } from "../lib/display";
import { digits, SITE } from "@forties/library";
import Constants from "expo-constants";
import { Link, router } from "expo-router";
import { ChevronLeft, ChevronRight, Info as InfoIcon, LifeBuoy, ScrollText, ShieldCheck } from "lucide-react-native";
import { Platform, Pressable, ScrollView, View, type TextStyle } from "react-native";
import { usePalette, useSession } from "../lib/session";
import { External } from "../ui/External";
import type { Dismiss } from "../ui/Sheet";
import { icon, Option, row, T } from "../ui/common";
import { pageNames, pagePath, pages, runs, type Language, type PageName } from "./infoContent";
import { appPath } from "./stores/links";

const pageIcons = { about: InfoIcon, support: LifeBuoy, privacy: ShieldCheck, terms: ScrollText };
export function InfoLinks({ dismiss }: { dismiss: Dismiss }) {
  return pageNames.map((page) => (
    <Option
      key={page}
      icon={pageIcons[page]}
      label={pages[page].ar.title}
      onPress={() => dismiss(() => router.push(pagePath(page, "ar")))}
    />
  ));
}

const web = Platform.OS === "web";
const english: TextStyle = {
  fontFamily: Platform.select({ web: "system-ui", ios: "System", default: "sans-serif" }),
  textAlign: "left",
  writingDirection: "ltr",
};

function Paragraph({ text, lang }: { text: string; lang: Language }) {
  const c = usePalette();
  const parts = runs(text, lang);
  return (
    <T selectable={web || !parts.some((part) => part.href)} style={lang === "en" && english}>
      {parts.map(({ text, href }, i) => {
        if (!href) return text;
        if (!href.startsWith("/")) return <External key={i} label={text} url={href} lang={lang} />;
        return (
          <Link key={i} href={href} replace style={{ color: c.ink, textDecorationLine: "underline" }}>
            {text}
          </Link>
        );
      })}
    </T>
  );
}

function AboutNote({ lang }: { lang: Language }) {
  const { library } = useSession();
  const count = library.books.reduce((total, book) => total + book.hadiths.length, 0);
  const version = !web && Constants.expoConfig?.version;
  const en = lang === "en";
  return (
    <T kind="small" tone="muted" style={en && english}>
      {en ? `${library.books.length} books · ${count} entries` : `الكتب ${digits(library.books.length)} · الأحاديث ${digits(count)}`}
      {version && (en ? " · Version " + version : " · الإصدار " + version.replace(/\d/g, (d) => digits(Number(d))))}
    </T>
  );
}

export function Info({ page, lang = "ar" }: { page: PageName; lang?: Language }) {
  const c = usePalette();
  const { gutter } = useSession();
  const { title, lead, updated, sections } = pages[page][lang];
  const en = lang === "en";
  const dir = en ? "ltr" : "rtl";
  const Arrow = en ? ChevronLeft : ChevronRight;
  const other = en ? "ar" : "en";
  const heading: TextStyle = en ? { ...english, fontWeight: "600", fontSize: 18 } : {};
  const link: TextStyle = {
    ...(en ? english : { fontFamily: fonts.ui }),
    fontSize: 15,
    lineHeight: 24,
    paddingVertical: 10,
    color: c.ink,
    textDecorationLine: "underline",
  };
  return (
    <View
      {...(web ? { lang, dir, pointerEvents: "auto" as const } : { accessibilityLanguage: lang })}
      style={{ flex: 1, direction: dir, backgroundColor: c.paper }}
    >
      <View style={{ ...row, paddingHorizontal: 8, gap: 4, minHeight: 64, borderBottomWidth: 1, borderColor: c.line }}>
        <Link
          href="/"
          asChild
          replace
          onPress={(event) => {
            if (router.canGoBack()) {
              event.preventDefault();
              router.back();
            }
          }}
        >
          <Pressable
            accessibilityLabel={en ? "Back" : "رجوع"}
            style={{ width: 44, height: 44, justifyContent: "center", alignItems: "center" }}
          >
            <Arrow {...icon} color={c.secondary} />
          </Pressable>
        </Link>
        <T accessibilityRole="header" aria-level={1} kind="title" style={[heading, { flex: 1 }]}>
          {title}
        </T>
        <Link
          href={pagePath(page, other)}
          replace
          {...(web ? { lang: other } : { accessibilityLanguage: other })}
          style={[link, { paddingHorizontal: 12, fontFamily: en ? fonts.ui : english.fontFamily }]}
        >
          {en ? "العربية" : "English"}
        </Link>
      </View>
      <ScrollView
        contentContainerStyle={{
          alignSelf: "center",
          width: "100%",
          maxWidth: 680,
          paddingHorizontal: gutter(4),
          paddingVertical: 24,
          gap: 24,
        }}
      >
        <View style={{ gap: 8 }}>
          <Paragraph text={lead} lang={lang} />
          {updated && (
            <T kind="small" tone="muted" style={en && english}>
              {(en ? "Last updated " : "آخر تحديث ") + updated}
            </T>
          )}
          {page === "about" && <AboutNote lang={lang} />}
        </View>
        {sections.map((section) => (
          <View key={section.title} style={{ gap: 8 }}>
            <T accessibilityRole="header" aria-level={2} kind="title" tone="ink" style={heading}>
              {section.title}
            </T>
            {section.body.map((text) => (
              <Paragraph text={text} lang={lang} key={text} />
            ))}
          </View>
        ))}
        {page === "about" && (
          <T style={en && english}>
            {web ? (
              <a href={appPath(lang)} style={{ color: c.ink }}>
                {en ? "Get the mobile app" : "تنزيل تطبيق الموسوعة"}
              </a>
            ) : (
              <External label={en ? "40x40s on the web" : brand + " على الويب"} url={SITE + pagePath("about", lang)} lang={lang} />
            )}
          </T>
        )}
        <View style={{ ...row, flexWrap: "wrap", columnGap: 20, borderTopWidth: 1, borderColor: c.line, paddingTop: 12 }}>
          {pageNames
            .filter((p) => p !== page)
            .map((p) => (
              <Link href={pagePath(p, lang)} replace key={p} style={link}>
                {pages[p][lang].title}
              </Link>
            ))}
        </View>
      </ScrollView>
    </View>
  );
}
