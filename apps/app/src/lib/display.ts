import { day, fonts as families, night } from "@forties/design";
import { Platform, type DimensionValue } from "react-native";

export const readerKey = "reader.v1";
export const wideWidth = 900;
export const compactWidth = 370;
export const compactGutter = 16;
export const regularGutter = 20;

function family(name: string) {
  return Platform.OS === "web" ? `var(--font-${name}, ${name})` : name;
}
export const fonts = { ui: family(families.ui), title: family(families.title), body: family(families.body) };

// CSS supplies the width while React is hydrating the same document on phones and desktops.
export function webGutter(offset = 0) {
  return (offset ? `calc(var(--gutter) + ${offset}px)` : "var(--gutter)") as DimensionValue;
}

const colors = Object.keys(day) as (keyof typeof day)[];
export const pageColors = Object.fromEntries(colors.map((key) => [key, `var(--${key})`])) as typeof day;

export const palette = (c: typeof day) => `
  ${colors.map((key) => `--${key}: ${c[key]};`).join("\n  ")}
  --text: var(--primary);
  --current: ${c.ink}1a;
  --hover-opacity: ${c === night ? 0.07 : 0.055};
  color-scheme: ${c === night ? "dark" : "light"};
`;

export function initialFonts() {
  return (globalThis as { fortiesFonts?: Promise<void> }).fortiesFonts;
}

// Expo registers the font faces in the static document. WebKit can hold document.fonts.ready
// until deferred scripts load. Keep a system fallback for any face still missing at first paint
// so a late download can't rewrap the text underneath a reader.
export const beforePaint = `(function () {
  var html = document.documentElement;
  if (document.fonts && document.fonts.load && document.fonts.check) {
    html.dataset.typesetting = "";
    var faces = ${JSON.stringify(Object.values(families))};
    window.fortiesFonts = new Promise(function (resolve) {
      setTimeout(resolve, 1500);
      document.addEventListener("readystatechange", function () {
        Promise.allSettled(faces.map(function (face) { return document.fonts.load("16px " + face); })).then(resolve);
      }, { once: true });
    }).then(function () {
      faces.forEach(function (face) {
        if (document.readyState === "loading" || !document.fonts.check("16px " + face)) {
          html.style.setProperty("--font-" + face, "system-ui");
        }
      });
      delete html.dataset.typesetting;
    });
  }
  var reader;
  try { reader = JSON.parse(localStorage.getItem("${readerKey}")); } catch {}
  if (!reader) return;
  if (reader.theme === "light" || reader.theme === "dark") {
    html.dataset.theme = reader.theme === "dark" ? "night" : "day";
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
      meta.content = reader.theme === "dark" ? "${night.paper}" : "${day.paper}";
    });
  }
  var path = location.pathname;
  var book = path.match(/^\\/book\\/(\\d+)\\/?$/);
  var home = path === "/";
  var resume = home ? reader.lastBook : book && reader.places && reader.places[book[1]];
  var custom = reader.collapseChains || (reader.size != null && reader.size !== 1);
  if (resume || (custom && (home || book || path.startsWith("/hadith/")))) {
    html.dataset.restoring = home && reader.lastBook ? "home" : "reader";
    function fallback() { delete html.dataset.restoring; }
    window.addEventListener("error", function (event) {
      if (event.target instanceof HTMLScriptElement && event.target.src.includes("/_expo/static/js/")) fallback();
    }, true);
    window.addEventListener("load", function () { setTimeout(fallback, 4000); }, { once: true });
  }
})();`;
