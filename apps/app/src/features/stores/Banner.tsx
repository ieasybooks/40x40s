import { bannerScript } from "./links";
import { fonts } from "../../lib/display";

export const bannerStyles = `
  #app-banner { display: none; font: 14px/1.55 ${fonts.ui}, system-ui, sans-serif; }
  html[data-app-banner] #app-banner {
    box-sizing: border-box; position: fixed; inset: 0 0 auto; height: 60px; z-index: 10;
    display: flex; align-items: center; gap: 8px; padding-inline: 4px 16px;
    background: var(--panel); border-bottom: 1px solid var(--line); color: var(--text);
  }
  html[data-app-banner] #root { margin-top: 60px; height: calc(100% - 60px); height: calc(100dvh - 60px); }
  #app-banner button {
    flex: none; display: grid; place-items: center; width: 44px; height: 44px; margin: 0;
    padding: 0; border: 0; background: none; color: var(--muted); cursor: pointer;
  }
  #app-banner:lang(en) { font-family: system-ui, sans-serif; }
  #app-banner img { flex: none; width: 40px; height: 40px; border-radius: 8px; }
  #app-banner span { flex: 1; min-width: 0; text-wrap: balance; }
  #app-banner a {
    flex: none; display: grid; place-items: center; min-height: 44px; padding-inline: 16px; border-radius: 8px;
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
            strokeWidth={1.6}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <img alt="" width={40} height={40} />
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
    font: 16px/1.8 ${fonts.ui}, system-ui, sans-serif;
  }
  #stores:lang(en) { font-family: system-ui, sans-serif; }
  #stores nav { display: flex; justify-content: space-between; padding: 8px 20px; border-bottom: 1px solid var(--line); }
  #stores a { color: var(--ink); }
  #stores nav a { display: grid; align-items: center; min-height: 44px; }
  #stores a:lang(ar) { font-family: ${fonts.ui}, system-ui, sans-serif; }
  #stores a:lang(en) { font-family: system-ui, sans-serif; }
  #stores section { max-width: 480px; margin: auto; padding: clamp(32px,10vh,112px) 24px; }
  #stores .listing { display: grid; justify-items: center; text-align: center; gap: 16px; }
  #stores .listing > img { border-radius: 18px; }
  #stores h1 { color: var(--ink); font: 32px/1.3 ${fonts.title},serif; }
  #stores:lang(en) h1 { font: 600 26px/1.4 system-ui,sans-serif; }
  #stores p, #stores h1 { margin: 0; text-wrap: balance; }
  #stores .badges { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-block: 8px; }
  #stores img { display: block; }
  #stores .scan { display: none; }
  #stores .scan img { border-radius: 8px; }
  #stores .installed {
    padding: 8px 20px; border-radius: 8px; background: var(--ink); color: var(--paper); text-decoration: none;
  }
  html:not([data-open-installed]) #stores .installed,
  html[data-open-installed] #stores .badges { display: none; }
  @media (min-width: 900px) {
    html:not([data-open-installed]) #stores section {
      display: grid; grid-template-columns: 1fr 268px; gap: 48px; align-items: center; max-width: 816px;
      padding-block: clamp(32px, calc(44vh - 180px), 260px) 48px;
    }
    html:not([data-open-installed]) #stores .listing { justify-items: start; text-align: start; }
    #stores .badges { justify-content: start; }
    html:not([data-open-installed]) #stores .scan {
      display: grid; justify-items: center; text-align: center; gap: 12px; padding-inline-start: 48px;
      border-inline-start: 1px solid var(--line); color: var(--muted); font-size: 14px;
    }
  }
`;
