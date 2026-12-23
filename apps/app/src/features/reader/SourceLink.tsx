import type { Book } from "@forties/library";
import { ExternalLink } from "lucide-react-native";
import { useState } from "react";
import { Linking } from "react-native";
import { Option, T } from "../../ui/common";

export function SourceLink({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Option icon={ExternalLink} label="مصدر الكتاب" onPress={() => void Linking.openURL(book.link).catch(() => setFailed(true))} />
      {failed && (
        <T selectable kind="small" tone="secondary">
          تعذّر فتح الرابط. انسخه لفتحه في المتصفح.{"\n"}
          {book.link}
        </T>
      )}
    </>
  );
}
