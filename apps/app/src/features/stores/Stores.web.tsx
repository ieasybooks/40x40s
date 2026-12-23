import type { Language } from "../infoContent";
import { appPath, appScheme, listings } from "./links";

const badges = [
  { key: "appStore", name: "App Store", file: "app-store", extension: "svg", width: 144 },
  { key: "googlePlay", name: "Google Play", file: "google-play", extension: "webp", width: 161 },
  { key: "appGallery", name: "AppGallery", file: "appgallery", extension: "webp", width: 160 },
] as const;

export function Stores({ lang }: { lang: Language }) {
  const en = lang === "en";
  const other = en ? "ar" : "en";
  return (
    <main id="stores" dir={en ? "ltr" : "rtl"} lang={lang}>
      <nav>
        <a href="/">{en ? "Read on the web" : "القراءة على الويب"}</a>
        <a href={appPath(other)} lang={other}>
          {en ? "العربية" : "English"}
        </a>
      </nav>
      <section>
        <div className="listing">
          <img src="/apple-touch-icon.png" alt="" width={84} height={84} />
          <h1>{en ? "The 40x40s app" : "تطبيق موسوعة الأربعين"}</h1>
          <p>
            {en
              ? "Read and search the Arabic collections offline. Pick up where you left off in each book, or share a hadith with its source."
              : "اقرأ كتب الأربعين وابحث فيها دون اتصال بالإنترنت. تابع القراءة من موضعك في كل كتاب وشارك الحديث مع مصدره."}
          </p>
          <a className="installed" href={appScheme}>
            {en ? "Open the installed app" : "فتح التطبيق المثبّت"}
          </a>
          <div className="badges">
            {badges.map(({ key, name, file, extension, width }) => {
              const url = listings[key];
              return (
                url && (
                  <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={`/stores/${file}-${lang}.${extension}`}
                      alt={(en ? "Download from " : "التنزيل من ") + name}
                      width={width}
                      height={48}
                    />
                  </a>
                )
              );
            })}
          </div>
        </div>
        <div className="scan">
          <img src={`/stores/qr-${lang}.svg`} width={164} height={164} alt={en ? "QR code for 40x40s" : "رمز الاستجابة السريعة للموسوعة"} />
          <p>{en ? "Scan with your phone’s camera to open this page." : "امسح الرمز بكاميرا هاتفك لفتح هذه الصفحة."}</p>
        </div>
      </section>
    </main>
  );
}
