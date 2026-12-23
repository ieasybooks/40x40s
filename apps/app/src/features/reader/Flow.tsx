import { hadithPath, type Edition } from "@forties/library";
import { router } from "expo-router";
import { type ComponentRef, useCallback, useLayoutEffect, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import { usePalette } from "../../lib/session";
import { Article } from "./Article";

type FlowProps = { edition: Edition; index: number; select: (index: number) => void; register: (jump: (index: number) => void) => void };
export function Flow({ edition, index, select, register }: FlowProps) {
  const { book } = edition;
  const c = usePalette();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offsets = useRef<number[]>([]);
  const [height, setHeight] = useState(0);
  const target = useRef<number | null>(index);
  const jump = useCallback(
    (i: number) => {
      const y = offsets.current[i];
      if (y === undefined || !height) return;
      scroll.current?.scrollTo({ y, animated: false });
      target.current = null;
    },
    [height],
  );
  useLayoutEffect(() => {
    register((i) => {
      target.current = i;
      jump(i);
    });
    if (target.current !== null) jump(target.current);
  }, [jump, register]);
  return (
    <ScrollView
      testID="continuous"
      ref={scroll}
      scrollEventThrottle={32}
      onLayout={(ev) => setHeight(ev.nativeEvent.layout.height)}
      onContentSizeChange={() => {
        if (target.current !== null) jump(target.current);
      }}
      onScroll={(ev) => {
        // React Native Web can deliver its final scroll event after the view is hidden or removed.
        if (!scroll.current || !ev.nativeEvent.layoutMeasurement.height || target.current !== null) return;
        const y = ev.nativeEvent.contentOffset.y;
        const i = offsets.current.findLastIndex((top) => top <= y + 48);
        if (i >= 0 && i !== index) select(i);
      }}
    >
      {book.hadiths.map((h, i) => (
        <View
          key={h.id}
          testID={"entry-" + h.id}
          onLayout={(ev) => {
            offsets.current[i] = ev.nativeEvent.layout.y;
            if (target.current === i) jump(i);
          }}
          style={{
            paddingHorizontal: 24,
            minHeight: i === book.hadiths.length - 1 ? height : undefined,
            borderBottomColor: c.line,
            borderBottomWidth: 1,
          }}
        >
          <Article
            {...edition}
            hadith={h}
            showChapter={h.section !== book.hadiths[i - 1]?.section}
            focus={() => router.push(hadithPath(h.id))}
          />
        </View>
      ))}
    </ScrollView>
  );
}
