# v1.1 candidate validation

Local validation on 30 December 2026 against parent `66a6813e332760d8a72698308b22adf4298e4ad7`. The exact candidate commit is in the review handoff; final code review and hosted CI are separate gates. The historical [v1.0 baseline](baseline-validation.md) remains unchanged.

## Observed results

| Gate | Result |
|---|---|
| Node 22.24.0 / npm 10.9.9, locked dev tooling | PASS; one development-only package, Playwright Core 1.66.1 |
| `node scripts/check.mjs` | PASS; 538 assertions, 70 token names, 92 local links, 163 token references |
| Existing `check-specimen.mjs` | PASS; 71 measured navigation/component configurations, no issues or browser errors |
| New `check-patterns.mjs` | PASS; 1,572 assertions, 50 measured configurations plus intentional regression-oracle probes |
| Focused native-select engine probe | PASS; 6 width/theme cases each in Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2; native selection, keyboard End/Enter, full label fit, no horizontal overflow, dark/light surface and decorative arrow |
| Token JSON and generated CSS | Byte-identical to v1.0; enforced by content checksums and generation equality |
| Screenshot review | 1440px light and 390px dark welcome reviewed; aligned surfaces, controls, type, spacing and wrapping |
| Hosted PR workflow | NOT RUN locally; configured for PR/main, requires publication |

The complete suites used official Chrome for Testing headless shell 161.0.8219.4, matching the pinned Playwright Chromium version, in an isolated cloud environment. The focused select probe separately used installed Playwright Firefox and WebKit under the cloud environment. The 390px WebKit dark screenshot confirmed that the closed native select painted the elevated surface, border, custom arrow and keyboard focus rather than default gray/beveled chrome. Chromium forced-colors emulation confirmed `appearance:auto` and removal of the decorative arrow. These are engine-level tests, not Safari/iOS or Windows accessibility certification. The same CSS is shared by both reference pages.

The regular full Chromium binary cannot start in this sandbox; this does not certify the hosted runner. Results and synthetic screenshots are reproducible under ignored `.local/specimen-qa/` and `.local/pattern-qa/`.

## Coverage and limits

The new fixture uses synthetic, in-memory records only. The regression gate checks six viewport sizes, both themes, all three accents, welcome recovery/unsupported states, measured geometry, border/theme roles, full selected-label fit, keyboard focus and dialog restoration, invalid/blank/no-op input, Enter plus blur single commit, Escape, simulated async failure/conflict, explicit zero, responsive draft/focus retention and reset-on-reload. Coarse-pointer and actual Chromium default-font preferences (12/20px) are separate cases. Independent review also tightened exact welcome icon/privacy/recovery roles and Windows LF handling, scoped auto-save to intentional single-field editors, and caught an async Enter completion focus-steal. That issue was reproduced by a failing browser assertion, corrected, and the same assertion now passes.

The oracle proves it detects injected padding and primary-border drift rather than merely taking screenshots.

Screenshots support human review; cross-platform pixel equality is intentionally not a gate. This reference does not certify production app data safety, real file picker writes, physical mobile devices, Safari, Edge, screen readers or external cloud synchronization. Those require each app's tests and the owner's physical-device checklist.

## Release status

Review candidate only, not tagged or published. Existing v1.0 token JSON and generated CSS remain byte-for-byte unchanged. Publication and adoption in apps are separate owner decisions. No repository-wide license has been selected.


## Separate onboarding and accessibility follow-up

This local candidate is based on reviewed v1.1 PR #2 head `5c8f29b4a7dc3c3ff3431ea46d3a309f2ce64b5c`, tree `b76fd010e4bd7275914ebe84c4229f1946bf9a49`. At the 30 December 2026 source audit, the PR was open and main remained at v1.0. It does not replace that reviewed PR or modify published app code. Source comparison: Finerra `c2b9aea2094896d03a07e2f6104e35dbc91982eb` (`FileStatusPill.tsx`), Gimerra `81b707bcb03fa619a7798a4387149472a01d2c6e` (`App.tsx`), Filmerra `30b3b85f26a78b0ab629822d84c7f031dadecd8d` (`FileMenu.tsx`). Finerra and Gimerra had ARIA menu roles on ordinary-button disclosures; Filmerra already used a labelled section and buttons. The common contract uses normal Tab navigation, not a synthetic menu composite. Existing native-select, token, data and safety rules are unchanged.

| Follow-up check | Observed result |
|---|---|
| Core validation | PASS, 542 assertions, 70 token names, 96 local links, 163 token references; exact token hashes unchanged |
| Existing navigation/component browser fixture | PASS, 71 configurations plus file disclosure Tab/Shift+Tab/Escape, outside-focus and long-filename wrapping |
| Interaction pattern browser fixture | PASS, 1,586 assertions / 50 configurations, including first Tab skip link, visible landmarks, recovery-first order, demo heading focus, ordinary disclosure focus, distinct status/alert and one field-error announcement |
| Regression reproduction | Four disclosure-focus expectations failed against original reference (auto-focus and focus-departure), then passed after correction |
| Supplemental axe-core 4.14.1 local scan | 20 light/dark navigation, welcome, unsupported, recovery and invalid-edit configurations at 320×480 and 1440×900. Initial two label-content-name violations for Add item resolved; retest zero detected rule violations. Six incomplete rule groups remained (non-text glyphs, covered text under popover, short numeric text, icon-only mobile name), not a full accessibility certification. Existing token contrast checks remain independent. |

Tests used pinned Node 22.24.0, npm 10.9.9, locked Playwright Core 1.66.1 and matching Chrome for Testing headless shell 161.0.8219.4 with synthetic data. Supplemental axe injected local development script and WCAG 2/2.1 A/AA and 2.2 AA tags; it is a one-off audit, not a new runtime dependency or automatic CI claim. Browser matrix tests include actual 12/20px Chromium font preferences and 320px reflow; actual browser zoom, screen-reader/voice-control behavior, OS pickers, live app persistence and physical devices remain separate manual release checks. No remote writes.

## Four-item navigation bar refinement

Local candidate based on merged main `688e0ab3e2c655e868a782489a12350969c6979c` (PR #3, tree `c5457caa8e4bfc0a08814ffa549b1be3ecfdfa7d`), 30 December 2026. The authoritative `standard.json` navigation policy caps visible desktop/mobile bar controls at four including More; the frozen v1.0 desktop value of five is a deprecated compatibility ceiling. Token JSON/CSS hashes are unchanged. A true grouped desktop sidebar remains a separate pattern, and the fallback mobile bar obeys the same cap.

| Gate | Observed result |
|---|---|
| Old behavior reproduction | New four-item assertions failed ten times against unchanged old reference (five visible at 1440/1200 across themes); corrected reference passes |
| Core checks | PASS 553 assertions, 70 token names, 99 local links, 163 token references; policy and mirrored standalone HTML attribute are checked against each other |
| Navigation/component browser reference | PASS 144 measured configurations, zero geometry issues and browser errors. Ten destination sets (1–5, 8, four longer, five long, localized and Finerra), six widths, both themes, plus active overflow, sidebar, accent, short viewport, coarse/tap, and 200%-equivalent CSS reflow cases |
| Finerra example | At 1440/390/320 in both themes: Overview, Wealth, Self-Debt, More; Self-Plan and Insights in that order in More. Keyboard Enter/Tab/Shift+Tab/Escape and actual touch tap preserve primary order, active More context and selected item without promotion. Four longer labels overflow at 320 without clipping. |
| Existing interaction reference | PASS 1,586 assertions across 50 configurations, unchanged token, disclosure, native input and safety-pattern coverage |

The browser suites use Node 22.24.0/npm 10.9.9, locked Playwright Core 1.66.1 and matching Chrome for Testing headless shell 161.0.8219.4. A 1280×900 viewpoint at 200% is tested as a 640×450 CSS reflow equivalent, not actual browser-chrome zoom. The existing pattern suite also checks Chromium's 12/20px default font preference. Native OS pickers, physical mobile, screen readers and actual browser zoom remain separate manual checks.

### Current public apps: count and fit audit

The public source revisions below were independently read from GitHub. The live HTTPS responses (compiled public assets, not local source shims) were rendered in isolated Chromium at the original app origin with a same-origin route for the cloud's slow direct network. Only a disposable synthetic empty JSON in a browser OPFS profile was created through a test picker adapter, so the real file-linked header utilities were included. No personal data or real disk/OS picker was touched. All public asset requests used the public site; service workers were blocked. Seven widths (1440, 1200, 1024, 960, 768, 390, 320), both light/dark, produced 42 total measurements. No clipped nav label, offscreen dock, header utility overlap, page overflow or browser error was detected. At 320/390 all mobile nav labels were 12px and touch targets met 44×44px.

| App and latest source main during audit | Observed visible destinations, JS/CSS asset names | Min measured mobile target |
|---|---|---:|
| Finerra `a0b7bc8ab58b2a778d6f34e04170c2e889510485` | 4: Overview, Wealth, Self-Debt, Insights; `index-BXCTWdu4.js`, `index-gxLWM0nA.css` | 67×48px |
| Gimerra `35dfde4bca8e99b7e2e3d9c429787811f5fc2750` | 3: Overview, Library, Insights; `index-BebfFIxk.js`, `index-Cgn1Er8q.css` | 78×48px |
| Filmerra `30b3b85f26a78b0ab629822d84c7f031dadecd8d` | 4: Overview, Library, Watchlist, Insights; `index-RIf9dP5X.js`, `index-BplzJwBP.css` | 67×48px |

Gimerra and Filmerra already respect the cap and measured default-English fit; no app repository or vendored token changes are needed for this rule now. Finerra's separate proposed Self-Plan fifth destination will need the new overflow arrangement; the reference is not evidence that a future Finerra build is already deployed. Localized synthetic labels were tested in the reference, not each live app's alternate locale. No app code, settings, remote branch, PR or release was changed by this design-system work.
