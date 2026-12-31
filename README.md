# Hide Google AI Mode

English | [日本語](./README.ja.md)

A Firefox extension that hides the **AI Mode** tab, **AI Overview**, and the **AI Mode sidebar** on Google Search.

## Preview

| OFF | ON |
| --- | --- |
| ![Extension OFF](./docs/images/off.png) | ![Extension ON](./docs/images/on.png) |

## Features

- **Hide the "AI Mode" tab**: Hides the AI Mode tab at the top of search results.
- **Hide "AI Overview"**: Hides the AI summary block along with its outer frame without affecting regular search results.
- **Hide the AI Mode sidebar**: Hides the left sidebar on Google Search and the homepage, including the open history panel, collapsed button strip, AI Mode history button, and sidebar Google logo (including Doodles). The search box and search results are unaffected.
- **Individual toggles**: Toggle each of the three options from the toolbar popup. Changes apply immediately with no reload needed (all hidden by default).

## Supported Sites & Languages

- **Sites**: `https://www.google.com/*`, `https://www.google.co.jp/*`
- **Languages**:
  - AI Mode tab & AI Overview: English / 日本語 / 한국어
  - AI Mode sidebar: English / 日本語 (in other languages, the sidebar stays visible except for Doodle logos)

## Privacy & Safety

- No external runtime libraries or network requests (TypeScript and esbuild are used only at build time).
- Collects and transmits no user data.
- Requires only the `storage` permission to save your toggle states locally in your browser.

## Local Development

Requires Node.js 24 or later to build.

```sh
npm ci
npm run build   # type-check and build the extension into dist/
npm test        # run tests (no build required)
```

1. Open `about:debugging` in Firefox
2. Go to **This Firefox** and click **Load Temporary Add-on...**
3. Select `dist/manifest.json` (click **Reload** on the same page after rebuilding)

## Documentation

- [CHANGELOG.md](./CHANGELOG.md): Version history
- [release.md](./release.md): Latest release notes (for AMO)
