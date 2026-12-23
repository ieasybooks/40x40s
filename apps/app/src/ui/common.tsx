import { fonts } from "@forties/design";
import { Check, ChevronRight, X, type LucideIcon } from "lucide-react-native";
import { router } from "expo-router";
import { type ReactNode } from "react";
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSheetDismiss, webPart } from "./motion";
import { usePalette } from "../lib/session";

export const row = { flexDirection: "row", alignItems: "center" } as const;
export const spread = { ...row, justifyContent: "space-between", gap: 8 } as const;
export const rtl = Platform.OS === "web" ? { dir: "rtl" as const, lang: "ar" } : {};
export const direction = { direction: "rtl" } as const;
const start = Platform.OS === "web" ? "right" : "left";
const sizes = {
  body: [16, 28, fonts.ui],
  small: [13, 22, fonts.ui],
  action: [14, 24, fonts.ui],
  title: [20, 30, fonts.title],
  heading: [26, 36, fonts.title],
  book: [19, 28, fonts.title],
  quote: [20, 36, fonts.body],
} as const;
type Tone = "ink" | "primary" | "muted" | "secondary" | "onGreen" | "foil";
export function T({ kind = "body", tone = "primary", style, ...props }: TextProps & { kind?: keyof typeof sizes; tone?: Tone }) {
  const c = usePalette(),
    [fontSize, lineHeight, fontFamily] = sizes[kind];
  return (
    <Text
      {...props}
      style={[
        {
          fontFamily,
          fontSize,
          lineHeight,
          color: c[tone],
          textAlign: start,
          writingDirection: "rtl",
          letterSpacing: 0,
          fontVariant: ["tabular-nums"],
        },
        style,
      ]}
    />
  );
}
type Action = {
  label: string;
  hint?: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  testID?: string;
  part?: string;
  style?: StyleProp<ViewStyle>;
};
export function Tap({ label, hint, onPress, disabled, selected, children, style, testID, part }: Action & { children: ReactNode }) {
  return (
    <Pressable
      {...(part ? webPart(part) : {})}
      {...(Platform.OS === "web" && selected !== undefined ? { "aria-pressed": selected } : {})}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [style, { opacity: disabled ? 0.34 : pressed ? 0.64 : 1 }]}
    >
      {children}
    </Pressable>
  );
}
export function IconButton({ icon: Icon, active, style, ...action }: Action & { icon: LucideIcon; active?: boolean }) {
  const c = usePalette();
  return (
    <Tap
      {...action}
      selected={active}
      style={[{ width: 44, height: 44, justifyContent: "center", alignItems: "center", borderRadius: 8 }, style]}
    >
      <Icon size={20} strokeWidth={1.6} color={active ? c.ink : c.secondary} fill={active ? c.ink : "none"} />
    </Tap>
  );
}
export function Option({ label, icon: Icon, selected, onPress, disabled }: Action & { icon?: LucideIcon }) {
  const c = usePalette();
  return (
    <Tap
      label={label}
      onPress={onPress}
      disabled={disabled}
      selected={selected}
      style={{ ...row, minHeight: 52, gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: c.line }}
    >
      {Icon && <Icon size={18} strokeWidth={1.6} color={c.secondary} />}
      <T style={{ flex: 1, fontSize: 15 }}>{label}</T>
      {selected && <Check size={18} color={c.ink} />}
    </Tap>
  );
}
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
export function Back() {
  return <IconButton label="رجوع" icon={ChevronRight} onPress={goBack} />;
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode | ((dismiss: () => void) => ReactNode);
}) {
  const c = usePalette(),
    insets = useSafeAreaInsets();
  const { sheet, backdrop, dismiss } = useSheetDismiss(close);
  return (
    <Modal visible transparent animationType="none" onRequestClose={dismiss} statusBarTranslucent>
      <KeyboardAvoidingView
        {...rtl}
        style={{ ...direction, flex: 1, justifyContent: "flex-end", alignItems: "center" }}
        behavior={Platform.select({ ios: "padding", android: "height" })}
      >
        <Pressable
          {...webPart("backdrop")}
          ref={backdrop}
          accessibilityLabel="إغلاق النافذة"
          accessibilityRole="button"
          onPress={dismiss}
          style={[StyleSheet.absoluteFill, { backgroundColor: "#0c0f0e66" }]}
        />
        <View
          {...webPart("sheet")}
          ref={sheet}
          accessibilityViewIsModal
          style={{
            backgroundColor: c.panel,
            width: "100%",
            maxWidth: 600,
            maxHeight: "86%",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            paddingBottom: insets.bottom,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              ...spread,
              paddingStart: 20,
              paddingEnd: 8,
              paddingVertical: 8,
              minHeight: 64,
              borderBottomWidth: 1,
              borderColor: c.line,
            }}
          >
            <T accessibilityRole="header" kind="title" style={{ flex: 1 }}>
              {title}
            </T>
            <IconButton label="إغلاق" icon={X} onPress={dismiss} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 }}
          >
            {typeof children === "function" ? children(dismiss) : children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
