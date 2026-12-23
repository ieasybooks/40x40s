import { SITE } from "@forties/library";
import { expo } from "../apps/app/app.json";

// The release workflow verifies this certificate on the downloadable APK. Play signs its own copies.
export const apkCertificate = "9D:E6:FD:8C:3C:3D:93:57:A5:F4:32:DA:EF:B2:49:2C:E8:46:64:45:BB:B3:77:3F:8A:BA:98:0B:8E:11:7B:4A";

export function appleLinks() {
  const host = new URL(SITE).host;
  if (!expo.ios.associatedDomains.includes("applinks:" + host)) throw new Error("Wrong associated domain");
  const components = expo.android.intentFilters
    .filter((f) => f.autoVerify && f.action === "VIEW")
    .flatMap((f) => f.data)
    .map((link) => {
      if (link.host !== host || link.scheme !== "https") throw new Error("Wrong Android app link origin");
      return { "/": link.path ?? link.pathPrefix + "*" };
    });
  return { applinks: { details: [{ appIDs: [expo.ios.appleTeamId + "." + expo.ios.bundleIdentifier], components }] } };
}

export function androidLinks(playCertificates = process.env.ANDROID_CERT_SHA256 ?? "") {
  const fingerprints = new Set([
    apkCertificate,
    ...playCertificates
      .split(",")
      .map((x) => x.trim().toUpperCase())
      .filter(Boolean),
  ]);
  for (const fingerprint of fingerprints) {
    if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fingerprint)) throw new Error("Malformed Android signing certificate fingerprint");
  }
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: expo.android.package, sha256_cert_fingerprints: [...fingerprints] },
    },
  ];
}

export function preserveAndroidLinks(live: unknown, next = androidLinks()) {
  if (!Array.isArray(live)) throw new Error("Expected an Android association list.");
  for (const { target } of live) {
    if (target?.package_name !== expo.android.package || !Array.isArray(target.sha256_cert_fingerprints))
      throw new Error("Unexpected Android association on the live site.");
    for (const cert of target.sha256_cert_fingerprints)
      if (!next[0]!.target.sha256_cert_fingerprints.includes(cert))
        throw new Error("Set ANDROID_CERT_SHA256 to preserve the existing Android app links.");
  }
}
