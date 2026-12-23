import {
  addTransitionType,
  startTransition,
  useEffect,
  useLayoutEffect,
  useRef,
  ViewTransition,
  type ComponentRef,
  type ReactNode,
} from "react";
import { Platform, type View } from "react-native";

const web = Platform.OS === "web";
export const motionEnabled = () =>
  web && typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;
export const webPart = (part: string) => (web ? { dataSet: { part } } : {});
const easing = "cubic-bezier(.22,.68,.32,1)";

export function useRouteFade(path: string, ready: boolean) {
  const layer = useRef<ComponentRef<typeof View>>(null);
  const previous = useRef(path);
  useLayoutEffect(() => {
    const changed = path !== previous.current;
    previous.current = path;
    const node = layer.current;
    if (!changed || !motionEnabled() || !(node instanceof HTMLElement) || !node.animate) return;
    const fade = node.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing });
    return () => fade.cancel();
  }, [path]);

  // Enable color transitions after restoring the saved theme on the first render.
  useEffect(() => {
    if (!web || !ready) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        document.body.dataset.ready = "true";
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      delete document.body.dataset.ready;
    };
  }, [ready]);
  return layer;
}

export function switchTab(change: () => void) {
  if (!motionEnabled()) return change();
  startTransition(() => {
    addTransitionType("tab");
    change();
  });
}

export function TabTransition({ children }: { children: ReactNode }) {
  if (!web) return children;
  return (
    <ViewTransition name="library-tabs" default="none" update={{ tab: "auto", default: "none" }}>
      {children}
    </ViewTransition>
  );
}

export function useSheetDismiss(close: () => void) {
  const sheet = useRef<ComponentRef<typeof View>>(null);
  const backdrop = useRef<ComponentRef<typeof View>>(null);
  const exit = useRef<Animation | null>(null);
  useLayoutEffect(
    () => () => {
      if (exit.current) exit.current.onfinish = exit.current.oncancel = null;
    },
    [],
  );
  function dismiss() {
    const panel = sheet.current,
      shade = backdrop.current;
    if (exit.current) return;
    if (!motionEnabled() || !(panel instanceof HTMLElement) || !(shade instanceof HTMLElement) || !panel.animate) return close();
    panel.inert = true;
    const options = { duration: 160, easing, fill: "forwards" } as const;
    shade.animate({ opacity: 0 }, options);
    const animation = panel.animate({ transform: "translateY(24px)", opacity: 0 }, options);
    exit.current = animation;
    animation.onfinish = animation.oncancel = close;
  }
  return { sheet, backdrop, dismiss };
}
