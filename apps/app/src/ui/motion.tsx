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
import { easeOut } from "./readerStyles";

const web = Platform.OS === "web";
export const motionEnabled = () =>
  web && typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: no-preference)").matches;
export const webPart = (part: string) => (web ? { dataSet: { part } } : {});

export function useRouteFade(path: string, ready: boolean) {
  const layer = useRef<ComponentRef<typeof View>>(null);
  const previous = useRef(path);
  useLayoutEffect(() => {
    const changed = path !== previous.current;
    previous.current = path;
    const node = layer.current;
    if (!changed || !motionEnabled() || !(node instanceof HTMLElement) || !node.animate) return;
    const fade = node.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 180, easing: easeOut });
    return () => fade.cancel();
  }, [path]);

  // Enable color transitions after restoring the saved theme on the first render.
  useEffect(() => {
    if (!web || !ready) return;
    let frame = requestAnimationFrame(() => {
      delete document.documentElement.dataset.restoring;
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
