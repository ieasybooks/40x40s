import { catalog, CONTENT_PATH, published, SITE } from "@forties/library";
import qrcode from "qrcode-generator";
import { appPath } from "../apps/app/src/features/stores/links";
import { languages } from "../apps/app/src/features/infoContent";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import source from "../content/library.json";

const library = catalog.parse(source);
const target = fileURLToPath(new URL("../apps/app/public" + CONTENT_PATH, import.meta.url));
await mkdir(dirname(target), { recursive: true });
await writeFile(target, JSON.stringify(published(library)));
for (const lang of languages) {
  const qr = qrcode(0, "M");
  qr.addData(SITE + appPath(lang));
  qr.make();
  await writeFile(
    new URL(`../apps/app/public/stores/qr-${lang}.svg`, import.meta.url),
    qr.createSvgTag({ scalable: true, cellSize: 1, margin: 4 }),
  );
}
console.log(`Library ${library.revision}: ${library.books.length} books, ${library.books.flatMap((b) => b.hadiths).length} entries`);
