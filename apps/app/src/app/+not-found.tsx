import { router } from "expo-router";
import { Platform, View } from "react-native";
import { usePalette } from "../lib/session";
import { T, Option } from "../ui/common";
export default function NotFound() {
  const c = usePalette();
  return (
    <View style={{ padding: 24 }}>
      <T kind="title">الصفحة غير موجودة</T>
      {Platform.OS === "web" ? (
        <T>
          <a href="/" style={{ color: c.ink, pointerEvents: "auto" }}>
            العودة إلى المكتبة
          </a>
        </T>
      ) : (
        <Option label="العودة إلى المكتبة" onPress={() => router.replace("/")} />
      )}
    </View>
  );
}
