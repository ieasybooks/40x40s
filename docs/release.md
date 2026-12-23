# Publishing the library and apps

## Content revisions

Edit [the library](../content/library.json) by hand, then increase its integer `revision`. Each book has its own permanent ID. Each hadith has an ID unique across all books, separate from its printed number. Keep both IDs and the parent book stable. The web address, bookmark and reading position use those IDs. Use a new ID for each new entry.

The initial collection follows Folio’s display order. Four books have a short author label for the list. The full author appears in the contents, citations and shares. Keep spelling, vowel marks, page and numbering from the edition. Book 4 has 43 entries. Book 10 jumps from 30 to 32. Use JSON null for absent titles, chains or citations. Never supply a placeholder. A source URL can point to an edition’s landing page.

Run `bun run check` and `bun scripts/check-release.ts origin/main` before merging. CI compares against the prior revision. Each web build writes a validated snapshot to `/content/v1/library.json` and renders every book and hadith. Changes to the published format that older readers cannot parse need a new versioned path.

Native builds include the entire collection. At launch, a device takes the newest valid bundled or cached revision and checks the static file once in the background. ETags avoid repeat transfers. A newer collection becomes available for subsequent opens. The current reader holds its edition until it closes. A failed request leaves the local copy usable. Use `EXPO_PUBLIC_LIBRARY_URL` to test against a different static file.

## Web and links

The site origin is `https://40x40s.com`. The web export is in `apps/app/dist`. A web deploy includes the library. Publishing here is independent of any editing tools.

1. For the first deployment, configure the target Cloudflare account and the custom domain for the `forties-web` Worker. Use the repository checks in the README, then run `bun run wrangler deploy --config apps/app/wrangler.jsonc` once. This first launch has no live catalog to compare against.
2. For later deployments use `bun run web:deploy`. It rebuilds the site and checks the previous live revision, existing links and Android association status before publishing. Pushing Git changes runs CI checks only.
3. Check the site, `/book/8`, `/hadith/269`, `/privacy`, `/support` and the content file over HTTPS. Confirm both files below return JSON without redirects.

Apple’s `/.well-known/apple-app-site-association` uses the team and bundle identifier in [app.json](../apps/app/app.json). Confirm the app ID has Associated Domains enabled before signing.

Android’s `/.well-known/assetlinks.json` uses the **app signing certificate** from Play Console. Set `ANDROID_CERT_SHA256` before building the web export. Supply colon-separated hexadecimal bytes, with commas between certificates. The upload key is a different certificate. Without a signing fingerprint the export writes an empty association list and HTTPS links still work on the web. Do not publish a debug certificate.

## Native builds

The initial bundle ID and package name are `com.ieasybooks.forties`. Both apps accept `forties://hadith/269` and `forties://book/8`. The version in `apps/app/package.json` supplies the native build number. Use Java 21 and the Android SDK. The Android signing plugin reads `ANDROID_UPLOAD_KEYSTORE_FILE` and `ANDROID_UPLOAD_KEYSTORE_PASSWORD` for the PKCS12 upload key with alias `upload`. Without these variables local builds use the development key. Never distribute a development-signed build.

```sh
cd apps/app
bun run expo prebuild --platform android
cd android
./gradlew :app:bundleRelease
```

On macOS run `bun run expo prebuild --platform ios` in `apps/app`, then archive the generated workspace with the approved distribution profile. Keep signing credentials outside Git.

## Device smoke checks

- Install a release build, disconnect the network before first launch and test the [reading session](plan.md#a-reading-session-to-test). Check both an Arabic and an English system locale.
- Open `https://40x40s.com/hadith/269` from another app. Verify the cited text, page, share sheet, copying and draft recipient. Cancel the draft. Check the copy fallback with no mail app configured.
- Check that search and contents inputs align to the right. With the keyboard open on a small phone, check the correction note and scroll to the mail button.
- Test the longest title, larger type, collapsed narration chains, TalkBack or VoiceOver, dark mode and the system back gesture.
- With a test snapshot, check that a new revision remains available after restarting offline and that a damaged response never moves an open passage.
