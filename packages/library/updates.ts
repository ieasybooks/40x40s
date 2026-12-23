import { catalog, type Library } from "./catalog";

export type Snapshot = { library: Library; etag?: string };
export function canUpgrade(current: Library, next: Library) {
  if (next.revision <= current.revision) return false;
  return current.books.every((old) => {
    const replacement = next.books.find((b) => b.id === old.id);
    const ids = new Set(replacement?.hadiths.map((h) => h.id));
    return old.hadiths.every((h) => ids.has(h.id));
  });
}
export function restore(bundle: Library, raw: string | null): Snapshot {
  if (raw) {
    try {
      const cached = JSON.parse(raw);
      const library = catalog.parse(cached.library);
      const etag = typeof cached.etag === "string" ? cached.etag : undefined;
      if (library.revision === bundle.revision) return { library: bundle, etag };
      if (canUpgrade(bundle, library)) return { library, etag };
    } catch {
      // An incomplete disk write must never prevent an offline start.
    }
  }
  return { library: bundle };
}
export async function refresh(
  current: Snapshot,
  url: string,
  request: (url: string, init: RequestInit) => Promise<Response> = fetch,
): Promise<Snapshot> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await request(url, { signal: controller.signal, headers: current.etag ? { "If-None-Match": current.etag } : {} });
    if (!response.ok) return current;
    const parsed = catalog.safeParse(await response.json());
    if (!parsed.success) return current;
    const etag = response.headers.get("etag") ?? undefined;
    if (parsed.data.revision === current.library.revision) return etag === current.etag ? current : { ...current, etag };
    return canUpgrade(current.library, parsed.data) ? { library: parsed.data, etag } : current;
  } catch {
    // The session always has a complete copy, even without a connection.
    return current;
  } finally {
    clearTimeout(timeout);
  }
}
