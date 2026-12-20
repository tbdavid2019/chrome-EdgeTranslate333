# Changelog

## 3.4.7 - 2026-12-20

### UI / Accessibility / Theming (Impeccable Audit)
- Fixed dark-mode `.switch` contrast by sharing accessible switch styles in `src/common/style/input.styl` (fixes invisible checked track in popup and low-contrast white knob on saffron in options) and added visual styling for `.switch:indeterminate` (`auto` theme mode) plus `prefers-reduced-motion: reduce`.
- Declared `color-scheme` and `<meta name="color-scheme" content="light dark">` in popup, options, notice, and PDF viewer theme scopes; synced `options.js` and `notice.js` with `chrome.storage.onChanged` and `watchSystemTheme`.
- Fixed dark-mode `HeadIcon` hover contrast in `Panel.jsx`, added `aria-pressed` on Pin toggle, removed redundant `role="button"` props, added `Escape` close handling, replaced `overflow-y: overlay` with `overflow-y: auto`, and added Retry + Settings recovery actions with readable non-JSON formatting and reduced icon size in `Error.jsx`.
- Fixed `notifier.jsx` so empty focusable close buttons are no longer rendered on auto-dismiss toasts, added `role="alert"` / `role="status"` and `aria-live`, fixed broken `:hover` selectors, and added dark-mode styles in `notification.styl`.
- Fixed `notice.html` quirks mode (`<!doctype html>`), missing `lang`, `href=""` click handling, href-less `<a>` elements, and added dark-mode styles in `notice.styl`.
- Removed redundant hardcoded English `aria-label`s on `#sl`/`#tl` in `popup.html` so localized `<label for>` takes effect, linked `#translate_input` to `#hint_message` via `aria-describedby`/`aria-invalid`, kept popup open on translate failure, guarded `showSourceTarget()`, set `aria-checked="mixed"` for `"auto"` theme, and updated copyright year to `©2018–2026`.
- Fixed light-mode PDF viewer focus outline contrast in `web/edge-viewer.css` (`--et-accent-text: #a9471d`) and replaced stray `#3a4150` scrollbar hover color.
- Warmed up remaining cool slate borders/shadows in `Result.jsx` and `Dropdown.jsx`, converted `Dropdown`'s `Title` to `styled.button`, removed duplicate CSS transitions, removed `cursor: pointer` from non-interactive `SynonymWord` chips, and removed leftover `console.log` statements.
- Cleaned up dead `#dark-mode` / `#PrivacyPolicyLink` branches and duplicate `#select-translate-position` handling in `options.js`, and validated saved voice URI existence before selecting.

### Reliability / Security / Build (EGM Audit)
- Fixed `openGooglePronounce` calls in `Result.jsx` to pass `targetLanguage`/`sourceLanguage` instead of always defaulting to `"en"`.
- Tightened `DOMPurify.sanitize` in `Result.jsx` with `ALLOWED_ATTR: []`.
- Fixed `resizable.js` typo (`translate[0] = this.store.currentTranslate = [0];`) that corrupted `currentTranslate` on `maxWidth` clamping, and cached `offsetWidth`/`offsetHeight` on `dragStart` in `draggable.js`.
- Throttled `Panel.jsx` scroll bounds updates via `requestAnimationFrame` + `{ passive: true }` without triggering `chrome.storage.sync.get` on scroll; fixed `loadVoices()` listener leak on timeout; added null guards in `Error.jsx` and `Loading.jsx`.
- Hardened `deepl_injector.js` and `deepl.ts` with `msg.origin` / `msg.data` / DeepL URL origin checks, `.value` fallback for `<textarea>`, and timeout listener cleanup.
- Hardened `background.js`, `blacklist.js`, `translate.js`, `pdfDetection.js`, `common.js`, `channel.js`, and `et-viewer-url.js`: encoded `lang` in `play_google_tts`, guarded tab/selection/redirect URL inputs, filtered `tabs.onUpdated`, scoped badge updates by `tabId`, removed MV3-incompatible `confirm()` call in `getCurrentTabId()`, guarded `DefaultTranslator` fallback and translator lookups, removed dead debounce block, tracked/cleared `pdfDetection` redirect timers in `dispose()`, fixed `getDomain` using `URL`, fixed `channel.js` unknown message logging, and validated primary `file` URL protocols in `normalizeViewerUrl`.
- Improved `@edge_translate/translators`: exposed `request.responseURL` and corrected 5xx error code in `axios.ts`, unified `HybridTranslator` cache key and single-counted `stats.requests` with `Promise.allSettled` partial-failure fallback, and added XML escaping + language guards in `BingTranslator.generateTTSData`.
- Fixed missing `sourceLanguage`/`targetLanguage` fields in `packages/translators/test/index.test.ts` and `test/hybrid.test.ts`.
- Excluded `*.map` and `*.sync-conflict-*` from `webAssets` copy in `gulpfile.js`.
- Removed global `content-security-policy` header removal rule (`id: 1` on `*://*/*`) from `packages/EdgeTranslate/static/rules.json` to prevent site-wide CSP weakening and Web Store rejection.
- Restored all 29 Lucide SVG icons in `packages/EdgeTranslate/web/images/` from `HEAD`, deleted all 29 `*.sync-conflict-*.svg` files, and added `**/*.sync-conflict-*` to `.gitignore`.
- Cleaned up Dependabot dependency misplacements across root, `packages/EdgeTranslate`, and `packages/translators` `package.json`: removed misplaced build/test packages from `dependencies`, aligned `jest`/`jest-environment-jsdom`/`ts-jest`/`@types/jest` to `29.x` (with `jest-image-snapshot@^6.5.2`, `jest-chrome@^0.8.0` peer override, and `gulp-eslint@^6.0.0`), migrated `typescript` in `@edge_translate/translators` to `^5.8.3` with matching `dist/translators.mjs` entry (and `webpack.base.config.js`), fixed two TS 5.8 type checks in `axios.ts` and `bing.ts`, added Node environment pragma to `hybrid.worker.test.ts`, added `test/unit/rawTransformer.js` and `customExportConditions` for Jest 29, updated `turbo.json` `"pipeline"` → `"tasks"`, added `{ encoding: false }` for binary `gulp.src()` streams, and replaced `merge-stream` with Node `stream/promises` `finished()` for Gulp 5 compatibility (`npm audit`: 0 vulnerabilities).
- Updated `README.md` version header to `v3.4.7` and bumped `manifest.json` / `packages/EdgeTranslate/package.json` to `3.4.7`.
- Unified PDF viewer UI theme (`web/et-viewer-theme.mjs`) with `chrome.storage.sync` `Appearance` (keeping `et_page_theme` PDF page inversion independent) while retaining `localStorage` as a synchronous early-boot cache.
- Migrated `draggable.js` and `resizable.js` to Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`/`lostpointercapture` + window `blur` cleanup and `activePointerId` tracking) with `touch-action: none` on `resizable.css` handles and `Panel.jsx` drag header.
- Grouped `options.html` / `options.styl` into 7 responsive `.settings-card` sections and unified all boolean controls onto `.switch` with consistent left-label / right-switch alignment (keeping `DefaultPageTranslator`).
- Updated `PRIVACY_POLICY.md` to accurately disclose active MV3 permissions, scoped `declarativeNetRequest` rules, and optional user-triggered remote TTS endpoints (`translate.google.com/translate_tts`, Bing TTS).
- Round 1 Triple Code Review fixes (`omp` + `opencode` + `codex`): fixed `deepl_injector.js` to verify `msg.source === window.parent`, allow valid web/extension origins, restrict navigation strictly to `https://www.deepl.com/translator`, and reply to the verified sender origin; fixed `Panel.jsx` scroll handler to call `moveablePanelRef.current.setBounds(...)` instead of setting a nonexistent `.bounds` property; retained failed request text in `Error` retry when available; preserved legacy local PDF viewer theme when `chrome.storage.sync` has no `Appearance` yet and tracked `effectiveThemeMode` for OS theme switches; checked `typeof tabId === "number"` instead of falsy checks so tab ID `0` is handled; passed `matchMediaFn` consistently in `options.js` and `notice.js`; attached `pointerup`/`pointercancel` cleanup directly to capture elements in `draggable.js` and `resizable.js`.

## 3.4.6 - 2026-10-24

- Migrated extension-owned popup, translation panel, selection control, notifications, and PDF viewer icons to Lucide with consistent stroke styling.
- Replaced animated loading artwork with centered CSS-only Lucide spinners that respect reduced-motion preferences.
- Preserved product identity artwork and Google Translate-owned assets.


## 3.4.5 - 2026-10-24

- Fixed PDF viewer URL parsing so signed URL escapes remain intact and cross-origin PDFs use PDF.js range loading instead of full-file blob preloads.
- Restored legacy blob viewer links from their original source URL after reload and enabled credentialed PDF.js requests.
- Bundled PDF.js CMaps, fonts, ICC profiles, WebAssembly resources, and matching core modules; corrected worker and sandbox paths.
- Kept translator initialization compatible with the extension service worker and wait for translator configuration before populating engine choices.
- Added a versioned Chrome ZIP, SHA-256 checksum, and unpacked extension under the repository-level `output/` directory when packing.
- Restyled PDF viewer controls with the warm cream, saffron, and deep blue palette while preserving PDF page and text layer metrics.

## 3.4.4 - 2026-10-24

- Fixed repeated panel initialization caused by unstable theme effect dependencies, which continuously reloaded settings and requested translator options.
- Released panel message handlers when effects are cleaned up to prevent retained callbacks and duplicate event processing.
- Bounded PDF detection caches and pruned expired URLs on writes; stopped probing ordinary pages on cache misses when response-header detection is available, while preserving MIME-based PDF detection for opaque URLs.
- Connected DOM fallback cancellation and limited retained pending nodes while animation frames are suspended.
- Added regression tests for panel lifecycle, PDF cache limits, and DOM observer cleanup.

## 3.4.3 - 2026-07-06

- Cleaned up legacy and dead code:
  - Completely removed `serviceWorkerMocks.js` (650+ lines of redundant DOM mock definitions) since the `@edge_translate/translators` package now uses environment-agnostic fetch operations.
  - Removed duplicate empty rule file `src/rules.json` (active rules are maintained in `static/rules.json`).
  - Removed loose development script `packages/translators/test-undici.js`.
  - Removed unused backup CSS file `_viewer.v5.4.54.css`.
- Reduced extension background service worker bundle size by ~8.2 KiB.

## 3.4.2 - 2026-07-06

- Fixed browser freeze/crash issue triggered by infinite iframe recursion when rendering the translation selection button in pages with iframes.
- Fixed a memory leak of window/document mouse listeners by implementing `destroy()` cleanup in `Moveable` and calling it when the translation panel is closed.
- Restored named export of `BannerController` and added `stopDomFallback()` to resolve banner controller tests.
- Fixed code style quote error in `options.js`.

## 3.4.1 - 2026-07-03

- Fixed extension process memory leaks and browser crash conditions in development mode by optimizing the hot-reload scanner: replaced resource-heavy `e.file()` API calls with lightweight `e.getMetadata()` and excluded large static folders (`web`, `google`, `icon`) from recursive scanning.

## 3.4.0 - 2026-06-02

- Reverted the recent runtime optimization experiments that caused regressions in the in-page display panel and translation flow, restoring the extension runtime to the previous baseline behavior before continuing leak investigation.
- Refreshed the extension icon set for the current release.
- Documented an unresolved known issue: Chrome resource exhaustion and browser crash conditions are still under investigation and are not considered fixed in this release.

## 3.3.9 - 2026-05-27

- Fixed runaway `chrome.storage.sync` writes that could trigger `MAX_WRITE_OPERATIONS_PER_MINUTE`, flood DevTools with errors, and eventually cause high memory usage or OOM conditions.
- Added missing default settings for display state and tightened settings hydration so valid falsy values are preserved instead of being rewritten repeatedly.
- Updated the extension theme palette: dark mode now follows Tokyo Night Moon, and light mode now follows Kanagawa Lotus across popup, options, and in-page translation panels.

## 3.3.8 - 2026-05-21

- Fixed Chrome freeze/crash issue triggered by rapid or concurrent translation SpeechSynthesis requests by sequentializing cancellation and queuing speak events with timestamp matching.
- Protected message channel parser with type guards and try-catch handling to ignore invalid or non-JSON payloads safely.

## 3.3.7 - 2026-03-31

- Added a reset control in settings to clear persisted TTS voice preferences and theme overrides from older installs.
- Changed the default appearance behavior to follow the OS theme via `auto` mode instead of forcing dark mode on new or reset installs.
- Updated popup, options, and in-page translation UIs to resolve light/dark appearance from the shared theme mode with legacy compatibility for older `DarkMode` settings.
