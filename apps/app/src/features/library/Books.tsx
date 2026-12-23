import { bookPath, digits, type Book, readingIndex } from "@forties/library";
import { router } from "expo-router";
import { ArrowLeft, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, View, useWindowDimensions } from "react-native";
import { usePalette, useSession } from "../../lib/session";
import { Cover, Rosette } from "../../ui/Binding";
import { Option, row, Sheet, spread, T, Tap } from "../../ui/common";

function Resume({ book, started }: { book: Book; started: boolean }) {
  const { reader } = useSession(),
    c = usePalette();
  const i = readingIndex(reader, book),
    h = book.hadiths[i]!;
  const compact = useWindowDimensions().width < 370;
  const label = started ? "متابعة القراءة" : "بدء القراءة";
  return (
    <Tap
      label={label + " في " + book.title}
      onPress={() => router.push(bookPath(book.id))}
      style={{ backgroundColor: c.green, overflow: "hidden", minHeight: 136, borderRadius: 16, justifyContent: "center" }}
    >
      <View
        pointerEvents="none"
        style={{ position: "absolute", end: compact ? -88 : -100, opacity: 0.58, transform: [{ rotate: "-8deg" }] }}
      >
        <Rosette size={compact ? 168 : 208} />
      </View>
      <View style={{ width: "68%", gap: 4, paddingStart: 20, paddingVertical: 16 }}>
        <View style={{ ...row, gap: 8 }}>
          <T kind="small" tone="foil">
            {label}
          </T>
          <ArrowLeft size={18} color={c.foil} strokeWidth={1.6} />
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
  const { library, reader } = useSession();
  const c = usePalette();
  const compact = useWindowDimensions().width < 370;
  const [topic, setTopic] = useState<string>(),
    [show, setShow] = useState(false);
  const topics = [...new Set(library.books.flatMap((b) => b.topics))];
  const books = library.books.filter((b) => !topic || b.topics.includes(topic));
  const last = library.books.find((b) => b.id === reader.lastBook);
  return (
    <ScrollView testID="books" contentContainerStyle={{ paddingHorizontal: compact ? 16 : 20, paddingBottom: 16 }}>
      {!topic && <Resume book={last ?? books[0]!} started={!!last} />}
      <View style={{ ...spread, minHeight: 56, paddingTop: 12 }}>
        <View style={{ ...row, gap: 8 }}>
          <T kind="title" accessibilityRole="header">
            الكتب
          </T>
          <T kind="small" tone="muted">
            {digits(books.length)}
          </T>
        </View>
        <Tap label="تصفية الكتب" onPress={() => setShow(true)} style={{ ...row, gap: 4, minHeight: 44 }}>
          <T kind="small" tone={topic ? "ink" : "secondary"}>
            {topic ?? "كل التصنيفات"}
          </T>
          <ChevronDown color={c.secondary} size={18} strokeWidth={1.6} />
        </Tap>
      </View>
      {books.map((b, i) => (
        <Tap key={b.id} label={b.title} onPress={() => router.push(bookPath(b.id))} style={{ ...row, gap: 12, minHeight: 84 }}>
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
            <T kind="book" style={compact ? { fontSize: 17 } : undefined}>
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
        </Tap>
      ))}
      {show && (
        <Sheet title="التصنيفات" close={() => setShow(false)}>
          {[undefined, ...topics].map((t) => (
            <Option
              key={t ?? "all"}
              label={t ?? "كل التصنيفات"}
              selected={t === topic}
              onPress={() => {
                setTopic(t);
                setShow(false);
              }}
            />
          ))}
        </Sheet>
      )}
    </ScrollView>
  );
}
