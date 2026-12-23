export const readerStyles = `
:root {
  --ease: cubic-bezier(0.22, 0.68, 0.32, 1);
}
button:focus-visible,
[role="button"]:focus-visible,
a:focus-visible {
  outline: 2px solid #9b844b;
  outline-offset: -2px;
}
@media (hover: hover) and (pointer: fine) {
  [role="button"]:not([aria-disabled="true"], [data-part="backdrop"])::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    pointer-events: none;
    background: #7b937d;
    opacity: 0;
  }
  [role="button"]:hover::after {
    opacity: 0.13;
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
  [data-part="backdrop"] {
    animation: shade-in 220ms var(--ease);
  }
  [data-part="sheet"] {
    animation: sheet-in 220ms var(--ease);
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
@keyframes shade-in {
  from {
    opacity: 0;
  }
}
@keyframes sheet-in {
  from {
    opacity: 0;
    transform: translateY(28px);
  }
}
`;
