import { day, night } from "@forties/design";

const palette = (c: typeof day) => `
  --paper: ${c.paper};
  --panel: ${c.panel};
  --ink: ${c.ink};
  --text: ${c.primary};
  --muted: ${c.muted};
  --line: ${c.line};
  --hover-opacity: ${c === night ? 0.07 : 0.055};
`;

export const easeOut = "cubic-bezier(0.22, 1, 0.36, 1)";
export const readerStyles = `
:root {
  ${palette(day)}
  --ease: ${easeOut};
}
@media (prefers-color-scheme: dark) { html:not([data-theme="day"]) { ${palette(night)} } }
html[data-theme="night"] { ${palette(night)} }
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
