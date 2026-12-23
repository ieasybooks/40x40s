import { useLocalSearchParams } from "expo-router";
import { ReadPage } from "../../features/reader/Reader";

export async function generateStaticParams() {
  const { books } = await import("../../../../../content/library.json");
  return books.map((b) => ({ id: String(b.id) }));
}
export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ReadPage id={Number(id)} />;
}
