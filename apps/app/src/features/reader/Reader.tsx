import { bookPath, digits, findPassage, hadithPath, readingIndex, remember, type Book, type Edition } from "@forties/library";
import { router, useIsFocused } from "expo-router";
import { ArrowLeft, BookOpen, ChevronDown, ChevronLeft, ChevronRight, List } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { usePalette, useSession } from "../../lib/session";
import { Back, icon, IconButton, row, spread, T, Tap } from "../../ui/common";
import { Settings } from "../Settings";
import { Library } from "../library/Library";
import { Actions, type ActionPanel } from "./Actions";
import { Article } from "./Article";
import { Contents } from "./Contents";
import { Flow, type Jump } from "./Flow";

export function ReadPage({ id, single = false }: { id?: number; single?: boolean }) {
  const { library, ready, checking, reader, wide } = useSession();
  const focused = useIsFocused();
  const home = id === undefined;
  // A report can outlive the two-column home reader when the device rotates.
  const [actions, openActions] = useState<Edition & ActionPanel>();
  if (!focused && home && wide) return null;
  const book = home
    ? (library.books.find((b) => b.id === reader.lastBook) ?? library.books[0])
    : single
      ? findPassage(library, id)?.book
      : library.books.find((b) => b.id === id);
  if (!book)
    return (
      <View style={{ padding: 24 }}>
        <Back />
        <T>{checking ? "جارٍ تحديث المكتبة" : "هذا النص غير متاح في المكتبة"}</T>
      </View>
    );
  return (
    <>
      {home && !wide ? (
        <Library />
      ) : (
        <Reader
          key={String(ready) + "-" + id + "-" + book.id}
          focused={focused}
          initialBook={book}
          start={single ? book.hadiths.findIndex((h) => h.id === id) : readingIndex(reader, book)}
          single={single}
          home={home}
          openActions={openActions}
        />
      )}
      {actions && <Actions {...actions} close={() => openActions(undefined)} />}
    </>
  );
}

function Reader({
  focused,
  initialBook,
  start,
  single,
  home,
  openActions,
}: {
  focused: boolean;
  initialBook: Book;
  start: number;
  single: boolean;
  home: boolean;
  openActions: (actions: Edition & ActionPanel) => void;
}) {
  const c = usePalette(),
    { reader, setReader, ready, library, gutter } = useSession();
  // The visible text and any correction drafts must refer to the same revision.
  const [edition] = useState({ book: initialBook, revision: library.revision });
  const { book } = edition;
  const [index, setIndex] = useState(start);
  const entered = useRef(false);
  const [panel, setPanel] = useState<"index" | "font">();
  const open = (action: ActionPanel) => openActions({ ...edition, ...action });

  const { width } = useWindowDimensions();
  const scroll = useRef<Jump>(() => {});
  const register = useCallback((jump: Jump) => {
    scroll.current = jump;
  }, []);
  const current = book.hadiths[index]!;
  const last = book.hadiths.length - 1;
  const counter =
    book.hadiths[last]!.number === last + 1 ? `${digits(current.number)} من ${digits(last + 1)}` : "الحديث " + digits(current.number);
  const select = (i: number) => {
    if (!focused || !ready) return;
    setIndex(i);
    setReader((r) => remember(r, { book, hadith: book.hadiths[i]! }));
  };
  const jump = (i: number, smooth = false) => {
    if (single) router.replace(hadithPath(book.hadiths[i]!.id));
    else {
      select(i);
      scroll.current(i, smooth);
    }
  };
  const keep = () => setReader((r) => remember(r, { book, hadith: current }));
  useEffect(() => {
    if (!focused) {
      entered.current = false;
      return;
    }
    if (!ready || single || home || entered.current) return;
    entered.current = true;
    const target = readingIndex(reader, book);
    if (target !== index) {
      setIndex(target);
      scroll.current(target);
    }
    setReader((r) => remember(r, { book, hadith: book.hadiths[target]! }));
  }, [book, index, reader, ready, focused, setReader, single, home]);
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ ...row, minHeight: 64, gap: 4, paddingHorizontal: 8, paddingVertical: 8 }}>
        {!home && <Back />}
        <Tap
          label={"فهرس " + book.title}
          onPress={() => setPanel("index")}
          style={{ flex: 1, minHeight: 44, justifyContent: "center", paddingStart: home ? 16 : 0 }}
        >
          <T kind="title" style={book.title.length > 30 ? { fontSize: 17, lineHeight: 26 } : undefined}>
            {book.title}
          </T>
        </Tap>
        <Tap
          label="إعدادات القراءة"
          onPress={() => setPanel("font")}
          style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}
        >
          <T kind="heading" tone="secondary">
            ع
          </T>
        </Tap>
        <IconButton icon={List} label="فهرس الكتاب" onPress={() => setPanel("index")} style={{ transform: [{ scaleX: -1 }] }} />
      </View>
      <View style={{ height: 2, backgroundColor: c.line }}>
        <View style={{ height: 2, width: `${(100 * (index + 1)) / (last + 1)}%`, backgroundColor: c.ink }} />
      </View>
      {single ? (
        <ScrollView contentContainerStyle={{ paddingHorizontal: gutter + 4 }}>
          <Article open={open} hadith={current} />
          <Tap
            label="القراءة من هنا"
            style={{ ...row, gap: 8, minHeight: 56, borderTopColor: c.line, borderTopWidth: 1 }}
            onPress={() => {
              keep();
              router.dismissTo(bookPath(book.id));
            }}
          >
            <BookOpen {...icon} color={c.ink} />
            <T kind="action" tone="ink" style={{ flex: 1 }}>
              القراءة من هنا
            </T>
            <ArrowLeft {...icon} color={c.ink} />
          </Tap>
        </ScrollView>
      ) : (
        <Flow
          key={[width, reader.size, reader.collapseChains].join("-")}
          book={book}
          open={open}
          index={index}
          select={select}
          register={register}
        />
      )}
      <View style={{ ...spread, minHeight: 64, paddingHorizontal: 16, borderTopWidth: 1, borderColor: c.line }}>
        <Tap label="الحديث السابق" onPress={() => jump(index - 1, true)} disabled={!index} style={{ ...row, minHeight: 44, gap: 4 }}>
          <ChevronRight {...icon} color={c.ink} />
          <T kind="action" tone="ink">
            السابق
          </T>
        </Tap>
        <Tap
          label={"الحديث " + digits(current.number) + "، فتح فهرس الكتاب"}
          onPress={() => setPanel("index")}
          style={{ ...row, gap: 4, minHeight: 44, flexShrink: 1 }}
        >
          <T kind="small" tone="muted">
            {counter}
          </T>
          <ChevronDown {...icon} color={c.muted} />
        </Tap>
        <Tap
          label="الحديث التالي"
          disabled={index === last}
          onPress={() => jump(index + 1, true)}
          style={{ ...row, minHeight: 44, gap: 4 }}
        >
          <T kind="action" tone="ink">
            التالي
          </T>
          <ChevronLeft {...icon} color={c.ink} />
        </Tap>
      </View>
      {panel && (
        <Sheet title={panel === "font" ? "إعدادات القراءة" : book.title} tall={panel === "index"} close={() => setPanel(undefined)}>
          {(dismiss) => (panel === "font" ? <Settings /> : <Contents book={book} index={index} jump={(i) => dismiss(() => jump(i))} />)}
        </Sheet>
      )}
    </View>
  );
}
