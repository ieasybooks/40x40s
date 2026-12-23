import { digits, headings, searchIndex, normalize, type Book } from "@forties/library";
import { BookOpen } from "lucide-react-native";
import { useState, useMemo } from "react";
import { View } from "react-native";
import { usePalette } from "../../lib/session";
import { Option, row, T, Tap } from "../../ui/common";
import { SearchField } from "../../ui/SearchField";

export function Contents({ book, index, jump }: { book: Book; index: number; jump: (index: number) => void }) {
  const c = usePalette();
  const [query, setQuery] = useState("");
  const filter = normalize(query);
  const search = useMemo(() => searchIndex({ books: [book] }), [book]);
  const found = filter ? new Set(search(query, book.id).map((r) => r.passage?.hadith.id)) : null;
  const rows = book.hadiths.map((hadith, i) => ({ hadith, i, ...headings(hadith) })).filter(({ hadith }) => !found || found.has(hadith.id));
  return (
    <>
      <T kind="action" tone="secondary" style={{ marginTop: 8 }}>
        {book.author}
      </T>
      <T kind="small" tone="muted">
        {book.topics.join("، ")} · {digits(book.hadiths.length)} حديثًا
      </T>
      <View style={{ marginVertical: 12 }}>
        <SearchField label="البحث في الكتاب" placeholder="رقم الحديث أو كلمة من الكتاب" value={query} onChange={setQuery} />
      </View>
      {!filter && index > 0 && <Option icon={BookOpen} label="القراءة من البداية" onPress={() => jump(0)} />}
      {!rows.length && (
        <T accessibilityLiveRegion="polite" kind="action" tone="secondary">
          لا توجد نتائج في هذا الكتاب
        </T>
      )}
      {rows.map(({ hadith, i, chapter, title }, j) => (
        <View key={hadith.id}>
          {chapter && chapter !== rows[j - 1]?.chapter && (
            <T kind="book" tone="ink" style={{ marginTop: 16, marginBottom: 4 }}>
              {chapter}
            </T>
          )}
          <Tap
            label={"الحديث " + digits(hadith.number)}
            hint={title ?? hadith.matn.split(/\s+/).slice(0, 12).join(" ")}
            describedBy={"index-" + hadith.id}
            onPress={() => jump(i)}
            current={index === i}
            style={{
              ...row,
              padding: 8,
              gap: 12,
              minHeight: 52,
              borderBottomWidth: 1,
              borderColor: c.line,
              backgroundColor: index === i ? c.wash : undefined,
              borderRadius: index === i ? 8 : 0,
            }}
          >
            <T kind="action" tone="ink" style={{ minWidth: 24, textAlign: "center" }}>
              {digits(hadith.number)}
            </T>
            <T nativeID={"index-" + hadith.id} kind="quote" numberOfLines={2} style={{ flex: 1, fontSize: 18, lineHeight: 32 }}>
              {title ?? hadith.matn}
            </T>
          </Tap>
        </View>
      ))}
    </>
  );
}
