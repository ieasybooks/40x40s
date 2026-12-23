import { useLocalSearchParams } from "expo-router";
import { ReadPage } from "../../features/reader/Reader";

export async function generateStaticParams() {
  const { books } = await import("../../../../../content/library.json");
  return books.flatMap((b) => b.hadiths.map((h) => ({ id: String(h.id) })));
}
export default function Hadith() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReadPage single id={Number(id)} />;
}
