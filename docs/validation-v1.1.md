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
