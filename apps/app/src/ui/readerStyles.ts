import { day, night } from "@forties/design";
import { compactGutter, compactWidth, palette, regularGutter, wideWidth } from "../lib/display";

// React Native Web rounds the visual viewport to the nearest pixel at fractional zoom.
const minWidth = (width: number) => `(min-width: ${width - 0.5}px)`;

export const easeOut = "cubic-bezier(0.22, 1, 0.36, 1)";
export const readerStyles = `
:root {
  ${palette(day)}
  --gutter: ${regularGutter}px;
  --ease: ${easeOut};
}
@media (prefers-color-scheme: dark) { html:not([data-theme="day"]) { ${palette(night)} } }
html[data-theme="night"] { ${palette(night)} }
html, body { background: var(--paper); height: 100%; overflow: hidden; }
#root { height: 100%; height: 100dvh; display: flex; flex: 1; }
html[data-typesetting] #root, html[data-typesetting] #app-banner { visibility: hidden; }
* { scrollbar-width: thin; scrollbar-color: #797b742e transparent; }
@media ${minWidth(wideWidth)} {
  [data-part="page"], [data-part="home-reader"] { max-width: none !important; }
  [data-part="resume"] { display: none !important; }
  [data-part="book-filter"] { padding-top: 0 !important; min-height: 48px !important; }
  html:not([data-restoring="home"]) [data-part="open-book"] {
    background-color: var(--current);
    --primary: var(--ink);
    --muted: var(--secondary);
    --line: transparent;
  }
  html:not([data-restoring="home"]) [data-part="open-book"] + [role="button"] { --line: transparent; }
}
@media not all and ${minWidth(wideWidth)} {
  [data-part="sidebar"], [data-part="home-reader"] { display: none !important; }
  [data-part="home-library"] { width: 100% !important; max-width: 640px; margin-inline: auto; border: 0 !important; }
  html[data-restoring="home"] [data-part="book-list"] { visibility: hidden; }
}
html[data-restoring] [data-part="reader"] { visibility: hidden; }
@media not all and ${minWidth(compactWidth)} {
  :root { --gutter: ${compactGutter}px; }
  [data-part="book-title"] { font-size: 17px !important; }
  [data-part="rosette"] { inset-inline-end: -88px !important; }
  [data-part="rosette"] svg { width: 168px; height: 168px; }
}
[data-part="grip"] { touch-action: none; user-select: none; cursor: grab; }
[data-part="grip"]:active { cursor: grabbing; }
[data-part="search"] input, [data-part="heading"][tabindex="-1"] { outline: none; }
a { text-underline-offset: 3px; unicode-bidi: isolate; }
a[href^="mailto:"] { direction: ltr; }
button:focus-visible,
[role="button"]:focus-visible,
textarea:focus-visible,
a:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: -2px;
}
a:focus-visible { outline-offset: 2px; }
[data-part="resume"]:focus-visible { outline-color: ${day.onGreen}; outline-offset: -4px; }
[data-part="send"]:focus-visible { outline-color: var(--paper); outline-offset: -4px; }
@media (hover: hover) and (pointer: fine) {
  [role="button"]:not([aria-disabled="true"], [aria-hidden="true"])::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: var(--ink);
    opacity: 0;
  }
  [role="button"][data-part="resume"]::after { background: ${day.onGreen}; }
  [role="button"][data-part="send"]::after { background: var(--paper); }
  [role="button"]:not([aria-current="true"]):hover::after {
    opacity: var(--hover-opacity);
  }
}
@media (prefers-reduced-motion: no-preference) {
  body[data-ready] :where(div, input, textarea, a, span, button, h1, h2, h3) {
    transition:
      color 200ms var(--ease),
      background-color 200ms var(--ease),
      border-color 200ms var(--ease);
  }
  body[data-ready] :where(svg, svg [stroke]) {
    transition: stroke 200ms var(--ease);
  }
  [role="button"]::after {
    transition: opacity 120ms var(--ease);
  }
  body[data-ready] [data-part="bookmark"] :is(svg, path) {
    transition:
      stroke 150ms var(--ease),
      fill 150ms var(--ease);
  }
  [data-part="bookmark"] [fill="none"] {
    fill: transparent;
  }
  ::view-transition-group(library-tabs),
  ::view-transition-old(library-tabs),
  ::view-transition-new(library-tabs) {
    animation-duration: 150ms;
    animation-timing-function: var(--ease);
  }
  ::view-transition {
    pointer-events: none;
  }
  ::view-transition-old(root),
  ::view-transition-new(root) {
    animation: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none;
  }
}
`;
