import { type Reader } from "@forties/library";
import { MonitorSmartphone, Moon, Square, SquareCheck, Sun } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";
import { usePalette, useSession } from "../lib/session";
import { icon, readingSize, row, spread, T, Tap } from "../ui/common";

const themes = [
  ["system", "حسب الجهاز", MonitorSmartphone],
  ["light", "نهاري", Sun],
  ["dark", "ليلي", Moon],
] as const;
const sizes = [
  [0, "صغير"],
  [1, "متوسط"],
  [2, "كبير"],
  [3, "كبير جدًا"],
] as const;

function Choices({ title, children }: { title: string; children: ReactNode }) {
  const c = usePalette();
  return (
    <View style={{ gap: 8 }}>
      <T kind="action" tone="secondary" accessibilityRole="header">
        {title}
      </T>
      <View style={{ ...row, alignItems: "stretch", gap: 4, padding: 4, borderRadius: 12, backgroundColor: c.wash }}>{children}</View>
    </View>
  );
}

function Choice({ label, selected, onPress, children }: { label: string; selected: boolean; onPress: () => void; children: ReactNode }) {
  const c = usePalette();
  return (
    <Tap
      label={label}
      selected={selected}
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: selected ? c.ink : "transparent",
        backgroundColor: selected ? c.panel : "transparent",
      }}
    >
      {children}
      <T kind="small" tone={selected ? "ink" : "secondary"} style={{ textAlign: "center" }}>
        {label}
      </T>
    </Tap>
  );
}

export function Settings() {
  const { reader, setReader } = useSession();
  const c = usePalette();
  const change = (patch: Partial<Reader>) => setReader((r) => ({ ...r, ...patch }));
  const Check = reader.collapseChains ? SquareCheck : Square;
  return (
    <View style={{ gap: 16, paddingTop: 12 }}>
      <Choices title="المظهر">
        {themes.map(([value, label, Icon]) => (
          <Choice key={value} label={label} onPress={() => change({ theme: value })} selected={value === reader.theme}>
            <Icon {...icon} color={value === reader.theme ? c.ink : c.secondary} />
          </Choice>
        ))}
      </Choices>
      <Choices title="حجم الخط">
        {sizes.map(([size, label]) => (
          <Choice key={label} label={label} onPress={() => change({ size })} selected={reader.size === size}>
            <T kind="quote" tone={reader.size === size ? "ink" : "secondary"} style={{ fontSize: readingSize(size), lineHeight: 44 }}>
              ع
            </T>
          </Choice>
        ))}
      </Choices>
      <Tap
        label="طيّ الأسانيد الطويلة"
        selected={reader.collapseChains}
        onPress={() => change({ collapseChains: !reader.collapseChains })}
        style={{ ...spread, minHeight: 48, borderTopColor: c.line, borderTopWidth: 1 }}
      >
        <T style={{ flex: 1, fontSize: 15 }}>طيّ الأسانيد الطويلة</T>
        <Check {...icon} size={20} color={reader.collapseChains ? c.ink : c.secondary} />
      </Tap>
    </View>
  );
}
