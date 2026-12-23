import { fonts } from "@forties/design";
import { Check, ChevronRight, type LucideIcon } from "lucide-react-native";
import { router } from "expo-router";
import { type ComponentRef, type ReactNode, type Ref, useId } from "react";
import { Platform, Pressable, Text, View, type TextProps, type StyleProp, type ViewStyle } from "react-native";
import { webPart } from "./motion";
import { usePalette } from "../lib/session";

export const row = { flexDirection: "row", alignItems: "center" } as const;
export const spread = { ...row, justifyContent: "space-between", gap: 8 } as const;
export const buttonInset = { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 } as const;
export const inlineButton = { ...row, ...buttonInset, minHeight: 44, gap: 4 } as const;
export const icon = { size: 18, strokeWidth: 1.6 } as const;
export const readingSize = (step: number, base = 26) => base + (step - 1) * 3;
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
  ref?: Ref<ComponentRef<typeof Pressable>>;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
  current?: boolean;
  expanded?: boolean;
  part?: string;
  style?: StyleProp<ViewStyle>;
};
export function Tap({
  label,
  hint,
  ref,
  onPress,
  disabled,
  selected,
  current,
  expanded,
  children,
  style,
  part,
}: Action & { children: ReactNode }) {
  const hintId = useId();
  return (
    <Pressable
      ref={ref}
      {...(part ? webPart(part) : {})}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled, selected: selected ?? current, expanded }}
      {...(Platform.OS === "web"
        ? {
            "aria-current": current || undefined,
            "aria-pressed": selected,
            "aria-expanded": expanded,
            "aria-describedby": hint ? hintId : undefined,
          }
        : {})}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [style, { opacity: disabled ? 0.34 : pressed ? 0.64 : 1 }]}
    >
      {children}
      {Platform.OS === "web" && hint && (
        <span id={hintId} hidden>
          {hint}
        </span>
      )}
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
      <Icon {...icon} color={active ? c.ink : c.secondary} fill={active ? c.ink : "none"} />
    </Tap>
  );
}
export function ListRow({
  children,
  style,
  divider = "bottom",
  ...action
}: Action & { children: ReactNode; divider?: "top" | "bottom" | false }) {
  const c = usePalette();
  return (
    <Tap
      {...action}
      style={{
        marginHorizontal: -buttonInset.paddingHorizontal,
        paddingHorizontal: buttonInset.paddingHorizontal,
        borderRadius: buttonInset.borderRadius,
        backgroundColor: action.current ? (Platform.OS === "web" ? "var(--current)" : c.ink + "1a") : undefined,
      }}
    >
      <View
        style={[
          {
            ...row,
            minHeight: 52,
            gap: 12,
            paddingVertical: buttonInset.paddingVertical,
            borderColor: c.line,
            borderBottomWidth: divider === "bottom" ? 1 : 0,
            borderTopWidth: divider === "top" ? 1 : 0,
          },
          style,
        ]}
      >
        {children}
      </View>
    </Tap>
  );
}
export function Option({ label, icon: Icon, selected, onPress }: Pick<Action, "label" | "selected" | "onPress"> & { icon?: LucideIcon }) {
  const c = usePalette();
  return (
    <ListRow label={label} onPress={onPress} current={selected}>
      {Icon && <Icon {...icon} color={c.secondary} />}
      <T tone={selected ? "ink" : "primary"} style={{ flex: 1, fontSize: 15 }}>
        {label}
      </T>
      {selected && <Check {...icon} color={c.ink} />}
    </ListRow>
  );
}
function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace("/");
}
export function Back() {
  return <IconButton label="رجوع" icon={ChevronRight} onPress={goBack} />;
}
