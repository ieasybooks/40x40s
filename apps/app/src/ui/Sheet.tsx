import { X } from "lucide-react-native";
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePalette } from "../lib/session";
import { direction, IconButton, rtl, spread, T } from "./common";
import { motionEnabled, webPart } from "./motion";

const web = Platform.OS === "web";
const pace = Easing.bezier(0.32, 0.72, 0, 1);
export type Dismiss = (afterClose?: () => void) => void;

function useReducedMotion() {
  const [reduced, setReduced] = useState<boolean | undefined>(() => (web ? !motionEnabled() : undefined));
  useEffect(() => {
    let active = true;
    if (!web)
      void AccessibilityInfo.isReduceMotionEnabled()
        .catch(() => true)
        .then((value) => {
          if (active) setReduced(value);
        });
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => {
      active = false;
      sub?.remove();
    };
  }, []);
  return reduced;
}

function useSheetMotion(title: string, close: () => void) {
  const reduced = useReducedMotion();
  const [height, setHeight] = useState(0);
  const { height: screen } = useWindowDimensions();
  const [shown] = useState(() => new Animated.Value(0));
  const [drag] = useState(() => new Animated.Value(0));
  const [exit, setExit] = useState<{ afterClose?: () => void }>();
  const heading = useRef<ViewInstance>(null);
  const dismiss: Dismiss = useCallback((afterClose?: () => void) => setExit((current) => current ?? { afterClose }), []);
  const finish = useEffectEvent(close);
  const [focusReady, setFocusReady] = useState(web);
  useEffect(() => {
    const node = heading.current;
    if (!node || exit || !focusReady) return;
    if (web) (node as unknown as HTMLElement).focus({ preventScroll: true });
    else AccessibilityInfo.sendAccessibilityEvent(node, Platform.OS === "android" ? "viewHoverEnter" : "focus");
  }, [title, exit, focusReady]);
  const ready = height > 0 && reduced !== undefined;
  useEffect(() => {
    if (!ready && !exit) return;
    const animation = Animated.timing(shown, {
      toValue: exit ? 0 : 1,
      duration: reduced || !ready ? 0 : exit ? 320 : 460,
      easing: pace,
      useNativeDriver: !web,
    });
    animation.start(({ finished }) => {
      if (!finished) return;
      if (exit) {
        finish();
        exit.afterClose?.();
      } else setFocusReady(true);
    });
    return () => animation.stop();
  }, [ready, reduced, exit, shown]);

  const grip = useMemo(() => {
    function restore() {
      if (reduced) drag.setValue(0);
      else Animated.spring(drag, { toValue: 0, overshootClamping: true, useNativeDriver: !web }).start();
    }
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        // Dragging across selectable Arabic text can start browser selection and cancel the gesture.
        if (web) event.preventDefault();
      },
      onPanResponderTerminationRequest: () => !web,
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 80 || (g.dy > 6 && g.vy > 0.8)) dismiss();
        else restore();
      },
      onPanResponderTerminate: restore,
    }).panHandlers;
  }, [drag, dismiss, reduced]);

  const { translateY, shade } = useMemo(() => {
    const below = (height || screen) + 40;
    const slide = shown.interpolate({ inputRange: [0, 1], outputRange: [below, 0] });
    const translateY = Animated.add(slide, drag);
    const shade = translateY.interpolate({ inputRange: [0, below], outputRange: [1, 0], extrapolate: "clamp" });
    return { translateY, shade };
  }, [height, screen, shown, drag]);
  return { translateY, shade, grip, heading, dismiss, setHeight, closing: !!exit };
}

type SheetProps = {
  title: string;
  tall?: boolean;
  close: () => void;
  children: ReactNode | ((dismiss: Dismiss) => ReactNode);
};

export function Sheet({ title, tall, close, children }: SheetProps) {
  const c = usePalette();
  const insets = useSafeAreaInsets();
  const { translateY, shade, grip, heading, dismiss, setHeight, closing } = useSheetMotion(title, close);
  const cancel = () => dismiss();
  return (
    <Modal visible transparent animationType="none" onRequestClose={cancel} statusBarTranslucent accessibilityLabel={title}>
      <KeyboardAvoidingView
        {...rtl}
        style={{ ...direction, flex: 1, justifyContent: "flex-end", alignItems: "center", paddingTop: insets.top + 12 }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
      >
        <Animated.View
          {...webPart("backdrop")}
          {...(web ? { onClick: cancel } : {})}
          style={[StyleSheet.absoluteFill, { backgroundColor: "#0c0f0e66", opacity: shade }]}
        >
          {!web && (
            <Pressable accessibilityLabel="إغلاق النافذة" accessibilityRole="button" onPress={cancel} style={StyleSheet.absoluteFill} />
          )}
        </Animated.View>
        <Animated.View
          {...webPart("sheet")}
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          accessibilityViewIsModal
          onAccessibilityEscape={cancel}
          pointerEvents={closing ? "none" : "auto"}
          {...(web && closing ? { inert: true } : {})}
          style={{
            backgroundColor: c.panel,
            width: "100%",
            maxWidth: 600,
            maxHeight: "100%",
            height: tall ? "100%" : undefined,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingBottom: insets.bottom,
            overflow: "hidden",
            transform: [{ translateY }],
          }}
        >
          <View {...grip} {...webPart("grip")} testID="sheet-grip" style={{ height: 28, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: c.muted, opacity: 0.5 }} />
          </View>
          <View style={{ ...spread, paddingStart: 20, paddingEnd: 8, paddingBottom: 8, borderBottomWidth: 1, borderColor: c.line }}>
            <View
              ref={heading}
              style={{ flex: 1 }}
              {...(web ? { tabIndex: -1 } : { accessible: true, accessibilityRole: "header", accessibilityLabel: title })}
            >
              <T accessibilityRole="header" kind="title">
                {title}
              </T>
            </View>
            <IconButton label="إغلاق" icon={X} onPress={cancel} />
          </View>
          <ScrollView
            key={title}
            keyboardShouldPersistTaps="handled"
            alwaysBounceVertical={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }}
          >
            {typeof children === "function" ? children(dismiss) : children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
