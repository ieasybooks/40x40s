import { brand } from "@forties/design";
import { email, SITE } from "@forties/library";
import { router } from "expo-router";
import { Platform, ScrollView, View } from "react-native";
import { usePalette } from "../lib/session";
import { External } from "../ui/External";
import { Back, Option, row, T } from "../ui/common";
import { pages } from "./infoContent";

type Page = keyof typeof pages;
export function InfoLinks({ except, close }: { except?: Page; close?: () => void }) {
  return (
    <>
      {(Object.keys(pages) as Page[])
        .filter((p) => p !== except)
        .map((p) => (
          <Option
            key={p}
            label={pages[p].title}
            onPress={() => {
              close?.();
              if (except) router.replace("/" + p);
              else router.push("/" + p);
            }}
          />
        ))}
    </>
  );
}
export function Info({ page }: { page: Page }) {
  const c = usePalette(),
    { title, body } = pages[page];
  return (
    <View style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={{ ...row, paddingHorizontal: 8, gap: 4, minHeight: 64, borderBottomWidth: 1, borderColor: c.line }}>
        <Back />
        <T accessibilityRole="header" kind="title">
          {title}
        </T>
      </View>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        {body.map((t) => (
          <T selectable key={t} style={{ marginBottom: 16 }}>
            {t}
          </T>
        ))}
        {page === "about" && Platform.OS !== "web" && <External label={brand + " على الويب"} url={SITE} />}
        {page === "support" && <External label="بلاغات المشروع العامة على GitHub" url="https://github.com/ieasybooks/40x40s/issues" />}
        {page !== "about" && <External label={email} url={"mailto:" + email} />}
        <View style={{ marginTop: 24 }}>
          <InfoLinks except={page} />
        </View>
      </ScrollView>
    </View>
  );
}
