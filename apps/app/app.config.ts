import type { ConfigContext, ExpoConfig } from "expo/config";
import { version } from "./package.json";
const build = version.split(".").reduce((v, part) => v * 1000 + Number(part), 0);
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name!,
  slug: config.slug!,
  version,
  ios: { ...config.ios, buildNumber: String(build) },
  android: { ...config.android, versionCode: build },
});
