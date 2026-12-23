import { Link } from "expo-router";
import { useState } from "react";
import { Linking, Platform, Text, type TextStyle } from "react-native";
import { usePalette } from "../lib/session";

export async function openExternal(url: string) {
  if (Platform.OS === "web" && url.startsWith("mailto:")) window.open(url, "_self");
  else await Linking.openURL(url);
}

export function External({ label, url, lang }: { label: string; url: string; lang: "ar" | "en" }) {
  const [failed, setFailed] = useState(false);
  const c = usePalette();
  const link: TextStyle = { color: c.ink, textDecorationLine: "underline" };
  const mail = url.startsWith("mailto:");
  if (Platform.OS === "web") {
    return (
      <Link href={url} target={mail ? "_self" : "_blank"} rel={mail ? undefined : "noopener noreferrer"} style={link}>
        {label}
      </Link>
    );
  }
  return (
    <>
      <Text accessibilityRole="link" style={link} onPress={() => void openExternal(url).catch(() => setFailed(true))}>
        {label}
      </Text>
      {failed && (
        <Text selectable accessibilityLiveRegion="polite">
          {"\n"}
          {lang === "en" ? "Couldn’t open the link. You can copy the address below." : "تعذّر فتح الرابط. يمكنك نسخ العنوان أدناه."}
          {"\n"}
          {url.replace(/^mailto:/, "")}
          {"\n"}
        </Text>
      )}
    </>
  );
}
