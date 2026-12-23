import { fonts } from "../../lib/display";
import { correction, email, reasons, reference, type Edition, type Hadith, type Passage, type Reason } from "@forties/library";
import * as Clipboard from "expo-clipboard";
import { BookOpen, Copy, Flag, Link2, Mail, Share2 } from "lucide-react-native";
import { useState } from "react";
import { Platform, Share, TextInput } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { usePalette } from "../../lib/session";
import { icon, Option, row, T, Tap } from "../../ui/common";
import { openExternal } from "../../ui/External";

const titles = { more: "خيارات الحديث", share: "مشاركة الحديث", source: "مصدر الحديث", report: "الإبلاغ عن خطأ" };
type Panel = keyof typeof titles;

export type ActionPanel = { initial: "share" | "more"; hadith: Hadith };
export function Actions({ initial, close, ...passage }: Edition & ActionPanel & { close: () => void }) {
  const [panel, setPanel] = useState<Panel>(initial);
  return (
    <Sheet title={titles[panel]} close={close}>
      {panel === "more" ? (
        <>
          <Option label="نسخ ومشاركة" icon={Share2} onPress={() => setPanel("share")} />
          <Option label={titles.source} icon={BookOpen} onPress={() => setPanel("source")} />
          <Option label={titles.report} icon={Flag} onPress={() => setPanel("report")} />
        </>
      ) : panel === "report" ? (
        <Report {...passage} />
      ) : panel === "share" ? (
        <ShareText {...passage} />
      ) : (
        <Source {...passage} />
      )}
    </Sheet>
  );
}

function Source(passage: Passage) {
  const { source } = reference(passage);
  return (
    <>
      <T selectable kind="book" tone="ink" style={{ paddingVertical: 12 }}>
        {source}
      </T>
      {passage.hadith.takhreej && (
        <T selectable kind="quote" style={{ paddingBottom: 12 }}>
          {passage.hadith.takhreej}
        </T>
      )}
    </>
  );
}
async function writeClipboard(value: string) {
  if (Platform.OS !== "web") return Clipboard.setStringAsync(value);
  // Expo's web fallback reports success even when the browser refuses the copy.
  await navigator.clipboard.writeText(value);
  return true;
}

function useCopy() {
  const [notice, setNotice] = useState("");
  async function copy(value: string, success: string) {
    const ok = await writeClipboard(value).catch(() => false);
    setNotice(ok ? success : "تعذّر النسخ التلقائي. حدّد النص وانسخه يدويًا.");
  }
  return {
    copy,
    reset: () => setNotice(""),
    notice: notice ? (
      <T kind="action" tone="ink" accessibilityLiveRegion="polite" style={{ paddingVertical: 8 }}>
        {notice}
      </T>
    ) : null,
  };
}
function ShareText(passage: Passage) {
  const { link, text } = reference(passage);
  const { copy, notice } = useCopy();
  const canShare = Platform.OS !== "web" || typeof navigator.share === "function";
  async function share(linkOnly: boolean) {
    try {
      if (Platform.OS === "web") await navigator.share(linkOnly ? { url: link } : { text });
      else if (Platform.OS === "ios" && linkOnly) await Share.share({ url: link });
      else await Share.share({ message: linkOnly ? link : text });
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      await copy(linkOnly ? link : text, linkOnly ? "نُسخ الرابط" : "نُسخ الحديث مع المصدر");
    }
  }
  return (
    <>
      {canShare && <Option label="مشاركة النص" icon={Share2} onPress={() => void share(false)} />}
      <Option label="نسخ الحديث مع المصدر" icon={Copy} onPress={() => void copy(text, "نُسخ الحديث مع المصدر")} />
      {canShare && <Option label="مشاركة الرابط فقط" icon={Share2} onPress={() => void share(true)} />}
      <Option label="نسخ الرابط" icon={Link2} onPress={() => void copy(link, "نُسخ الرابط")} />
      {notice ?? (
        <T kind="action" tone="muted" style={{ paddingVertical: 8 }}>
          معاينة النص
        </T>
      )}
      <T selectable kind="quote">
        {text}
      </T>
    </>
  );
}
function Report(passage: Passage & { revision: number }) {
  const c = usePalette();
  const { copy, notice, reset } = useCopy();
  const [reason, choose] = useState<Reason>(),
    [note, edit] = useState(""),
    [failed, setFailed] = useState(false);
  const draft = reason ? correction(passage, reason, note) : null;
  return (
    <>
      <T tone="ink" kind="action" style={{ paddingVertical: 12 }}>
        {passage.book.title} · {reference(passage).location}
      </T>
      {reasons.map((r) => (
        <Option
          key={r}
          label={r}
          selected={reason === r}
          onPress={() => {
            reset();
            choose(r);
          }}
        />
      ))}
      {draft && (
        <>
          <TextInput
            accessibilityLabel="ملاحظاتك"
            placeholder="ملاحظاتك (اختياري)"
            placeholderTextColor={c.muted}
            value={note}
            onChangeText={(value) => {
              reset();
              edit(value);
            }}
            multiline
            textAlignVertical="top"
            style={{
              backgroundColor: c.wash,
              borderRadius: 8,
              minHeight: 96,
              padding: 12,
              marginTop: 12,
              fontSize: 16,
              fontFamily: fonts.ui,
              lineHeight: 28,
              color: c.primary,
              textAlign: "right",
              writingDirection: "rtl",
            }}
          />
          <T kind="small" tone="secondary" style={{ marginTop: 12 }}>
            راجع المسوّدة في تطبيق البريد قبل إرسالها. ستجد فيها مرجع الحديث ورابطه وملاحظتك.
          </T>
          <Tap
            part="send"
            label="إرسال بالبريد الإلكتروني"
            onPress={() => void openExternal(draft.uri).catch(() => setFailed(true))}
            style={{
              ...row,
              justifyContent: "center",
              borderRadius: 8,
              gap: 8,
              padding: 12,
              minHeight: 48,
              marginVertical: 12,
              backgroundColor: c.ink,
            }}
          >
            <Mail {...icon} color={c.paper} />
            <T kind="action" style={{ color: c.paper, flexShrink: 1 }}>
              إرسال بالبريد الإلكتروني
            </T>
          </Tap>
          {failed && (
            <T accessibilityRole="alert" kind="small">
              تعذّر فتح تطبيق البريد. انسخ العنوان والبلاغ لإرسالهما بنفسك.
            </T>
          )}
          <T selectable kind="action" tone="secondary" style={{ writingDirection: "ltr", marginTop: 12 }}>
            {email}
          </T>
          <Option icon={Copy} label="نسخ عنوان البريد" onPress={() => void copy(email, "نُسخ عنوان البريد")} />
          <Option icon={Copy} label="نسخ البلاغ" onPress={() => void copy(draft.body, "نُسخ البلاغ")} />
          {notice}
          <T selectable kind="action" tone="secondary" style={{ marginTop: 12 }}>
            {draft.body}
          </T>
        </>
      )}
    </>
  );
}
