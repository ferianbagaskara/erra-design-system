# Local component specimen

Open [index.html](index.html) in a modern browser directly from the checked-out repository. No server, package install or network is required. The reference is an intentionally small synthetic specimen, not a new Erra application or reusable JavaScript runtime. It consumes the generated [tokens.css](../tokens.css) and supports settings for theme and accent, a genuine file example download, a temporary Add item dialog, peer/overflow navigation and an intentional grouped workspace sidebar. No app storage or personal data is touched.

Use the navigation pattern controls to choose 3, 4, 5, 8 or long-label destinations. Resize through 1440, 1200, 960, 768, 390 and 320px. Select an overflow item, reopen More, press Escape and verify current state/focus. Switch light/dark and each accent. Add a sample item or cancel, check focus and ensure the small viewport dialog actions remain reachable. Download example JSON if desired. Reload simply resets the demonstration.

### Optional automated browser verification

The repository's default check has no dependencies. For reproducible actual browser QA, reuse an existing local Playwright and Chromium installation:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs CHROMIUM_PATH=/absolute/path/to/chromium node scripts/check-specimen.mjs
```

If `playwright-core` is already resolvable and its Chromium installed, `node scripts/check-specimen.mjs` is sufficient. The optional runner opens the local specimen, validates the width/theme/navigation matrix and interactions, and writes screenshots plus measurement results to ignored `.local/specimen-qa/`. It does not run in the zero-dependency CI gate or touch app data.

The bundled Latin Plus Jakarta Sans variable WOFF2 is from the same Fontsource family used by the reference apps; its upstream [OFL notice](fonts/OFL.txt) applies to the font only. This does not declare a license for the design system itself. Applications should independently bundle necessary local font subsets, including other languages. No external font service.

The specimen uses readable synthetic content, neutral active navigation, semantic status and real interactive actions only. See the [QA checklist](../docs/qa-checklist.md) for production app acceptance; a specimen pass is not app certification.
