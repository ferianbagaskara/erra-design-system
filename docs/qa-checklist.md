# Erra release checklist

Run [repository checks](../README.md) and then validate each adopting app's actual production entry point using synthetic data. Record app commit, exact Erra version/commit, browser, viewport, theme, result and deliberate [exceptions](adoption.md). PASS means observed; NOT RUN means unverified. A design review or screenshot alone cannot prove behavior.

## Automated standard checks

- [ ] `node scripts/check.mjs` passes: canonical token shape, explicit required dimensions/types and contrast pairs, deterministic CSS equality, local document/example links and CSS token references.
- [ ] CI runs core checks plus both browser regressions on PR/main with read-only permissions. Core validation is zero-dependency; browser QA uses locked development-only Playwright. Generated CSS is tracked.
- [ ] No public personal data, secrets, borrowed product logic, remote font/token URLs or new runtime dependencies.

- [ ] `node scripts/check-patterns.mjs` passes the measured visual/interaction contracts. Review screenshots, especially recovery and long labels; do not treat captures alone as regression assertions.

## Actual browser matrix

| Case | Required checks |
|---|---|
| 1440px and 1200px desktop | Content max 1200 **including** gutters; common header, nav and utility alignment; no gaps caused by fake spacers; KPI and dialog geometry |
| 960px and 768px | Natural fit transitions including More; long brand/status/labels and locale; no overlap or truncated nav |
| 390px and 320px | 16px compact gutters, 76px baseline header, ≥44px controls, bottom dock and More accessibility, safe-area/scroll clearance and readable input text |
| Short viewport / 200% browser zoom | Reflow as space changes; no clipping or focus hidden by headers/docks; modal content/action access |
| Light and dark, all app accents | Text/controls/status contrast, selection neutral, real semantic color; no flicker/blank mount |
| Fine and coarse pointer | Real targets ≥44px on touch, hover pointer/feedback for actionable controls, disabled controls not actionable |

### Measurements and hierarchy
- [ ] Inspect computed box sizes against [tokens](../tokens.json). Header and content share frame; nav is centered when fit and never collides with utilities. Confirm font and sizes, radius/padding separately, card gaps and KPI minimums; necessary content can grow.
- [ ] Test one through four, five, many, long and localized destinations. Both horizontal bars have at most four total visible items including More; five or more use at most three direct plus More, and narrower fit may reduce that prefix. Selecting overflow never promotes it; More and its actual current item expose active context. A dedicated sidebar is separate and its mobile fallback still respects the cap. No shrinking, clipping or inaccessible hidden item.
- [ ] Long title, tags, amount and file status wrap or fit appropriately; no whole-page horizontal scroll. No important content behind floating nav. Table headers/labels, fields and actions remain meaningful at 320px.
- [ ] 560px standard welcome/dialog fits desktop; mobile responds to short/keyboard viewport, footer reachable; 16px input text. Document task-specific exceptions.

### Interaction, accessibility and safety

- [ ] Framed native selects retain native form/keyboard behavior, theme border/surface across Chromium/Firefox/WebKit, full selected labels, and a system arrow under forced colors. The decorative chevron must not intercept clicks.
- [ ] First Tab reaches Skip to content; activating focuses main. One main and visible h1, labelled controls, one current destination, and focus on meaningful new-view/confirmation headings.
- [ ] Ordinary Tab/Shift+Tab, Enter/Space and Escape through disclosures: activation retains opener focus, next Tab enters, Escape inside restores opener, outside interaction closes without focus steal. Modal traps/restores focus; adjacent unsupported reason is announced and readable.
- [ ] Welcome file setup wording and action order stay clear. Recovery warning precedes empty-create, unsupported explains disabled actions and demo limitations, no false connected-file or automatic-sync claim.
- [ ] One polite save/status announcement; persistent, distinct actionable error/alert with correction or recovery route; async completion never steals focus.
- [ ] Text contrast ≥4.5:1; focus and meaningful non-text controls ≥3:1 against adjacent colors. Semantic status/chart data uses text or shape too. Test actual colors, including app overrides, not just reference pairs.
- [ ] Respect reduced motion, font scaling and system/explicit theme. Validate focus scroll, touch targets, coarse pointer and disabled states; test with assistive tech where available.
- [ ] No fake actions, invented data or unnecessary decoration. Empty, no-result, loading, save success, warning, validation, error and recovery states are distinct and truthful.
- [ ] Actual file operations (when supported), close/switch/cancel, import/export and failure states preserve data; browser refresh follows the applicable entry policy; direct-file permissions are explicit. Old session/URL upgrades and app-scoped recovery preserve sibling data. Use each app's own tests for storage/schema/business rules.
- [ ] No unintended outbound requests, stale assets or startup blank screen. Verify production build, CSP, actual base path and existing browser profile. Do not claim native OS picker, physical mobile or screen-reader coverage simulated by automated viewport tests.

## Evidence record

List each passed, failed or not-run check and exact artifact/command. Use real screenshots when useful, but record measured geometry, focus/interaction and data checks separately. Resolve blockers or obtain explicit owner approval for a justified exception. Never waive data-safety or accessibility blockers to claim parity.

The [baseline report](baseline-validation.md) records actual existing app source/audit status, not a blanket certification.

## Three-action welcome and legacy upgrades

- Normal and unsupported welcome expose exactly Open existing file, Create new file and Try demo, with supported disabled explanations. No Continue, recent-file list, sample download or recovery action is a fourth regular choice.
- Test the exceptional legacy rescue separately from normal welcome. Only genuine pending/legacy data activates it; routine clean journal/file metadata does not. Export/save-as remains honest and Back preserves raw data without enabling browser-only editing.
- For file-only apps, start with a clean profile, a previously authorized handle/clean journal, and two tabs using different synthetic files. Fresh launch, refresh and completed Close / Switch show exactly normal welcome; assert no automatic file reads/permission prompts or selected-file substitution. Ordinary in-session navigation retains the chosen file. Explicitly reopen a verified disk file and check its exact latest contents.
- Verify preserved copies survive unrelated Open/Create, cancelled or failed operations and refresh. Refresh with an unresolved write, actual legacy data or an uncertain save must show the applicable exceptional preservation gate, not silently discard it or open it for editing. Check that matching-library AI-export resume still works after explicitly opening the file. Removing welcome controls must not weaken in-session safeguards.
- Verify actual production assets at both root and repository subpath. For an app retiring a worker, test the exact previous worker/build upgrade and sibling cache/data isolation. Specimen checks alone cannot validate these app storage paths.
