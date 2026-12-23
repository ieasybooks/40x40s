import { fonts } from "@forties/design";
import { bookPath, digits, findPassage, hadithPath, highlighted, searchIndex, type Result } from "@forties/library";
import { router } from "expo-router";
import { ChevronDown, Search, X } from "lucide-react-native";
import { useDeferredValue, useMemo, useState } from "react";
import { FlatList, Text, TextInput, View } from "react-native";
import { usePalette, useSession } from "../../lib/session";
import { IconButton, Option, row, Sheet, spread, T, Tap } from "../../ui/common";

function Highlight({ text, query }: { text: string; query: string }) {
  const c = usePalette();
  if (!query) return text;
  const tokens = highlighted(text, query);
  const start = Math.max(0, tokens.findIndex((t) => t.match) - 8);
  return (
    <>
      {start > 0 ? "… " : ""}
      {tokens.slice(start, start + 72).map((token, i) =>
        token.match ? (
          <Text key={i} style={{ backgroundColor: c.match }}>
            {token.text}
          </Text>
        ) : (
          token.text
        ),
      )}
    </>
  );
}

function Hit({ result, query }: { result: Result; query: string }) {
  const { book, passage, excerpt } = result,
    c = usePalette();
  const label = passage ? `${book.title} · الحديث ${digits(passage.hadith.number)}` : book.title;
  return (
    <Tap
      label={label}
      hint={excerpt.split(/\s+/).slice(0, 14).join(" ")}
      onPress={() => router.push(passage ? hadithPath(passage.hadith.id) : bookPath(book.id))}
      style={{ gap: 4, paddingVertical: 16, borderBottomColor: c.line, borderBottomWidth: 1 }}
    >
      <T kind="small" tone="ink">
        <Highlight text={label} query={query} />
      </T>
      <T kind="quote" numberOfLines={3}>
        <Highlight text={excerpt} query={query} />
      </T>
    </Tap>
  );
}
export function Find({ saved = false }: { saved?: boolean }) {
  const c = usePalette();
  const { library, reader } = useSession();
  const [input, setInput] = useState(""),
    [scope, setScope] = useState<number>(),
    [show, setShow] = useState(false);
  const query = useDeferredValue(input.trim());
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
  const empty = saved
    ? scope
      ? "لا توجد محفوظات في هذا الكتاب"
      : "اضغط على علامة الحفظ أسفل الحديث ليظهر هنا"
    : "لم نجد نتائج لهذا البحث";
  return (
    <View style={{ flex: 1, paddingHorizontal: 20 }}>
      {!saved && (
        <View style={{ ...row, backgroundColor: c.wash, borderRadius: 8, paddingStart: 12, gap: 8, minHeight: 48 }}>
          <Search size={18} color={c.muted} strokeWidth={1.6} />
          <TextInput
            value={input}
            onChangeText={setInput}
            accessibilityLabel="البحث في الكتب والأحاديث"
            placeholder="البحث في الكتب والأحاديث"
            placeholderTextColor={c.muted}
            returnKeyType="search"
            autoCorrect={false}
            style={{
              textAlign: "right",
              writingDirection: "rtl",
              fontFamily: fonts.ui,
              color: c.primary,
              fontSize: 16,
              flex: 1,
              paddingVertical: 8,
            }}
          />
          {!!input && <IconButton icon={X} label="مسح البحث" onPress={() => setInput("")} />}
        </View>
      )}
      <View style={{ ...spread, minHeight: 48 }}>
        <Tap label="تحديد الكتاب" onPress={() => setShow(true)} style={{ ...row, flexShrink: 1, gap: 4, minHeight: 44 }}>
          <T kind="small" tone="ink" style={{ flexShrink: 1 }}>
            {library.books.find((b) => b.id === scope)?.title ?? "كل الكتب"}
          </T>
          <ChevronDown size={18} color={c.ink} strokeWidth={1.6} />
        </Tap>
        {(!!query || saved) && (
          <T kind="small" tone="muted" accessibilityLiveRegion="polite">
            {saved ? "المحفوظات" : "النتائج"} · {digits(hits.length)}
          </T>
        )}
      </View>
      {!saved && !query ? (
        <View style={{ marginTop: 12 }}>
          <T kind="small" tone="muted">
            اقتراحات البحث
          </T>
          {["طلب العلم", "حسن الخلق", "الصدقة", "النية"].map((term) => (
            <Option label={term} key={term} onPress={() => setInput(term)} icon={Search} />
          ))}
        </View>
      ) : (
        <FlatList
          key={(scope ?? "all") + ":" + query}
          data={hits}
          keyboardShouldPersistTaps="handled"
          testID="results"
          keyExtractor={(r) => (r.passage ? "h" + r.passage.hadith.id : "b" + r.book.id)}
          renderItem={({ item }) => <Hit result={item} query={query} />}
          ListEmptyComponent={
            <T style={{ marginTop: 20 }} tone="secondary">
              {empty}
            </T>
          }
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
                onPress={() => {
                  setScope(b?.id);
                  dismiss();
                }}
              />
            ))
          }
        </Sheet>
      )}
    </View>
  );
}
