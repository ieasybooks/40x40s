import type { ActionPanel } from "./Actions";
import { fonts } from "../../lib/display";
import { digits, headings, toggleBookmark, type Hadith } from "@forties/library";
import { Bookmark, ChevronDown, ChevronUp, Ellipsis, Share2 } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";
import { usePalette, useSession } from "../../lib/session";
import { buttonInset, icon, IconButton, inlineButton, readingSize, row, spread, T, Tap } from "../../ui/common";

type ArticleProps = { open: (action: ActionPanel) => void; hadith: Hadith; focus?: () => void; showChapter?: boolean };
export function Article({ open, hadith: h, focus, showChapter = true }: ArticleProps) {
  const c = usePalette(),
    { reader, setReader } = useSession();
  const [expanded, expand] = useState(false);
  const { number, chapter, title } = headings(h);
  const saved = reader.bookmarks.includes(h.id);
  const suffix = focus ? " " + digits(h.number) : "";
  const saveLabel = saved ? (focus ? "إزالة الحديث" + suffix + " من المحفوظات" : "إزالة من المحفوظات") : "حفظ الحديث" + suffix;
  const text = (base?: number) => {
    const fontSize = readingSize(reader.size, base);
    return { fontSize, lineHeight: Math.ceil(fontSize * 1.8) };
  };
  const collapsible = reader.collapseChains && h.sanad && h.sanad.length > 100;
  const Chevron = expanded ? ChevronUp : ChevronDown;
  const ornament = (
    <View style={{ width: 40, height: 1, backgroundColor: c.rule, justifyContent: "center" }}>
      <View style={{ alignSelf: "flex-end", backgroundColor: c.rule, width: 4, height: 4, transform: [{ rotate: "45deg" }] }} />
    </View>
  );
  const heading = (
    <View style={{ ...row, justifyContent: "center", gap: 12 }}>
      {ornament}
      <T kind="title" accessibilityRole="header" tone="ink" style={{ textAlign: "center", flexShrink: 1 }}>
        {number}
      </T>
      <View style={{ transform: [{ rotate: "180deg" }] }}>{ornament}</View>
    </View>
  );
  return (
    <View style={{ gap: 12, paddingTop: 16, paddingBottom: 16 }}>
      {focus ? (
        <Tap
          label={"عرض الحديث " + digits(h.number)}
          onPress={focus}
          style={{ ...buttonInset, marginHorizontal: -buttonInset.paddingHorizontal, minHeight: 44, justifyContent: "center" }}
        >
          {heading}
        </Tap>
      ) : (
        <View style={{ minHeight: 44, justifyContent: "center" }}>{heading}</View>
      )}
      {showChapter && chapter && (
        <T kind="book" tone="ink" style={text(19)}>
          {chapter}
        </T>
      )}
      {title && (
        <T kind="book" style={text(19)}>
          {title}
        </T>
      )}
      {collapsible && (
        <Tap
          label={(expanded ? "طيّ السند" : "عرض السند") + (focus ? " للحديث" + suffix : "")}
          expanded={expanded}
          onPress={() => expand(!expanded)}
          style={{ ...inlineButton, marginStart: -inlineButton.paddingHorizontal, alignSelf: "flex-start" }}
        >
          <T kind="action" tone="ink">
            {expanded ? "طيّ السند" : "عرض السند"}
          </T>
          <Chevron {...icon} color={c.ink} />
        </Tap>
      )}
      {h.sanad && (!collapsible || expanded) && (
        <T selectable kind="quote" tone="secondary" style={text(20)}>
          {h.sanad}
        </T>
      )}
      <T selectable testID={"matn-" + h.id} kind="quote" style={text()}>
        {h.matn}
      </T>
      {h.takhreej && (
        <T selectable tone="ink" style={{ fontFamily: fonts.title, ...text(17) }}>
          {h.takhreej}
        </T>
      )}
      <View style={spread}>
        <T kind="small" tone="muted">
          ص {digits(h.page)}
        </T>
        <View style={{ ...row, marginEnd: -12 }}>
          <IconButton
            icon={Bookmark}
            part="bookmark"
            active={saved}
            label={saveLabel}
            onPress={() => setReader((r) => toggleBookmark(r, h.id))}
          />
          <IconButton icon={Share2} label={"مشاركة الحديث" + suffix} onPress={() => open({ initial: "share", hadith: h })} />
          <IconButton
            icon={Ellipsis}
            label={suffix ? "المزيد للحديث" + suffix : "المزيد"}
            onPress={() => open({ initial: "more", hadith: h })}
          />
        </View>
      </View>
    </View>
  );
}
