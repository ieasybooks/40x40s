import { fonts } from "@forties/design";
import { correction, email, reasons, reference, type Passage, type Reason } from "@forties/library";
import * as Clipboard from "expo-clipboard";
import { BookOpen, Copy, Ellipsis, Flag, Link2, Mail, Share2 } from "lucide-react-native";
import { useState } from "react";
import { Platform, Share, TextInput } from "react-native";
import { usePalette } from "../../lib/session";
import { IconButton, Option, Sheet, T } from "../../ui/common";
import { External, openExternal } from "../../ui/External";

const titles = { more: "خيارات الحديث", share: "مشاركة الحديث", source: "مصدر الحديث", report: "الإبلاغ عن خطأ" };
type Panel = keyof typeof titles;

export function Actions({ suffix, ...passage }: Passage & { revision: number; suffix: string }) {
  const [panel, setPanel] = useState<Panel>();
  return (
    <>
      <IconButton icon={Share2} label={"مشاركة الحديث" + suffix} onPress={() => setPanel("share")} />
      <IconButton icon={Ellipsis} label={suffix ? "المزيد للحديث" + suffix : "المزيد"} onPress={() => setPanel("more")} />
      {panel && (
        <Sheet title={titles[panel]} close={() => setPanel(undefined)}>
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
      )}
    </>
  );
}

function Source(passage: Passage) {
  const { source } = reference(passage);
  return (
    <>
      <T selectable kind="book" style={{ paddingVertical: 12 }}>
        {source}
      </T>
      {passage.hadith.takhreej && (
        <T selectable tone="secondary" kind="quote" style={{ paddingBottom: 12 }}>
          {passage.hadith.takhreej}
        </T>
      )}
      <External label="مصدر الكتاب" url={passage.book.link} />
    </>
  );
}
function useCopy() {
  const [notice, setNotice] = useState("");
  async function copy(value: string, success: string) {
    const ok = await Clipboard.setStringAsync(value).catch(() => false);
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
      {canShare && <Option label="مشاركة الرابط فقط" icon={Link2} onPress={() => void share(true)} />}
      <Option label="نسخ الرابط" icon={Link2} onPress={() => void copy(link, "نُسخ الرابط")} />
      {notice}
      <T selectable kind="quote" style={{ paddingVertical: 12 }}>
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
      <T tone="secondary" kind="action" style={{ paddingVertical: 12 }}>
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
            }}
          />
          <T kind="small" tone="secondary" style={{ marginTop: 12 }}>
            يفتح بريدك مسوّدة تتضمن مرجع الحديث ورابطه وملاحظتك. يمكنك مراجعتها قبل الإرسال.
          </T>
          <Option icon={Mail} label="إرسال بالبريد الإلكتروني" onPress={() => void openExternal(draft.uri).catch(() => setFailed(true))} />
          {failed && <T kind="small">تعذّر فتح تطبيق البريد. انسخ العنوان والبلاغ لإرسالهما بنفسك.</T>}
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
