import { useState } from "react";
import { Linking, Platform } from "react-native";
import { ExternalLink } from "lucide-react-native";
import { Option, T } from "./common";

export async function openExternal(url: string) {
  if (Platform.OS === "web" && url.startsWith("mailto:")) window.open(url, "_self");
  else await Linking.openURL(url);
}

export function External({ label, url }: { label: string; url: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Option icon={ExternalLink} label={label} onPress={() => void openExternal(url).catch(() => setFailed(true))} />
      {failed && (
        <T selectable kind="small" tone="secondary">
          {url.startsWith("mailto:") ? "تعذّر فتح تطبيق البريد. انسخ العنوان للتواصل معنا." : "تعذّر فتح الرابط. انسخه لفتحه في المتصفح."}
          {"\n"}
          {url.replace(/^mailto:/, "")}
        </T>
      )}
    </>
  );
}
