import { catalog, type Library } from "./catalog";

export type Snapshot = { library: Library; etag?: string };
export function published(library: Library) {
  return { ...library, entryCount: library.books.reduce((n, b) => n + b.hadiths.length, 0) };
}
export function restore(bundle: Library, raw: string | null): Snapshot {
  if (raw) {
    try {
      const cached = JSON.parse(raw);
      const library = catalog.parse(cached.library);
      const etag = typeof cached.etag === "string" ? cached.etag : undefined;
      if (library.revision === bundle.revision) return { library: bundle, etag };
      if (library.revision > bundle.revision) return { library, etag };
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
    const body = await response.json();
    const parsed = catalog.safeParse(body);
    if (!parsed.success || body.entryCount !== published(parsed.data).entryCount) return current;
    const etag = response.headers.get("etag") ?? undefined;
    if (parsed.data.revision === current.library.revision) return etag === current.etag ? current : { ...current, etag };
    return parsed.data.revision > current.library.revision ? { library: parsed.data, etag } : current;
  } catch {
    // The session always has a complete copy, even without a connection.
    return current;
  } finally {
    clearTimeout(timeout);
  }
}
