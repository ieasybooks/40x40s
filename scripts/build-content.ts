import { catalog, CONTENT_PATH, published } from "@forties/library";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import source from "../content/library.json";

const library = catalog.parse(source);
const target = fileURLToPath(new URL("../apps/app/public" + CONTENT_PATH, import.meta.url));
await mkdir(dirname(target), { recursive: true });
await writeFile(target, JSON.stringify(published(library)));
console.log(`Library ${library.revision}: ${library.books.length} books, ${library.books.flatMap((b) => b.hadiths).length} entries`);
