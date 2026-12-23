import { brand } from "@forties/design";
import { email, SITE } from "@forties/library";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { usePalette } from "../lib/session";
import { External } from "../ui/External";
import { Back, Option, row, T } from "../ui/common";

const pages = {
  about: {
    title: "عن الموسوعة",
    body: [
      "موسوعة الأربعين مكتبة عربية لكتب الأربعين حديثًا، من منتجات مشروع الكتب الميسرة. يمكنك القراءة بالترتيب، والبحث في المتون والأسانيد والتخريج، وحفظ الأحاديث للرجوع إليها.",
      "يتبع الترقيم ما ورد في كل كتاب، لذلك يختلف عدد الأحاديث بين الكتب. افتح فهرس الكتاب للاطلاع على المؤلف والتصنيفات ورابط المصدر.",
      "يحفظ التطبيق موضعك في كل كتاب. إذا فتحت حديثًا من البحث أو المحفوظات فلن يتغيّر موضعك حتى تختار «القراءة من هنا».",
    ],
  },
  support: {
    title: "الدعم والتواصل",
    body: [
      "للإبلاغ عن خطأ في النص، افتح قائمة «المزيد» أسفل الحديث واختر «الإبلاغ عن خطأ». حدّد نوع الخطأ وأضف ملاحظتك، ثم راجع الرسالة في تطبيق البريد قبل إرسالها.",
      "للمشكلات التقنية، راسلنا مع وصف المشكلة ونوع جهازك. يمكنك أيضًا نشر بلاغ في صفحة المشروع العامة. لا تنشر بيانات شخصية أو صورًا تتضمّن معلومات خاصة.",
    ],
  },
  privacy: {
    title: "سياسة الخصوصية",
    body: [
      "لا تحتاج إلى حساب. يحتفظ التطبيق بالمحفوظات ومواضع القراءة وتفضيلات العرض على جهازك أو في متصفحك. يجري البحث محليًا ولا نرسل كلمات البحث إلى خادم.",
      "يتحقق التطبيق من تحديثات المكتبة عند بدء الجلسة عبر موقع الموسوعة، ويحتفظ بنسخة محلية. تستقبل خدمة الاستضافة بيانات الاتصال المعتادة مثل عنوان الشبكة ومسار الصفحة المطلوبة. لا نستخدم أدوات تحليل أو إعلانات داخل التطبيق.",
      "عند النسخ ينتقل النص إلى حافظة الجهاز. يفتح الإبلاغ مسوّدة في تطبيق البريد تتضمن المرجع والرابط ونوع الخطأ وملاحظتك. لا تصلنا الرسالة إلا إذا أرسلتها، ونستخدمها لمراجعة البلاغ والرد عليك.",
      "تخضع المواقع الخارجية وتطبيقات المشاركة لسياسات الخصوصية الخاصة بها. يمكنك حذف البيانات المحلية بمسح بيانات الموقع أو حذف التطبيق وبياناته.",
    ],
  },
  terms: {
    title: "شروط الاستخدام",
    body: [
      "تُعرض النصوص للقراءة والرجوع إلى مصادرها. تبقى حقوق الكتب لأصحابها. عند النقل، تحقّق من الطبعة الأصلية وحافظ على نسبة النص إلى مصدره وراعِ حقوق النشر.",
      "التخريج منقول كما ورد في المصدر المتاح. لا يُعدّ عرض الحديث حكمًا على صحته أو فتوى. قد تختلف أرقام الصفحات بين الطبعات.",
      "قد نصحّح النصوص أو نضيف كتبًا مع تحديثات المكتبة. نرحّب بالتنبيه إلى أي خطأ من قائمة الحديث.",
    ],
  },
};
type Page = keyof typeof pages;
export function InfoLinks({ except, close }: { except?: Page; close?: () => void }) {
  return (
    <>
      {(Object.keys(pages) as Page[])
        .filter((p) => p !== except)
        .map((p) => (
          <Option
            key={p}
            label={pages[p].title}
            onPress={() => {
              close?.();
              router.push("/" + p);
            }}
          />
        ))}
    </>
  );
}
export function Info({ page }: { page: Page }) {
  const c = usePalette(),
    { title, body } = pages[page];
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ ...row, paddingHorizontal: 8, gap: 4, minHeight: 64, borderBottomWidth: 1, borderColor: c.line }}>
        <Back />
        <T accessibilityRole="header" kind="title">
          {title}
        </T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {body.map((t) => (
          <T selectable key={t} style={{ marginBottom: 16 }}>
            {t}
          </T>
        ))}
        {page === "about" && <External label={brand + " على الويب"} url={SITE} />}
        {page === "support" && <External label="بلاغات المشروع العامة على GitHub" url="https://github.com/ieasybooks/40x40s/issues" />}
        {page !== "about" && <External label={email} url={"mailto:" + email} />}
        <View style={{ marginTop: 24 }}>
          <InfoLinks except={page} />
        </View>
      </ScrollView>
    </View>
  );
}
