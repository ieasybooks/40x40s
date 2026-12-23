import { type Reader } from "@forties/library";
import { useSession } from "../lib/session";
import { Option, T } from "../ui/common";
export function Settings() {
  const { reader, setReader } = useSession();
  const change = (patch: Partial<Reader>) => setReader((r) => ({ ...r, ...patch }));
  return (
    <>
      <T kind="small" tone="muted" style={{ marginTop: 12 }}>
        المظهر
      </T>
      {(
        [
          ["system", "حسب الجهاز"],
          ["light", "نهاري"],
          ["dark", "ليلي"],
        ] as const
      ).map(([value, label]) => (
        <Option key={value} label={label} onPress={() => change({ theme: value })} selected={value === reader.theme} />
      ))}
      <T kind="small" tone="muted" style={{ marginTop: 20 }}>
        حجم الخط
      </T>
      {(["صغير", "متوسط", "كبير", "كبير جدًا"] as const).map((label, i) => (
        <Option key={label} label={label} onPress={() => change({ size: i as Reader["size"] })} selected={reader.size === i} />
      ))}
      <T kind="small" tone="muted" style={{ marginTop: 20 }}>
        السند
      </T>
      <Option
        label="طيّ الأسانيد الطويلة"
        selected={reader.collapseChains}
        onPress={() => change({ collapseChains: !reader.collapseChains })}
      />
    </>
  );
}
