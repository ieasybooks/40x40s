import { readCache, writeCache } from "./cache";
import { day, night } from "@forties/design";
import {
  catalog,
  CONTENT_PATH,
  SITE,
  initialReader,
  readState,
  refresh,
  restore,
  type Book,
  type Reader,
  type Library,
} from "@forties/library";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { createContext, useContext, useEffect, useRef, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { Platform, useColorScheme, useWindowDimensions } from "react-native";
import source from "../../../../content/library.json";
import { compactGutter, compactWidth, initialFonts, pageColors, readerKey, regularGutter, webGutter, wideWidth } from "./display";

const bundled = catalog.parse(source);
const origin = Platform.OS === "web" ? "" : __DEV__ && Constants.expoConfig?.hostUri ? `http://${Constants.expoConfig.hostUri}` : SITE;
const endpoint = process.env.EXPO_PUBLIC_LIBRARY_URL ?? origin + CONTENT_PATH;
type Session = {
  library: Library;
  homeBook: Book;
  reader: Reader;
  setReader: Dispatch<SetStateAction<Reader>>;
  ready: boolean;
  wide: boolean;
  compact: boolean;
  gutter: typeof webGutter;
  storageError: boolean;
  checking: boolean;
};
const Context = createContext<Session | null>(null);
const Palette = createContext(day);
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing session");
  return value;
}
export const usePalette = () => useContext(Palette);

async function load() {
  const [content, user] = await Promise.allSettled([readCache(), AsyncStorage.getItem(readerKey), initialFonts()]);
  const snapshot = restore(bundled, content.status === "fulfilled" ? content.value : null);
  const reader = readState(user.status === "fulfilled" ? user.value : null);
  const update = refresh(snapshot, endpoint).then(async (next) => {
    if (next !== snapshot) {
      try {
        await writeCache(JSON.stringify(next));
      } catch {
        /* Reading can continue with an in-memory copy. */
      }
    }
    return next.library;
  });
  return { library: snapshot.library, reader, update, storageError: user.status === "rejected" };
}

let boot: ReturnType<typeof load> | undefined;
export function SessionProvider({ children }: { children: ReactNode }) {
  const [library, setLibrary] = useState(bundled);
  const [reader, setReader] = useState(initialReader);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(true);
  const [storageError, setError] = useState(false);
  const scheme = useColorScheme();
  const { width } = useWindowDimensions();
  const compact = ready && width < compactWidth;
  const gutter = Platform.OS === "web" ? webGutter : (offset = 0) => (compact ? compactGutter : regularGutter) + offset;
  const dark = ready && (reader.theme === "system" ? scheme === "dark" : reader.theme === "dark");
  const persisted = useRef<Reader>(initialReader);
  useEffect(() => {
    let active = true;
    boot ??= load();
    void boot.then((initial) => {
      if (!active) return;
      persisted.current = initial.reader;
      setReader(initial.reader);
      setLibrary(initial.library);
      setError(initial.storageError);
      setReady(true);
      void initial.update.then((latest) => {
        if (active) {
          setLibrary(latest);
          setChecking(false);
        }
      });
    });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!ready || Platform.OS !== "web") return;
    function sync(event: StorageEvent) {
      if (event.key !== readerKey) return;
      persisted.current = readState(event.newValue);
      setReader(persisted.current);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [ready]);
  useEffect(() => {
    if (!ready || storageError || persisted.current === reader) return;
    persisted.current = reader;
    void AsyncStorage.setItem(readerKey, JSON.stringify(reader)).catch(() => setError(true));
  }, [reader, ready, storageError]);
  const homeBook = library.books.find((b) => b.id === reader.lastBook) ?? library.books[0]!;
  return (
    <Context.Provider
      value={{
        library,
        homeBook,
        reader,
        setReader,
        ready,
        storageError,
        wide: ready && width >= wideWidth,
        compact,
        gutter,
        checking,
      }}
    >
      <Palette.Provider value={Platform.OS === "web" ? pageColors : dark ? night : day}>{children}</Palette.Provider>
    </Context.Provider>
  );
}
