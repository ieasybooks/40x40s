import { InfoLinks } from "../Info";
import { brand } from "@forties/design";
import { BookOpen, Bookmark, Menu, Search, Settings2 } from "lucide-react-native";
import { useState } from "react";
import { Image, View } from "react-native";
import { Sheet } from "../../ui/Sheet";
import { usePalette, useSession } from "../../lib/session";
import { icon, IconButton, Option, row, spread, T, Tap } from "../../ui/common";
import { Settings } from "../Settings";
import { switchTab, TabTransition } from "../../ui/motion";
import { Books } from "./Books";
import { Find } from "./Find";

const mark = require("@forties/design/mark.png");
const tabs = [
  { key: "books", title: "المكتبة", icon: BookOpen },
  { key: "search", title: "البحث", icon: Search },
  { key: "saved", title: "المحفوظات", icon: Bookmark },
] as const;
export function Library() {
  const c = usePalette();
  const { storageError, gutter } = useSession();
  const [tab, select] = useState<(typeof tabs)[number]>(tabs[0]);
  const [menu, setMenu] = useState<"main" | "settings">();
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ ...spread, minHeight: 64, paddingStart: gutter(), paddingEnd: gutter(-12), paddingVertical: 8 }}>
        <View style={{ ...row, gap: 8, flex: 1 }}>
          {tab.key === "books" && <Image source={mark} defaultSource={mark} style={{ width: 32, height: 20 }} resizeMode="contain" />}
          <T accessibilityRole="header" kind="heading" tone="ink" style={{ flexShrink: 1 }}>
            {tab.key === "books" ? brand : tab.title}
          </T>
        </View>
        <IconButton icon={Menu} label="القائمة" onPress={() => setMenu("main")} />
      </View>
      {storageError && (
        <T kind="small" accessibilityRole="alert" style={{ paddingHorizontal: gutter(), paddingBottom: 8 }}>
          تعذّر حفظ التغييرات على جهازك. ستبقى متاحة حتى تغلق الموسوعة.
        </T>
      )}
      <TabTransition>{tab.key === "books" ? <Books /> : <Find saved={tab.key === "saved"} key={tab.key} />}</TabTransition>
      <View style={{ ...row, borderTopWidth: 1, borderColor: c.line, minHeight: 64, paddingHorizontal: 8 }}>
        {tabs.map(({ key, title, icon: Icon }, i) => {
          const active = key === tab.key;
          return (
            <Tap
              key={key}
              label={title}
              current={active}
              onPress={() => switchTab(() => select(tabs[i]!))}
              style={{ alignItems: "center", justifyContent: "center", flex: 1, gap: 4, minHeight: 64, paddingVertical: 8 }}
            >
              {active && <View style={{ position: "absolute", top: 0, height: 2, width: 48, backgroundColor: c.ink }} />}
              <Icon {...icon} color={active ? c.ink : c.muted} />
              <T kind="small" tone={active ? "ink" : "muted"}>
                {title}
              </T>
            </Tap>
          );
        })}
      </View>
      {menu && (
        <Sheet title={menu === "main" ? brand : "إعدادات القراءة"} close={() => setMenu(undefined)}>
          {(dismiss) =>
            menu === "settings" ? (
              <Settings />
            ) : (
              <>
                <Option icon={Settings2} label="إعدادات القراءة" onPress={() => setMenu("settings")} />
                <InfoLinks dismiss={dismiss} />
              </>
            )
          }
        </Sheet>
      )}
    </View>
  );
}
