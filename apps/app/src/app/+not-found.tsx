import { Link } from "expo-router";
import { Platform, View } from "react-native";
import { usePalette } from "../lib/session";
import { T } from "../ui/common";
export default function NotFound() {
  const c = usePalette();
  return (
    <View style={{ flex: 1, padding: 24, alignItems: "center", justifyContent: "center", gap: 8 }}>
      <T kind="heading" accessibilityRole="header" style={{ textAlign: "center" }}>
        الصفحة غير موجودة
      </T>
      <T tone="secondary" style={{ textAlign: "center" }}>
        يمكنك العثور على الكتاب أو الحديث بالبحث في المكتبة.
      </T>
      <T style={{ paddingVertical: 8 }}>
        {Platform.OS === "web" ? (
          <a href="/" style={{ color: c.ink, pointerEvents: "auto" }}>
            العودة إلى المكتبة
          </a>
        ) : (
          <Link href="/" replace style={{ color: c.ink, textDecorationLine: "underline" }}>
            العودة إلى المكتبة
          </Link>
        )}
      </T>
    </View>
  );
}
