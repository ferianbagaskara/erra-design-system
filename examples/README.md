# Local component specimen

Open [index.html](index.html) in a modern browser directly from the checked-out repository. No server, package install or network is required. The reference is an intentionally small synthetic specimen, not a new Erra application or reusable JavaScript runtime. It consumes the generated [tokens.css](../tokens.css) and supports settings for theme and accent, a genuine file example download, a temporary Add item dialog, peer/overflow navigation and an intentional grouped workspace sidebar. No app storage or personal data is touched.

Use the navigation pattern controls to choose 1–5, 8, long/localized labels or the Finerra five-destination arrangement. Verify no more than four direct bar controls including More; the roomy five-plus cases always show three direct choices plus More. Finerra shows Overview, Wealth, Self-Debt and More; Self-Plan and Insights stay inside More. The intentional grouped desktop sidebar is distinct from a horizontal bar. Resize through 1440, 1200, 960, 768, 390 and 320px. Select an overflow item, reopen More, press Escape and verify current state/focus. Switch light/dark and each accent. Add a sample item or cancel, check focus and ensure the small viewport dialog actions remain reachable. Download example JSON if desired. Reload simply resets the demonstration.

## Interaction patterns

Open [patterns.html](patterns.html) for the additive v1.1 welcome and inline-editing reference. The ordinary welcome has exactly Open existing file, Create new file and Try demo in one group. Query examples: `?state=rescue` (or the retained `?state=recovery` alias), `?state=rescue-unsupported`, `?state=unsupported`, `?view=editing&theme=dark&brand=gimerra`. All values are synthetic. Entering Try demo does not change the URL or persist an active selection: a normal launch or refresh returns to welcome. The explicit `?view=editing` query intentionally selects the synthetic editor for fixture testing and is not an app session-resume mechanism. Ordinary file actions explain the required production path rather than pretending to open a real file. The separate rescue screen downloads an explicitly synthetic JSON example, explains save-as, and returns to welcome without deleting its in-memory copy. It never appears as a fourth ordinary welcome choice. The integer count demonstrates Enter/blur, Escape, no-op, invalid input and simulated asynchronous failure/conflict. It is not a persistence adapter or finance validator.

### Automated browser verification

The repository's default check has no dependencies. For reproducible actual browser QA, reuse an existing local Playwright and Chromium installation:

```sh
PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs CHROMIUM_PATH=/absolute/path/to/chromium node scripts/check-specimen.mjs
```

If `playwright-core` is already resolvable and its Chromium installed, `node scripts/check-specimen.mjs` is sufficient. The optional runner opens the local specimen, validates the width/theme/navigation matrix and interactions, and writes screenshots plus measurement results to ignored `.local/specimen-qa/`. PR/main CI runs this and `node scripts/check-patterns.mjs` after installing the locked tool in `tests/browser`. The core `scripts/check.mjs` still needs no dependencies. Neither browser runner touches app data.

For a clean setup, run `npm ci --prefix tests/browser --ignore-scripts` and `node tests/browser/node_modules/playwright-core/cli.js install chromium`. Set `PLAYWRIGHT_MODULE=tests/browser/node_modules/playwright-core/index.mjs` for the existing specimen runner; the pattern runner uses that path by default. In PowerShell: `$env:PLAYWRIGHT_MODULE="tests/browser/node_modules/playwright-core/index.mjs"` followed by the two `node scripts/check-*.mjs` commands.

Pattern measurements compare independent numeric/token expectations, not a self-updating golden. Output goes to ignored `.local/pattern-qa/`. Screenshots use fixed data, local fonts, disabled animation and hidden carets. The gate intentionally avoids platform-dependent pixel equality; it asserts geometry, border/theme roles, full-label fit and behavior. Review actual screenshots when visual design changes.

The bundled Latin Plus Jakarta Sans variable WOFF2 is from the same Fontsource family used by the reference apps; its upstream [OFL notice](fonts/OFL.txt) applies to the font only. This does not declare a license for the design system itself. Applications should independently bundle necessary local font subsets, including other languages. No external font service.

The specimen uses readable synthetic content, neutral active navigation, semantic status and real interactive actions only. See the [QA checklist](../docs/qa-checklist.md) for production app acceptance; a specimen pass is not app certification.
