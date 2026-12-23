import { File, Paths } from "expo-file-system";
const file = new File(Paths.document, "library-v1.json");
export async function readCache() {
  return file.exists ? file.text() : null;
}
export async function writeCache(data: string) {
  const next = new File(Paths.document, "library-next.json");
  await next.write(data);
  await next.move(file, { overwrite: true });
}
