# موسوعة الأربعين

An Arabic hadith library for Android, iOS and the web, built with Expo Router. The ten books contain 402 entries. Read a book continuously or open a single reference from search, a bookmark or a shared link. Looking up a reference leaves the reading position alone until you choose **القراءة من هنا**.

[Read on 40x40s.com](https://40x40s.com) · [Open a hadith](https://40x40s.com/hadith/269) · [Release guide](docs/release.md)

## Run locally

Use the Bun and Node versions in [mise.toml](mise.toml). Run these commands at the repository root.

```sh
bun install --frozen-lockfile
bun run dev
```

Expo serves the app and development library on port 8094. Press **w** for the web. Use `bun run --cwd apps/app android` for a local Android build, or `bun run --cwd apps/app ios` with Xcode on macOS. Expo generates both native projects locally.

## Verify

```sh
bun run check
bun run web:build
bun run playwright install chromium
bun run test:e2e
bun run native:export
bun run web:deploy:check
bun run store:check
```

The browser tests serve the production export through Playwright request interception. They exercise offline content, updates during reading, search, saving, drafts and the Folio layout. The native export checks the Android and iOS bundles. The deployment check is a Cloudflare dry run.

On main, **Release please** runs checks and deploys the web reader and static catalog. Merging its app release pull request also starts the store workflows. The jobs fetch scoped credentials from the ieasybooks Vault.

## Project map

- [apps/app](apps/app) contains the Expo Router screens, offline session and platform integrations. The library occupies the right side of wide windows. On phones the reader opens above the three library tabs.
- [packages/library](packages/library) owns content validation, Arabic matching, reader state, citations, correction drafts and update rules.
- [packages/design](packages/design) holds the Folio colors, mark and fonts. The bundled Kitab and Noto fonts include their licenses. Readex Pro comes from Expo Google Fonts.
- [content/library.json](content/library.json) is the complete manually imported library, shared by native bundles and the static web export. No editorial service or database is needed.
- [Publishing and device checks](docs/release.md) covers content revisions, links and release configuration. [Reader behavior](docs/plan.md) describes the intended reading session.
