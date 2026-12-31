Firefox browser extension that hides the ‘AI Mode’ tab and AI Overview on Google search results, and the AI Mode left sidebar.

The popup settings independently control the AI Mode tab, AI Overview and the sidebar. While the sidebar setting is on, the sidebar, its history button and its Google logo are hidden, including when Google inserts them after the page loads. All three settings are applied by CSS classes on `<html>`, so turning one off shows the elements again without a reload.

Sidebar detection uses ARIA roles and `aria-label` text, and for the doodle logo the link target, never Google's generated values such as class names, `jsname`, `jscontroller`, `data-xid` or `data-lhsb`, which can differ between page loads. An element is hidden when its role and label both match: the expanded panel (`role="navigation"`) and the header icon button (`role="button"`) labelled "AI Mode history", and the button labelled "Open sidebar". On Japanese pages the panel is labelled "AI モードの履歴" and the header button "AI モードの検索履歴". The collapsed strip around the "Open sidebar" button has no role or label of its own, so it is found by walking up from that button: each ancestor that shows no text and holds no control other than the strip's buttons ("Open sidebar", "New thread", "Settings") is part of the strip, and the outermost one is hidden. Parts already hidden, such as the expanded panel, do not stop this walk. Neither do `<style>` and `<script>` elements, tooltips that repeat a button's label, the menu a strip button opens (found through its `aria-controls`), controls inside a labelled part (such as the image inside a doodle link), controls inside `aria-hidden="true"`, or wrappers with `tabindex="-1"`; any other text or control does. A "New thread" or "Settings" button on its own is never hidden. The sidebar's own Google logo is found the same way, walking up from the link labelled "Google Search" (the wordmark shown while the sidebar is open) through ancestors that hold only that link and the "Go to Google Home" link (the "G" icon shown while it is closed). The group is hidden only when it holds both links, so the lone "Go to Google Home" logo in the search box stays. At usual window widths Google hides that search box logo, so the results page then shows no Google logo. On doodle days both logo links carry the doodle's title as their label, and the title changes with every doodle, so the logo is found by its link target instead: a labelled link to `/webhp` on `www.google.com` or `www.google.co.jp`. The walk up from it counts only links with that same title as parts, and the group is hidden only when it holds at least two of them. The search box doodle links to the same page but stays, because it is inside a form. Apart from the strip and the logo group, only the matching element itself is hidden, never a wrapper around it. Nothing that is a form or contains a form or the search results is ever hidden. Nothing is removed from the DOM. English and Japanese labels have been confirmed so far, each language in its own group so that the walk never mixes them; in other languages the sidebar stays visible, except the doodle logo, which is found without a list of labels. The Japanese strip buttons are "サイドバーを開く", "新しいスレッド" and "設定", and the Japanese logo links are "Google 検索" and "Google ホームへ".

## Build

The extension is written in TypeScript and bundled with esbuild. Node.js 24 or later is needed only to build; it runs the TypeScript build script directly. The built extension has no runtime dependencies.

```sh
npm ci
npm run build       # type-checks, then writes the extension to dist/
npm run typecheck   # type-checks only
```

The build stops before bundling if the type check fails. Load `dist/manifest.json` from `about:debugging`, and press Reload there after each build. To package, run `web-ext build --source-dir dist`. The repository root has no `manifest.json`, so it cannot be loaded by mistake.

| Path | Role |
|---|---|
| `src/hide-ai-mode.ts` | Content script entry: applies settings and reruns detection on DOM changes |
| `src/popup.ts` | Popup entry: one checkbox per setting |
| `src/settings.ts` | Settings type, defaults and storage access shared by both entries |
| `src/content/ai-tab.ts` | Marks the AI Mode tab |
| `src/content/ai-overview.ts` | Marks the AI Overview block |
| `src/content/sidebar-v2.ts` | Marks the AI Mode sidebar, its strip, its logo and the doodle logo |
| `src/content/text.ts` | Whitespace and `aria-label` normalization |
| `static/` | `manifest.json`, `popup.html` and `hide-ai.css`, copied to `dist/` as they are |
| `icons/` | Icons; only those named in `static/manifest.json` are copied to `dist/icons/` |
| `scripts/build.ts` | Build script: copies `static/` and the icons, then bundles the two entries |
| `src/content/sidebar.ts` | Previous sidebar marking, without the doodle logo; kept but no longer used by the extension |
| `test/` | Tests run with jsdom; see below |
| `tsconfig.json`, `scripts/tsconfig.json`, `test/tsconfig.json` | Type-check settings for the extension (DOM and WebExtension types), the build script (Node types) and the tests |

## Test

```sh
npm test               # every test
npm run test:watch     # every test, rerun on each change under src/, static/ or test/
npm run test:v2        # src/content/sidebar-v2.ts only
npm run test:v2:watch  # src/content/sidebar-v2.ts only, rerun on each change
```

The tests bundle the code under test with esbuild and run it in jsdom, so no build is needed first. They check only the classes the CSS relies on: an element is hidden when `<html>` has `hide-ai-sidebar-on` and the element or an ancestor has `hide-ai-sidebar-target`.

| Path | Role |
|---|---|
| `test/sidebar.test.ts` | The content script, which uses `src/content/sidebar-v2.ts`: CSS rule, settings, and the shared sidebar cases |
| `test/sidebar-v2.test.ts` | `markAiSidebar()` of `src/content/sidebar-v2.ts` alone, with the same shared cases |
| `test/cases/` | Sidebar cases shared by both files: trimmed page structures and saved pages |
| `test/overview.test.ts`, `test/snapshots.test.ts` | AI Overview and AI Mode tab |
| `test/fixtures/sidebar.ts` | Page structures taken from Google pages, trimmed |
| `test/snapshots/` | Saved Google pages. Not in git, because they hold account details; the tests that use them are skipped when the folder is empty |
