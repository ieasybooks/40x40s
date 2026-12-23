import { bookPath, digits, findPassage, hadithPath, highlighted, normalize, searchIndex, type Result } from "@forties/library";
import { router } from "expo-router";
import { ArrowUpRight, Bookmark, ChevronDown, Search } from "lucide-react-native";
import { type ComponentRef, useDeferredValue, useMemo, useRef, useState } from "react";
import { FlatList, Platform, type Pressable, ScrollView, Text, type TextInput, View } from "react-native";
import { SearchField } from "../../ui/SearchField";
import { Sheet } from "../../ui/Sheet";
import { usePalette, useSession } from "../../lib/session";
import { buttonInset, icon, inlineButton, ListRow, Option, spread, T, Tap } from "../../ui/common";
import { Cover } from "../../ui/Binding";

function excerptTokens(text: string, query: string) {
  if (!query) return [{ text, match: false }];
  const tokens = highlighted(text, query);
  const start = Math.max(0, tokens.findIndex((t) => t.match) - 8);
  const parts = tokens.slice(start, start + 72);
  if (start) parts.unshift({ text: "… ", match: false });
  if (start + 72 < tokens.length) parts.push({ text: "…", match: false });
  return parts;
}

function Highlight({ parts }: { parts: ReturnType<typeof excerptTokens> }) {
  const c = usePalette();
  return parts.map((token, i) =>
    token.match ? (
      <Text key={i} style={{ backgroundColor: c.match, color: c.primary }}>
        {token.text}
      </Text>
    ) : (
      token.text
    ),
  );
}

function Hit({ result, query }: { result: Result; query: string }) {
  const { book, passage, excerpt } = result;
  const label = passage ? `${book.title} · الحديث ${digits(passage.hadith.number)}` : book.title;
  const parts = excerptTokens(excerpt, query);
  return (
    <ListRow
      label={label}
      hint={parts
        .map((part) => part.text)
        .join("")
        .split(/\s+/)
        .slice(0, 14)
        .join(" ")}
      onPress={() => router.push(passage ? hadithPath(passage.hadith.id) : bookPath(book.id))}
      style={{ paddingVertical: 16 }}
    >
      {!passage && <Cover id={book.id} />}
      <View style={{ flex: 1, gap: 4 }}>
        <T kind={passage ? "small" : "book"} tone={passage ? "ink" : "primary"}>
          <Highlight parts={highlighted(label, query)} />
        </T>
        <T kind={passage ? "quote" : "small"} tone={passage ? "primary" : "secondary"} numberOfLines={3}>
          <Highlight parts={parts} />
        </T>
      </View>
    </ListRow>
  );
}

function EmptyResults({ saved, clearScope }: { saved: boolean; clearScope?: () => void }) {
  const c = usePalette();
  const Icon = saved ? Bookmark : Search;
  const title = saved
    ? clearScope
      ? "لا توجد محفوظات في هذا الكتاب"
      : "لم تحفظ أي حديث بعد"
    : clearScope
      ? "لا توجد نتائج في هذا الكتاب"
      : "لم نجد نتائج لهذا البحث";
  const action = saved ? "إظهار كل المحفوظات" : "البحث في كل الكتب";
  return (
    <View style={{ alignItems: "center", gap: 8, paddingVertical: 48, paddingHorizontal: 16 }}>
      <Icon {...icon} size={24} color={c.ink} />
      <T kind="title" style={{ textAlign: "center" }}>
        {title}
      </T>
      {clearScope ? (
        <Tap label={action} onPress={clearScope} style={{ ...buttonInset, justifyContent: "center", minHeight: 44 }}>
          <T kind="action" tone="ink" style={{ textDecorationLine: "underline" }}>
            {action}
          </T>
        </Tap>
      ) : (
        <T kind="action" tone="secondary" style={{ textAlign: "center", maxWidth: 256 }}>
          {saved ? "اضغط على علامة الحفظ أسفل الحديث لتعود إليه هنا." : "جرّب كلمة من الحديث أو ابحث برقمه."}
        </T>
      )}
    </View>
  );
}

export function Find({ saved = false }: { saved?: boolean }) {
  const c = usePalette();
  const { library, reader, gutter } = useSession();
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const scopeButton = useRef<ComponentRef<typeof Pressable>>(null);
  const [input, setInput] = useState(""),
    [scope, setScope] = useState<number>(),
    [show, setShow] = useState(false);
  function clearScope() {
    setScope(undefined);
    if (Platform.OS === "web") (saved ? scopeButton : field).current?.focus();
  }
  const query = useDeferredValue(normalize(input));
  const search = useMemo(() => (saved ? undefined : searchIndex(library)), [library, saved]);
  const hits = useMemo(
    () =>
      search
        ? search(query, scope)
        : reader.bookmarks.flatMap((id) => {
            const passage = findPassage(library, id);
            return passage && (!scope || scope === passage.book.id) ? [{ book: passage.book, passage, excerpt: passage.hadith.matn }] : [];
          }),
    [query, scope, search, library, reader.bookmarks],
  );
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: gutter() }}>
        {!saved && <SearchField inputRef={field} label="البحث في الكتب والأحاديث" value={input} onChange={setInput} />}
        {(!saved || !!scope || hits.length > 0) && (
          <View style={{ ...spread, minHeight: 48 }}>
            <Tap
              ref={scopeButton}
              label="تحديد الكتاب"
              onPress={() => setShow(true)}
              style={{ ...inlineButton, marginStart: -inlineButton.paddingHorizontal, flexShrink: 1 }}
            >
              <T kind="small" tone="ink" style={{ flexShrink: 1 }}>
                {library.books.find((b) => b.id === scope)?.title ?? "كل الكتب"}
              </T>
              <ChevronDown {...icon} color={c.ink} />
            </Tap>
            <T kind="small" tone="muted" accessibilityLiveRegion="polite">
              {saved || query ? (saved ? "المحفوظات" : "النتائج") + " · " + digits(hits.length) : ""}
            </T>
          </View>
        )}
      </View>
      {!saved && !query ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: 12, paddingHorizontal: gutter() }}>
          <T kind="small" tone="muted" accessibilityRole="header">
            اقتراحات البحث
          </T>
          {["طلب العلم", "حسن الخلق", "الصدقة", "النية"].map((term) => (
            <Option
              label={term}
              key={term}
              onPress={() => {
                setInput(term);
                if (Platform.OS === "web") field.current?.focus();
              }}
              icon={ArrowUpRight}
            />
          ))}
        </ScrollView>
      ) : (
        <FlatList
          key={(scope ?? "all") + ":" + query}
          data={hits}
          contentContainerStyle={{ paddingHorizontal: gutter() }}
          keyboardShouldPersistTaps="handled"
          testID="results"
          keyExtractor={(r) => (r.passage ? "h" + r.passage.hadith.id : "b" + r.book.id)}
          renderItem={({ item }) => <Hit result={item} query={query} />}
          ListEmptyComponent={<EmptyResults saved={saved} clearScope={scope ? clearScope : undefined} />}
        />
      )}
      {show && (
        <Sheet title="تحديد الكتاب" close={() => setShow(false)}>
          {(dismiss) =>
            [undefined, ...library.books].map((b) => (
              <Option
                key={b?.id ?? "all"}
                label={b?.title ?? "كل الكتب"}
                selected={b?.id === scope}
                onPress={() => dismiss(() => setScope(b?.id))}
              />
            ))
          }
        </Sheet>
      )}
    </View>
  );
}
