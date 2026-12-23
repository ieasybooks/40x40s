import { expo } from "../../../app.json";
import { SITE } from "@forties/library";
import type { Language } from "../infoContent";

export const appPath = (lang: Language) => (lang === "en" ? "/en/app" : "/app");
export const isAppPage = (path: string) => path === "/app" || path === "/en/app";
export const appScheme = expo.scheme + "://";
export const googlePlay = "https://play.google.com/store/apps/details?id=" + expo.android.package;

export function stores(appleId?: string, huaweiId?: string) {
  if (appleId && !/^\d+$/.test(appleId)) throw new Error("The App Store ID must be numeric.");
  if (huaweiId && !/^\d+$/.test(huaweiId)) throw new Error("The AppGallery ID must be numeric.");
  return {
    appStore: appleId ? "https://apps.apple.com/app/id" + appleId : null,
    googlePlay,
    appGallery: huaweiId ? "https://appgallery.huawei.com/app/C" + huaweiId : null,
  };
}
export const appleId = process.env.EXPO_PUBLIC_APPLE_APP_ID;
export const listings = stores(appleId, process.env.EXPO_PUBLIC_HUAWEI_APP_ID);
export const routeEvent = "forties:route";

// This runs in the static document before Expo loads. iPad Safari can identify itself as a Mac.
const detect = `
  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var device = /OpenHarmony/i.test(ua) ? null : ios ? "appStore" : !/Android/.test(ua) ? null :
    /huawei|hmscore/i.test(ua) ? "appGallery" : "googlePlay";
`;

export function storeRedirect(urls = listings) {
  return `(function () {
    ${detect}
    var url = ${JSON.stringify(urls)}[device];
    if (url) location.replace(url);
    else if (device) document.documentElement.setAttribute("data-open-installed", "");
  })();`;
}

export function bannerScript(urls = listings) {
  return `(function () {
    ${detect}
    if (!device || navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)) return;
    var stores = ${JSON.stringify(urls)};
    var notSafari = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\\/|YaBrowser|DuckDuckGo|GSA\\/|FBAN|FBAV|FB_IAB|Instagram|Line\\/|Snapchat|musical_ly|Bytedance|TikTok|Twitter|LinkedInApp|Pinterest|WhatsApp|Telegram/i;
    if (ios && stores.appStore && /Safari\\//.test(ua) && !notSafari.test(ua)) return;
    var inApp = /; wv\\)|FBAN|FBAV|FB_IAB|Instagram|Line\\/|Snapchat|musical_ly|Bytedance|TikTok/i;
    var html = document.documentElement;
    var bar = document.getElementById("app-banner");
    var open = bar.querySelector("a");
    var close = bar.querySelector("button");
    function link(href) {
      var path = (href || location.pathname + location.search).replace(/^\\//, "");
      if (ios || device === "appGallery") return stores[device] || "${appScheme}" + path;
      if (inApp.test(ua)) return stores.googlePlay;
      return "intent://" + path + "#Intent;scheme=${expo.scheme};package=${expo.android.package};S.browser_fallback_url=" + encodeURIComponent(stores.googlePlay) + ";end";
    }
    function update(event) {
      var en = html.lang === "en";
      var text = en ? "Read in the 40x40s app" : "اقرأ في تطبيق موسوعة الأربعين";
      bar.setAttribute("aria-label", text);
      bar.querySelector("span").textContent = text;
      open.textContent = en ? "Open" : "فتح";
      open.setAttribute("aria-label", en ? "Open 40x40s" : "فتح موسوعة الأربعين");
      close.setAttribute("aria-label", en ? "Close" : "إغلاق");
      open.href = link(event && event.detail);
    }
    bar.querySelector("img").src = "/apple-touch-icon.png";
    update();
    window.addEventListener("${routeEvent}", update);
    open.addEventListener("click", function () { open.href = link(); });
    close.addEventListener("click", function () {
      html.removeAttribute("data-app-banner");
      window.removeEventListener("${routeEvent}", update);
    });
    html.setAttribute("data-app-banner", "");
  })();`;
}

export function smartBanner(id: string) {
  return `(function () {
    var meta = document.querySelector('meta[name="apple-itunes-app"]');
    function update(event) { meta.content = "app-id=${id}, app-argument=${SITE}" + (event && event.detail || location.pathname + location.search); }
    update();
    window.addEventListener("${routeEvent}", update);
  })();`;
}
