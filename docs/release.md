# Publishing the library and apps

## Content revisions

Edit [the library](../content/library.json) by hand, then increase its integer `revision`. Each book has its own permanent ID. Each hadith has an ID unique across all books, separate from its printed number. Keep both IDs and the parent book stable. The web address, bookmark and reading position use those IDs. Use a new ID for each new entry.

The initial collection follows Folio’s display order. Four books have a short author label for the list. The full author appears in the contents, citations and shares. Keep spelling, vowel marks, page and numbering from the edition. Book 4 has 43 entries. Book 10 jumps from 30 to 32. Use JSON null for absent titles, chains or citations. Never supply a placeholder. Omit external book and PDF URLs from the library.

Run `bun run check` and `bun scripts/check-release.ts origin/main` before merging. CI compares against the prior revision. Each web build writes a validated snapshot to `/content/v1/library.json` and renders every book and hadith. Changes to the published format that older readers cannot parse need a new versioned path.

Native builds include the entire collection. At launch, a device takes the newest valid bundled or cached revision and checks the static file once in the background. ETags avoid repeat transfers. A newer collection becomes available for subsequent opens. The current reader holds its edition until it closes. A failed request leaves the local copy usable. Use `EXPO_PUBLIC_LIBRARY_URL` to test against a different static file.

## Web and links

The site origin is `https://40x40s.com`. The web export is in `apps/app/dist`. A web deploy includes the library. Publishing here is independent of any editing tools.

The store links to [support](https://40x40s.com/support) and [privacy](https://40x40s.com/privacy). These pages, [terms](https://40x40s.com/terms) and [about](https://40x40s.com/about) also have English versions under `/en/`. Keep both languages in [the page texts](../apps/app/src/features/infoContent.ts) in sync and update the date on each policy or terms change.

[Release please](../.github/workflows/release-please.yml) runs [the checks](../.github/workflows/check.yml) on every main push. A passing commit pushed or merged by `AliOsm` goes to [Release web](../.github/workflows/web.yml). For another author’s push, Ali can run **Release web** manually on main once the commit has a successful **Checks** status.

Deployments run one at a time. Each Worker version records the full Git SHA as its message. The workflow compares that commit with its candidate, skips older commits, rechecks the same one and refuses divergent history. Before uploading, it checks the live content revision, permanent links and Android association. Afterwards, `bun run web:verify` compares the production pages, library, sitemap and association files with the export and checks the `www` redirect and 404 response.

[Infrastructure](https://github.com/ieasybooks/infrastructure) manages the apex, the `www` redirect and the deploy token. If the Worker ever needs to be recreated, build a clean, checked commit with `bun run web:build` and bootstrap it with the account credential before provisioning the scoped token again.

```sh
sha=$(git rev-parse HEAD)
bun run wrangler deploy --config apps/app/wrangler.jsonc --message "$sha" --tag "$(git rev-parse --short=12 HEAD)"
```

### App pages and deep links

Share [40x40s.com/app](https://40x40s.com/app) or [40x40s.com/en/app](https://40x40s.com/en/app). On desktop these pages show store badges and a QR code for the same page. On phones they open the device’s store when configured. The reader’s mobile banner follows the current page and query. Closing it hides it until the next page load.

Google Play uses the package name in [app.json](../apps/app/app.json). Its public URL works once Google publishes the listing. Set the numeric Apple ID from App Store Connect as the repository Actions variable `APPLE_APP_ID` and the numeric AppGallery ID as `HUAWEI_APP_ID` when available. Without a store ID the corresponding phones get a link to open the installed app via `forties://`. With the Apple ID, Safari uses its Smart App Banner. To test locally, use `EXPO_PUBLIC_APPLE_APP_ID` and `EXPO_PUBLIC_HUAWEI_APP_ID` for both the web build and browser tests.

The web build derives the Apple association file from the Android HTTPS paths, Apple team and bundle ID. The library, book, hadith and app links open in installed builds that support them. The information pages stay on the web. Confirm the App ID has Associated Domains enabled before signing.

Android’s `/.well-known/assetlinks.json` includes the certificate that the release workflow checks on the signed APK. For Google Play installs, add the **app signing certificate** from Play Console to the repository Actions variable `ANDROID_CERT_SHA256`. Supply colon-separated hexadecimal bytes, with commas between certificates. Keep previous signing certificates during rotation. Never publish a debug certificate.

After changing an Actions variable, deploy a new commit on main. Re-running the live commit skips the upload and fails verification if the new settings change the exported files.

## Release please and Vault

The [manifest](../.release-please-manifest.json) starts at app version 1.0.1. The [configuration](../release-please-config.json) tracks `apps/app`, `packages/design` and `packages/library`. The app uses an empty package name for plain `v1.2.3` tags. The workspace plugin propagates package releases to the app. The shared [ieasybooks release tool](https://github.com/ieasybooks/release) derives both build numbers from this version. Keep its Bun and Ruby pins together.

1. Use Conventional Commits. A `fix:` raises the patch version, `feat:` raises the minor version and a breaking change raises the major version. The **Commits** check verifies that releasing commits and the PR title affect a tracked folder. Use `content:` for catalog edits and `ci:` or `docs:` for tooling or documentation. Those changes ship with the site and leave native versions alone.
2. Release please maintains a version and changelog PR. Add the new version’s Arabic and English notes in `apps/app/store/release-notes/<version>/` on main before merging it. The PR’s **Release check** validates the pending version against the listing and updates its lockfile. Run `bun run web:build && bun run store:screenshots` when the interface changes. The images use the actual Arabic web export at phone and tablet sizes. Review them and run `bun run store:check`.
3. Ali squash-merges the release PR. Release please creates the GitHub release and tag. [Release apps](../.github/workflows/release.yml) builds the exact tagged commit after it passes checks. Manually pushing a matching version tag also starts a real release. A non-version tag such as `v-dry-run` signs builds and validates them with the stores without submitting. Each dry-run job uses the same temporary next patch version so Apple and Google can validate a fresh build number. The committed version stays unchanged.

The ieasybooks Vault verifies GitHub OIDC claims for `AliOsm`, the ref and the calling and called workflows. The web job gets only `FORTIES_WEB_DEPLOY_TOKEN` for `forties-web`. Store jobs use the shared Android upload key, Apple distribution certificate and store API credentials. Run **Release please** on main with **access-check** selected to test allowed and refused requests without building or publishing.

### Before the first store release

Version 1.0.1 is the starting point for release please. No store submission or Git tag was made at setup. To ship 1.0.1 itself, tag a main commit with passing **Checks** as `v1.0.1` when ready to submit. Otherwise merge the next version PR for the first store release.

Confirm the app records, signing capabilities, contact details and age ratings against [store.json](../apps/app/store/store.json). Apple and Google Play are enabled. The workflow audits store settings before submitting the listing. Fastlane asks Apple to release automatically after approval. Google Play may require the first release to be sent for review from its draft in Play Console.

AppGallery is disabled until it assigns an ID. Add the numeric ID as a string at `appGallery.appId` and include `appGallery` in `stores`. The workflow then audits the Huawei settings, uploads the signed APK and submits it for review.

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
