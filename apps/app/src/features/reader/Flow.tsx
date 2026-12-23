import { hadithPath, type Book } from "@forties/library";
import { router } from "expo-router";
import { type ComponentRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import { Platform, ScrollView, View } from "react-native";
import { usePalette, useSession } from "../../lib/session";
import { motionEnabled } from "../../ui/motion";
import type { ActionPanel } from "./Actions";
import { Article } from "./Article";

export type Jump = (index: number, smooth?: boolean) => void;
type FlowProps = {
  book: Book;
  open: (action: ActionPanel) => void;
  index: number;
  select: (index: number) => void;
  register: (jump: Jump) => void;
};
export function Flow({ book, open, index, select, register }: FlowProps) {
  const c = usePalette();
  const { gutter } = useSession();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<number[]>([]);
  const [height, setHeight] = useState(0);
  const target = useRef<number | null>(index);
  const frame = useRef<number | null>(null);
  const readAt = useRef<(y: number) => void>(() => {});
  // The web onLayout callback can run after the first frame of a restored book.
  useLayoutEffect(() => {
    const node = scroll.current;
    if (Platform.OS === "web" && node instanceof HTMLElement && node.clientHeight) setHeight(node.clientHeight);
  }, []);
  // On web, loading a font or unfolding a chain moves later passages without resizing them.
  const measureWeb = useCallback(() => {
    if (Platform.OS !== "web") return;
    const content = scroll.current?.getInnerViewRef();
    if (content instanceof HTMLElement && content.clientHeight)
      offsets.current = Array.from(content.children, (child) => (child as HTMLElement).offsetTop);
  }, []);
  useLayoutEffect(() => {
    readAt.current = (y) => {
      const i = offsets.current.findLastIndex((top) => top <= y + 48);
      if (i >= 0 && i !== index) select(i);
    };
  }, [select, index]);
  const jump = useCallback(
    (i: number, smooth = false) => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
      target.current = i;
      const node = scroll.current;
      measureWeb();
      const y = offsets.current[i];
      if (!node || y === undefined || !height) return;
      if (!smooth || !motionEnabled() || !(node instanceof HTMLElement) || Math.abs(node.scrollTop - y) > 2 * height) {
        node.scrollTo({ y, animated: false });
        target.current = null;
        return;
      }

      const from = node.scrollTop;
      let start: number | undefined;
      let last = from;
      const step = (now: number) => {
        // Hand control back to the reader if they scroll during the jump.
        if (node.scrollTop !== last) {
          if (node.clientHeight) readAt.current(node.scrollTop);
        } else {
          start ??= now;
          const t = Math.min(1, (now - start) / 250);
          node.scrollTop = y + (from - y) * (1 - t) ** 3;
          // Browsers round fractional positions to device pixels.
          last = node.scrollTop;
          if (t < 1) {
            frame.current = requestAnimationFrame(step);
            return;
          }
        }
        frame.current = null;
        target.current = null;
      };
      frame.current = requestAnimationFrame(step);
    },
    [height, measureWeb],
  );
  useLayoutEffect(() => {
    register(jump);
    if (target.current !== null) jump(target.current);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [jump, register]);
  return (
    <ScrollView
      testID="continuous"
      ref={scroll}
      scrollEventThrottle={32}
      onLayout={(ev) => setHeight(ev.nativeEvent.layout.height)}
      onContentSizeChange={() => {
        measureWeb();
        if (target.current !== null && frame.current === null) jump(target.current);
      }}
      onScroll={(ev) => {
        // React Native Web can deliver its final scroll event after the view is hidden or removed.
        if (!scroll.current || !ev.nativeEvent.layoutMeasurement.height || target.current !== null) return;
        readAt.current(ev.nativeEvent.contentOffset.y);
      }}
    >
      {book.hadiths.map((h, i) => (
        <View
          key={h.id}
          testID={"entry-" + h.id}
          onLayout={
            Platform.OS === "web"
              ? undefined
              : (ev) => {
                  offsets.current[i] = ev.nativeEvent.layout.y;
                  if (target.current === i && frame.current === null) jump(i);
                }
          }
          style={{
            paddingHorizontal: gutter(4),
            minHeight: i === book.hadiths.length - 1 ? height : undefined,
            borderBottomColor: c.line,
            borderBottomWidth: 1,
          }}
        >
          <Article
            open={open}
            hadith={h}
            showChapter={h.section !== book.hadiths[i - 1]?.section}
            focus={() => router.push(hadithPath(h.id))}
          />
        </View>
      ))}
    </ScrollView>
  );
}
