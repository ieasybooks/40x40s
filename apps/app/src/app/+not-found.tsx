import { router } from "expo-router";
import { View } from "react-native";
import { T, Option } from "../ui/common";
export default function NotFound() {
  return (
    <View style={{ padding: 24 }}>
      <T kind="title">الصفحة غير موجودة</T>
      <Option label="العودة إلى المكتبة" onPress={() => router.replace("/")} />
    </View>
  );
}
