import { day, night } from "@forties/design";
import { bannerScript } from "./links";

const palette = (c: typeof day) =>
  `--paper:${c.paper};--panel:${c.panel};--ink:${c.ink};--text:${c.primary};--muted:${c.muted};--line:${c.line};`;

export const bannerStyles = `
  :root { ${palette(day)} }
  @media (prefers-color-scheme: dark) { html:not([data-theme="day"]) { ${palette(night)} } }
  html[data-theme="night"] { ${palette(night)} }
  #app-banner { display: none; }
  html[data-app-banner] #app-banner {
    box-sizing: border-box; position: fixed; inset: 0 0 auto; height: 60px; z-index: 10;
    display: flex; align-items: center; gap: 10px; padding-inline: 4px 16px;
    background: var(--panel); border-bottom: 1px solid var(--line); color: var(--text);
    font: 14px/1.55 Readex, system-ui, sans-serif;
  }
  html[data-app-banner] #root { margin-top: 60px; height: calc(100% - 60px); height: calc(100dvh - 60px); }
  #app-banner button {
    flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: 0;
    padding: 0; border: 0; background: none; color: var(--muted); cursor: pointer;
  }
  #app-banner img { flex: none; width: 38px; height: 38px; border-radius: 9px; }
  #app-banner span { flex: 1; min-width: 0; text-wrap: balance; }
  #app-banner a {
    flex: none; padding: 8px 18px; border-radius: 20px;
    background: var(--ink); color: var(--paper); text-decoration: none;
  }
  @media (max-width: 360px) { html[data-app-banner] #app-banner { font-size:13px; gap:6px; } }
`;

export function AppBanner() {
  return (
    <>
      <aside id="app-banner">
        <button type="button">
          <svg
            width={18}
            height={18}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <img alt="" width={38} height={38} />
        <span />
        <a href="/app" />
      </aside>
      <script dangerouslySetInnerHTML={{ __html: bannerScript() }} />
    </>
  );
}

export const storeStyles = `
  #stores {
    flex: 1; min-height: 0; overflow-y: auto; pointer-events: auto; color: var(--text); background: var(--paper);
    font: 16px/1.8 Readex, system-ui, sans-serif;
  }
  #stores:lang(en) { font-family: system-ui, sans-serif; }
  #stores nav { display: flex; justify-content: space-between; padding: 16px 24px; border-bottom: 1px solid var(--line); }
  #stores a { color: var(--ink); text-underline-offset: 3px; }
  #stores section { display: grid; justify-items: center; text-align: center; gap: 16px; max-width: 490px; margin: auto; padding: clamp(24px,6vh,72px) 24px; }
  #stores section > img { border-radius: 18px; }
  #stores h1 { color: var(--ink); font: 32px/1.3 Naskh,serif; }
  #stores:lang(en) h1 { font: 600 26px/1.4 system-ui,sans-serif; }
  #stores p, #stores h1 { margin: 0; text-wrap: balance; }
  #stores .badges { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-block: 8px; }
  #stores img { display: block; }
  #stores .scan { display: flex; align-items: center; text-align: start; gap: 20px; padding: 16px; border-top: 1px solid var(--line); color: var(--muted); }
  #stores .scan img { border-radius: 8px; }
  #stores .installed {
    padding: 8px 20px; border-radius: 24px; background: var(--ink); color: var(--paper); text-decoration: none;
  }
  html:not([data-open-installed]) #stores .installed,
  html[data-open-installed] #stores :is(.badges, .scan) { display: none; }
  @media (max-width: 899px) { #stores .scan { display: none; } }
`;
