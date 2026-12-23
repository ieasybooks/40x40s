import { email, SITE } from "@forties/library";

export const description = "اقرأ كتب الأربعين وابحث في الأحاديث وأسانيدها وتخريجها واحفظ موضع قراءتك.";
export const pageNames = ["about", "support", "privacy", "terms"] as const;
export type PageName = (typeof pageNames)[number];
export const languages = ["ar", "en"] as const;
export type Language = (typeof languages)[number];
type PageText = {
  title: string;
  description: string;
  lead: string;
  updated?: string;
  sections: { title: string; body: string[] }[];
};

export function pagePath(page: PageName, lang: Language) {
  return lang === "ar" ? `/${page}` : `/en/${page}`;
}

export function runs(paragraph: string, lang: Language) {
  const parts: { text: string; href?: string }[] = [];
  let at = 0;
  for (const match of paragraph.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
    if (match.index > at) parts.push({ text: paragraph.slice(at, match.index) });
    const href = match[2]!;
    const page = pageNames.find((name) => href === "/" + name);
    parts.push({ text: match[1]!, href: page ? pagePath(page, lang) : href });
    at = match.index + match[0].length;
  }
  if (at < paragraph.length) parts.push({ text: paragraph.slice(at) });
  return parts;
}

const contact = `[${email}](mailto:${email})`;
const issues = "https://github.com/ieasybooks/40x40s/issues";
const host = new URL(SITE).host;

export const pages: Record<PageName, Record<Language, PageText>> = {
  about: {
    ar: {
      title: "عن الموسوعة",
      description: "تعرّف إلى كتب الأربعين حديثًا في موسوعة الأربعين، وكيف نعرض نصوصها ومصادرها. من الكتب المُيسّرة.",
      lead: "من سُنن العلماء أن يجمعوا أربعين حديثًا في بابٍ من أبواب العلم. تتيح لك موسوعة الأربعين قراءة هذه الكتب والبحث فيها، من السيرة النبوية إلى أعمال القلوب.",
      sections: [
        {
          title: "القراءة والبحث",
          body: [
            "اقرأ الكتاب بالترتيب، أو اختر حديثًا من فهرسه. يمكنك البحث في المتون والأسانيد والتخريج، بالتشكيل أو من دونه، وحفظ الحديث أو مشاركته مع مصدره.",
            "تحفظ الموسوعة موضعك في كل كتاب. إذا فتحت حديثًا من البحث أو المحفوظات فلن يتغيّر موضعك حتى تختار «القراءة من هنا». وتستطيع القراءة والبحث في تطبيق الهاتف دون اتصال بالإنترنت.",
          ],
        },
        {
          title: "النصوص ومصادرها",
          body: [
            "راجع فريقنا نصوص الكتب، وأبقينا ترقيم الأحاديث كما ورد في كل كتاب، لذلك قد يزيد عددها على الأربعين أو ينقص عنها. لمعرفة اسم المؤلف ورقم الصفحة والاطّلاع على التخريج إن وُجد، اختر «مصدر الحديث» من قائمة «المزيد».",
          ],
        },
        {
          title: "مَن يطوّر الموسوعة",
          body: [
            "موسوعة الأربعين من تطوير الكتب المُيسّرة. وهي مجانية وخالية من الإعلانات، ويمكنك استخدامها دون حساب.",
            "تابع الكتب المُيسّرة على [تيليجرام](https://t.me/ieasybooks) و[يوتيوب](https://youtube.com/@ieasybooks) و[إكس](https://x.com/iieasybooks) و[فيسبوك](https://fb.com/ieasybooks) و[GitHub](https://github.com/ieasybooks).",
          ],
        },
      ],
    },
    en: {
      title: "About 40x40s",
      description: "Explore the Arabic hadith collections in 40x40s, how to read them and where the texts come from. By EasyBooks.",
      lead: "For centuries, scholars have gathered forty hadiths on a single theme. 40x40s brings these Arabic collections together, from the life of the Prophet to matters of the heart.",
      sections: [
        {
          title: "Reading and searching",
          body: [
            "Read a book in order or choose a hadith from its index. Search the text, chains of narration and references with or without Arabic vowel marks. You can bookmark a hadith or share it with its citation.",
            "Each book remembers your place. Opening a search result or bookmark keeps that place until you choose “القراءة من هنا” (Read from here). The reader and books are in Arabic. Reading and search work offline in the mobile app.",
          ],
        },
        {
          title: "Texts and sources",
          body: [
            "Our team reviewed the texts and kept each book’s numbering. Some collections contain more or fewer than forty entries. Open “المزيد” (More) and choose “مصدر الحديث” (Source) for the author, page number and any references.",
          ],
        },
        {
          title: "Who makes 40x40s",
          body: [
            "EasyBooks makes 40x40s. It’s free, has no ads and works without an account.",
            "Follow EasyBooks on [Telegram](https://t.me/ieasybooks), [YouTube](https://youtube.com/@ieasybooks), [X](https://x.com/iieasybooks), [Facebook](https://fb.com/ieasybooks) and [GitHub](https://github.com/ieasybooks).",
          ],
        },
      ],
    },
  },
  support: {
    ar: {
      title: "الدعم والتواصل",
      description: "كيف تتواصل مع فريق موسوعة الأربعين لطرح سؤال أو الإبلاغ عن خطأ في نص أو مشكلة في التطبيق.",
      lead: "يطوّر فريق الكتب المُيسّرة موسوعة الأربعين. نرحّب بأسئلتك واقتراحاتك وتنبيهاتك إلى ما تجده من أخطاء.",
      sections: [
        {
          title: "راسلنا",
          body: [
            `للدعم وطلبات الخصوصية، راسلنا على ${contact}. ويمكنك أيضًا [فتح بلاغ على GitHub](${issues}). البلاغات هناك علنية، فلا تضع فيها معلومات شخصية.`,
          ],
        },
        {
          title: "تصحيح نص",
          body: [
            "افتح قائمة «المزيد» أسفل الحديث واختر «الإبلاغ عن خطأ». حدّد نوع الخطأ وأضف ملاحظتك، ثم راجع المسوّدة في تطبيق البريد قبل إرسالها. تتضمّن المسوّدة مرجع الحديث ورابطه، ويمكنك نسخ البلاغ وإرساله بنفسك.",
          ],
        },
        {
          title: "مشكلة في التطبيق أو الموقع",
          body: [
            "اذكر نوع جهازك وإصدار نظامه وإصدار التطبيق أو اسم المتصفح. صف ما فعلته قبل ظهور المشكلة وما حدث بعدها. لا ترسل كلمات مرور أو معلومات حسّاسة.",
          ],
        },
        {
          title: "المحتوى والحقوق",
          body: ["إذا كنت صاحب حق في مادة تعرضها الموسوعة، فراجع قسم «المحتوى والحقوق» في [شروط الاستخدام](/terms)، أو راسلنا."],
        },
        {
          title: "الخصوصية",
          body: ["لمعرفة ما نحفظه على جهازك وكيف تطلب حذف رسائلك، راجع [سياسة الخصوصية](/privacy)."],
        },
      ],
    },
    en: {
      title: "Contact & support",
      description: "Contact the 40x40s team, suggest a correction to a hadith or report a problem with the app or website.",
      lead: "The EasyBooks team welcomes questions, suggestions and corrections to 40x40s.",
      sections: [
        {
          title: "Email us",
          body: [
            `For support and privacy requests, email ${contact}. You can also [open an issue on GitHub](${issues}). Issues are public, so leave out personal information.`,
          ],
        },
        {
          title: "Suggest a correction",
          body: [
            "Below the hadith, open “المزيد” (More) and choose “الإبلاغ عن خطأ” (Report an error). Choose the type of error and add a note. Review the draft in your email app before sending it. It includes the citation and link to the hadith. You can also copy the report and send it yourself.",
          ],
        },
        {
          title: "Report a technical problem",
          body: [
            "Tell us your device model, operating system version and app version or browser name. Describe what you did and what happened next. Leave out passwords and sensitive information.",
          ],
        },
        {
          title: "Content and rights",
          body: ["If you hold rights to content in 40x40s, see “Content and rights” in the [terms of use](/terms) or email us."],
        },
        {
          title: "Privacy",
          body: ["See the [privacy policy](/privacy) for what stays on your device and how to ask us to delete your messages."],
        },
      ],
    },
  },
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      description: `كيف نتعامل مع المعلومات في تطبيق موسوعة الأربعين وموقع ${host}، وكيف تطلب حذف رسائلك.`,
      lead: `تبيّن هذه السياسة كيف نتعامل مع المعلومات في تطبيق موسوعة الأربعين على iOS وAndroid وموقع ${host}. الموسوعة من تطوير الكتب المُيسّرة، ويمكنك استخدامها دون حساب.`,
      updated: "٢٣ ديسمبر ٢٠٢٦",
      sections: [
        {
          title: "ما يُحفظ على جهازك",
          body: [
            "يحفظ التطبيق أو المتصفح الأحاديث التي اخترت حفظها، وموضع القراءة في كل كتاب، وتفضيلات المظهر وحجم الخط وعرض الأسانيد. يجري البحث على جهازك، ولا تصلنا كلمات البحث أو المحفوظات أو مواضع القراءة أو التفضيلات.",
            "يمكنك حذف هذه البيانات بمسح بيانات التطبيق أو بيانات الموقع في المتصفح.",
          ],
        },
        {
          title: "تصفّح الموقع وتحديث الكتب",
          body: [
            "تأتي الكتب مع تطبيق الهاتف. عند فتح التطبيق أو الموقع، تتحقّق الموسوعة من وجود تحديث للمكتبة وتحفظ النسخة الأحدث على جهازك. عند طلب تحديث أو فتح صفحة، تتلقى خدمة الاستضافة بيانات الاتصال المعتادة، مثل عنوان الإنترنت (IP) ومسار الملف أو الصفحة المطلوبة.",
          ],
        },
        {
          title: "الإعلانات والإحصاءات",
          body: [
            "لا نعرض إعلانات ولا نستخدم أدوات لتحليل زيارات الموقع أو استخدام التطبيق، ولا نتتبّعك عبر التطبيقات والمواقع. لا نبيع بياناتك ولا نستخدمها للإعلان.",
          ],
        },
        {
          title: "الأذونات والمشاركة",
          body: [
            "لا تطلب الموسوعة إذن الوصول إلى موقعك الجغرافي أو الكاميرا أو الميكروفون أو جهات الاتصال.",
            "عند النسخ ينتقل النص أو الرابط إلى حافظة جهازك. وعند المشاركة تختار التطبيق الذي ترسل إليه ما شاركته. تخضع التطبيقات والمواقع الخارجية لسياسات الخصوصية الخاصة بها.",
          ],
        },
        {
          title: "التواصل وطلبات الخصوصية",
          body: [
            "عند الإبلاغ عن خطأ، يفتح تطبيق البريد مسوّدة فيها مرجع الحديث ورابطه وإصدار المكتبة ونوع الخطأ وملاحظتك. لا تصلنا الرسالة إلا إذا أرسلتها.",
            `إذا راسلتنا، نستخدم ما ترسله، مثل اسمك وعنوان بريدك ونص الرسالة، لمراجعة طلبك والرد عليك. للاستفسار عن الخصوصية أو طلب حذف رسائلك، راسلنا على ${contact}. ويمكن لوليّ الأمر طلب حذف رسائل طفله.`,
          ],
        },
        { title: "تحديثات هذه السياسة", body: ["ننشر في هذه الصفحة النسخة الحالية من السياسة مع تاريخ آخر تحديث لها."] },
      ],
    },
    en: {
      title: "Privacy policy",
      description: `How the 40x40s apps and ${host} handle information and how to request deletion of your messages.`,
      lead: `This policy explains how the 40x40s apps for iOS and Android and the ${host} website handle information. EasyBooks makes 40x40s. You can use it without an account.`,
      updated: "23 December 2026",
      sections: [
        {
          title: "Information stored on your device",
          body: [
            "The app or browser saves your bookmarks, your place in each book and your choices of theme, text size and how to display chains of narration. Searches run on your device. We don’t receive your search terms, saved bookmarks, reading positions or preferences.",
            "To delete this information, clear the app’s data or the site’s data in your browser.",
          ],
        },
        {
          title: "Website visits and library updates",
          body: [
            "The mobile app includes the books. When you open the app or website, 40x40s checks for library updates and saves the latest copy on your device. When you request an update or open a page, the hosting service receives standard connection information such as your IP address and the path of the requested file or page.",
          ],
        },
        {
          title: "Advertising and analytics",
          body: [
            "We show no ads, use no analytics tools in the apps or on the website and don’t track you across apps or websites. We don’t sell your data or use it for advertising.",
          ],
        },
        {
          title: "Permissions and sharing",
          body: [
            "40x40s doesn’t ask for access to your location, camera, microphone or contacts.",
            "Copying puts text or a link on your clipboard. When you share, you choose which app receives it. Other apps and websites have their own privacy policies.",
          ],
        },
        {
          title: "Contact and privacy requests",
          body: [
            "Reporting an error opens an email draft with the citation, link, library revision, type of error and your note. We receive it only if you send it.",
            `If you write to us, we use what you send, such as your name, email address and message, to review your request and reply. For privacy questions or to ask us to delete your messages, email ${contact}. A parent or guardian can also ask us to delete their child’s messages.`,
          ],
        },
        { title: "Changes to this policy", body: ["We publish the current policy on this page with the date of its last update."] },
      ],
    },
  },
  terms: {
    ar: {
      title: "شروط الاستخدام",
      description: `شروط استخدام تطبيق موسوعة الأربعين وموقع ${host}، وحقوق أصحاب الكتب وآلية طلب التصحيح أو الحذف.`,
      lead: `تنظّم هذه الشروط استخدامك لتطبيق موسوعة الأربعين على iOS وAndroid وموقع ${host}. باستخدامك الموسوعة فإنك توافق على هذه الشروط. الموسوعة من تطوير الكتب المُيسّرة، وهي مجانية.`,
      updated: "٢٣ ديسمبر ٢٠٢٦",
      sections: [
        {
          title: "استخدام الموسوعة",
          body: [
            "استخدم الموسوعة استخدامًا مشروعًا. لا تحاول تعطيلها أو الوصول إلى أجزاء غير مسموح لك بها أو إرسال طلبات كثيرة تُبطئها على الآخرين.",
          ],
        },
        {
          title: "المحتوى والحقوق",
          body: [
            "تنسب الموسوعة كل كتاب إلى مؤلفه. تبقى الحقوق لأصحابها، ولا تدّعي الكتب المُيسّرة ملكيتها. عند الاقتباس، تحقّق من النص في الطبعة الأصلية وانسبه إلى مصدره وراعِ حقوق النشر.",
            `إذا كنت صاحب حق في مادة نعرضها وأردت تصحيحها أو تعديل نسبتها أو حذفها، فراسلنا على ${contact}، وأرفق رابط المادة وبيّن صلتك بها. نراجع كل طلب ونتّخذ الإجراء المناسب.`,
          ],
        },
        {
          title: "الدقة والتوافر",
          body: [
            "ننقل التخريج كما ورد في المصدر المتاح. لا يُعدّ عرض الحديث حكمًا على صحته أو فتوى. وقد تختلف أرقام الصفحات بين الطبعات.",
            "نقدّم الموسوعة مجانًا «كما هي» دون ضمانات. قد يتغيّر المحتوى أو يتعذّر الوصول إليه أو تقع فيه أخطاء. ولا نضمن استمرار الخدمة أو خلوّها من الأعطال. إذا وجدت خطأ، فنرجو [إبلاغنا به](/support).",
          ],
        },
        {
          title: "حدود المسؤولية",
          body: [
            "في حدود ما يسمح به القانون، لا تتحمّل الكتب المُيسّرة مسؤولية أي خسارة أو ضرر ينشأ عن استخدام الموسوعة أو محتواها أو عن تعذّر استخدامهما.",
          ],
        },
        {
          title: "تحديثات هذه الشروط",
          body: [
            "قد نحدّث هذه الشروط، وننشر نسختها الحالية في هذه الصفحة مع تاريخ آخر تحديث. واستمرارك في استخدام الموسوعة بعد التحديث يعني قبولك للشروط المحدّثة.",
          ],
        },
        { title: "التواصل", body: [`لأي سؤال عن هذه الشروط، راسلنا على ${contact}.`] },
      ],
    },
    en: {
      title: "Terms of use",
      description: `Terms for the 40x40s apps and ${host}, including how rights holders can request a correction or removal.`,
      lead: `These terms cover your use of the 40x40s apps for iOS and Android and the ${host} website. By using 40x40s, you agree to these terms. EasyBooks provides 40x40s free of charge.`,
      updated: "23 December 2026",
      sections: [
        {
          title: "Using 40x40s",
          body: [
            "Use 40x40s lawfully. Don’t disrupt the service, try to access restricted areas without permission or send so many requests that you slow it down for others.",
          ],
        },
        {
          title: "Content and rights",
          body: [
            "40x40s credits each book to its author. Rights remain with their owners. EasyBooks claims no ownership of these works. When quoting a passage, check the original edition, cite the source and respect copyright.",
            `If you hold rights to material we display and want a correction, a change of credit or removal, email ${contact} with a link to the material and explain your relationship to it. We review each request and take appropriate action.`,
          ],
        },
        {
          title: "Accuracy and availability",
          body: [
            "We reproduce references as given in the available source. Including a hadith does not establish its authenticity or constitute a religious ruling. Page numbers may vary by edition.",
            "We provide 40x40s free of charge and as is, without warranties. Content may change, become unavailable or contain errors. We can’t guarantee uninterrupted or error-free service. Please [report any mistakes](/support).",
          ],
        },
        {
          title: "Limitation of liability",
          body: [
            "To the extent permitted by law, EasyBooks is not liable for any loss or damage arising from using or being unable to use 40x40s or its content.",
          ],
        },
        {
          title: "Changes to these terms",
          body: [
            "We may update these terms. We publish the current version here with the date of its last update. Continuing to use 40x40s after an update means you accept the updated terms.",
          ],
        },
        { title: "Contact", body: [`For questions about these terms, email ${contact}.`] },
      ],
    },
  },
};
