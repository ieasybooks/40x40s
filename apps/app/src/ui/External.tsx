import { useState } from "react";
import { Linking } from "react-native";
import { ExternalLink } from "lucide-react-native";
import { Option, T } from "./common";

export function External({ label, url }: { label: string; url: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Option icon={ExternalLink} label={label} onPress={() => void Linking.openURL(url).catch(() => setFailed(true))} />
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
