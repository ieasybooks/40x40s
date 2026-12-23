import { Redirect } from "expo-router";
import type { Language } from "../infoContent";

export function Stores(_props: { lang: Language }) {
  return <Redirect href="/" />;
}
