import { bookPath, digits, type Book, readingIndex } from "@forties/library";
import { router, usePathname } from "expo-router";
import { ArrowLeft, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Platform, ScrollView, View } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { readingRoute } from "../../lib/readingRoute";
import { usePalette, useSession } from "../../lib/session";
import { Cover, Rosette } from "../../ui/Binding";
import { icon, inlineButton, ListRow, Option, row, spread, T, Tap } from "../../ui/common";
import { webPart } from "../../ui/motion";

function Resume({ book, started }: { book: Book; started: boolean }) {
  const { reader, compact, gutter } = useSession(),
    c = usePalette();
  const i = readingIndex(reader, book),
    h = book.hadiths[i]!;

  const label = started ? "متابعة القراءة" : "بدء القراءة";
  return (
    <Tap
      label={label + " في " + book.title}
      part="resume"
      onPress={() => router.push(bookPath(book.id))}
      style={{ backgroundColor: c.green, overflow: "hidden", minHeight: 136, borderRadius: 16, justifyContent: "center" }}
    >
      <View
        {...webPart("rosette")}
        pointerEvents="none"
        style={{ position: "absolute", end: compact ? -88 : -100, opacity: 0.58, transform: [{ rotate: "-8deg" }] }}
      >
        <Rosette size={compact ? 168 : 208} />
      </View>
      <View style={{ width: "68%", gap: 4, paddingStart: gutter(), paddingVertical: 16 }}>
        <View style={{ ...row, gap: 8 }}>
          <T kind="small" tone="foil">
            {label}
          </T>
          <ArrowLeft {...icon} color={c.foil} />
        </View>
        <T kind="heading" tone="onGreen" style={book.title.length > 20 ? { fontSize: 22, lineHeight: 32 } : undefined}>
          {book.title}
        </T>
        {started ? (
          <>
            <T kind="small" tone="onGreen" numberOfLines={1}>
              {h.matn}
            </T>
            <View style={{ ...row, gap: 8 }}>
              <View style={{ height: 2, flex: 1, maxWidth: 100, backgroundColor: "#ffffff3d" }}>
                <View style={{ height: 2, width: `${(100 * (i + 1)) / book.hadiths.length}%`, backgroundColor: c.foil }} />
              </View>
              <T kind="small" tone="onGreen">
                الحديث {digits(h.number)}
              </T>
            </View>
          </>
        ) : (
          <T kind="small" tone="onGreen">
            {book.shortAuthor ?? book.author}
          </T>
        )}
      </View>
    </Tap>
  );
}

export function Books() {
  const { library, homeBook, reader, compact, gutter, wide, ready } = useSession();
  const c = usePalette();
  const path = usePathname();

  const [topic, setTopic] = useState<string>(),
    [show, setShow] = useState(false);
  const topics = [...new Set(library.books.flatMap((b) => b.topics))];
  const books = library.books.filter((b) => !topic || b.topics.includes(topic));
  const sidebar = Platform.OS === "web" && (wide || (!ready && path !== "/"));
  const current = path === "/" ? homeBook.id : readingRoute(path, library)?.book.id;
  return (
    <ScrollView {...webPart("book-list")} testID="books" contentContainerStyle={{ paddingHorizontal: gutter(), paddingBottom: 16 }}>
      {!topic && !sidebar && <Resume book={homeBook} started={reader.lastBook === homeBook.id} />}
      <View {...webPart("book-filter")} style={{ ...spread, minHeight: 56, paddingTop: 12 }}>
        <View style={{ ...row, gap: 8 }}>
          <T kind="title" accessibilityRole="header">
            الكتب
          </T>
          <T kind="small" tone="muted">
            {digits(books.length)}
          </T>
        </View>
        <Tap label="تصفية الكتب" onPress={() => setShow(true)} style={{ ...inlineButton, marginEnd: -inlineButton.paddingHorizontal }}>
          <T kind="small" tone={topic ? "ink" : "secondary"}>
            {topic ?? "كل التصنيفات"}
          </T>
          <ChevronDown {...icon} color={topic ? c.ink : c.secondary} />
        </Tap>
      </View>
      {books.map((b, i) => (
        <ListRow
          key={b.id}
          label={b.title}
          part={current === b.id ? "open-book" : undefined}
          current={sidebar && current === b.id}
          onPress={() => router.push(bookPath(b.id))}
          divider={false}
          style={{ paddingVertical: 0 }}
        >
          <Cover id={b.id} />
          <View
            style={{
              flex: 1,
              borderTopWidth: i ? 1 : 0,
              borderColor: c.line,
              minHeight: 84,
              justifyContent: "center",
              paddingVertical: 12,
              gap: 4,
            }}
          >
            <T {...webPart("book-title")} kind="book" style={compact ? { fontSize: 17 } : undefined}>
              {b.title}
            </T>
            <View style={spread}>
              <T kind="small" tone="secondary" style={{ flex: 1 }}>
                {b.shortAuthor ?? b.author}
              </T>
              <T tone="muted" kind="small">
                {digits(b.hadiths.length)} حديثًا
              </T>
            </View>
          </View>
        </ListRow>
      ))}
      {show && (
        <Sheet title="التصنيفات" close={() => setShow(false)}>
          {(dismiss) =>
            [undefined, ...topics].map((t) => (
              <Option key={t ?? "all"} label={t ?? "كل التصنيفات"} selected={t === topic} onPress={() => dismiss(() => setTopic(t))} />
            ))
          }
        </Sheet>
      )}
    </ScrollView>
  );
}
