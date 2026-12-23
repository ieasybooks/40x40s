import { ReadexPro_400Regular } from "@expo-google-fonts/readex-pro/400Regular";
import { night } from "@forties/design";
import { useFonts } from "expo-font";
import { LocaleProvider, Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import * as SplashScreen from "expo-splash-screen";
import { Platform, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebHead } from "../features/WebHead";
import { isAppPage } from "../features/stores/links";
import { Library } from "../features/library/Library";
import { SessionProvider, usePalette, useSession } from "../lib/session";
import { useRouteFade, webPart } from "../ui/motion";
import { direction, row, rtl } from "../ui/common";

if (Platform.OS !== "web") void SplashScreen.preventAutoHideAsync();
export const unstable_settings = Platform.OS === "web" ? {} : { initialRouteName: "index" };

export default function Layout() {
  const [loaded, error] = useFonts({
    Readex: ReadexPro_400Regular,
    Naskh: require("@forties/design/fonts/NotoNaskhArabicUI-600.ttf"),
    Kitab: require("@forties/design/fonts/Kitab-Regular.ttf"),
  });
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <Screens />
      </SessionProvider>
    </SafeAreaProvider>
  );
}
function Screens() {
  const c = usePalette(),
    { wide, ready, library } = useSession();
  const path = usePathname();
  const appPage = isAppPage(path);
  const home = path === "/";
  const sidebar = (Platform.OS === "web" || wide) && !appPage;
  const layer = useRouteFade(path, ready);
  useEffect(() => {
    if (ready && Platform.OS !== "web") SplashScreen.hide();
  }, [ready]);
  return (
    <SafeAreaView {...rtl} style={{ ...direction, flex: 1, backgroundColor: c.paper }}>
      {Platform.OS === "web" && <WebHead path={path} library={library} />}
      <StatusBar style={c === night ? "light" : "dark"} />
      <LocaleProvider direction="rtl">
        <View
          ref={wide ? undefined : layer}
          pointerEvents={ready ? "auto" : "none"}
          style={{ ...row, flex: 1, alignItems: "stretch", alignSelf: "center", maxWidth: 1140, width: "100%" }}
        >
          {sidebar && (
            <View {...webPart(home ? "home-library" : "sidebar")} style={{ width: 388, borderEndWidth: 1, borderColor: c.line }}>
              <Library />
            </View>
          )}
          <View
            {...webPart(home ? "home-reader" : "page")}
            ref={wide ? layer : undefined}
            style={{ flex: 1, minWidth: 0, maxWidth: wide || appPage ? undefined : 640, marginHorizontal: "auto" }}
          >
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper }, animation: "none" }} />
          </View>
        </View>
      </LocaleProvider>
    </SafeAreaView>
  );
}
