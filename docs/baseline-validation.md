# Erra v1.0 baseline validation

**Audit snapshot: 28 December 2026.** The standard is a forward-looking design contract grounded in the three existing reference apps. It does not certify full current conformance or require replacing their actual business functionality.

## Pinned source and deployment evidence

| App | Exact audited commit | Successful verify/deploy run | Existing main navigation |
|---|---|---|---|
| [Finerra](https://github.com/ferianbagaskara/finerra/tree/a356582d49ddea1dd17283f8cca76e3dbef3ba94) | `a356582d49ddea1dd17283f8cca76e3dbef3ba94` | [51980248462](https://github.com/ferianbagaskara/finerra/actions/runs/51980248462): 128 tests / 17 files; browser regressions and CSP | Four actual destinations, finance-specific |
| [Gimerra](https://github.com/ferianbagaskara/gimerra/tree/e7360647e775805477399259d524368b48985f94) | `e7360647e775805477399259d524368b48985f94` | [51988795823](https://github.com/ferianbagaskara/gimerra/actions/runs/51988795823): 53 tests / 3 files; 172 browser checks | Three actual destinations, game-specific |
| [Filmerra](https://github.com/ferianbagaskara/filmerra/tree/c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2) | `c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2` | [51980711725](https://github.com/ferianbagaskara/filmerra/actions/runs/51980711725): 134 tests / 10 files, 49 fixture checks, 11 browser scripts | Four actual destinations, film/series-specific |

Source audit and CI results are pinned above. The earlier 26 December deployed parity audit used synthetic browser profiles and exact public asset responses where direct Chromium networking was blocked. It observed the shared desktop shell and corrected navigation/refresh/pointer patterns on then-deployed builds. It is historical, not an independent pixel audit of every current commit. A separate current deployment geometry audit (below) used TLS-fetched public assets rendered into fresh synthetic Chromium profiles; do not treat CI success as proof of all design-system checks. The latest Filmerra security deployment was separately smoke-tested against exact deployed assets in isolated Chromium on 27 December local time.

## Current deployed geometry check (28 December 2026)

The independent audit rendered exact currently served HTTPS asset responses in isolated Chromium contexts at the original app origin, using same-origin routing because direct browser HTTPS was unavailable. Service workers were blocked; public synthetic example libraries were opened. No page errors, clean tab URLs and no page overflow were observed. This is measured browser layout on the public build bytes, not an existing real-user/PWA session.

| Viewport / measure | Finerra | Gimerra | Filmerra |
|---|---:|---:|---:|
| 1440×900 inner content frame | 1200px | 1200px | 1200px |
| Desktop frame padding top/horizontal | 8/24px | 8/24px | 8/24px |
| Desktop header / nav dock / active item | 82/50/40px | 82/50/40px | 82/50/40px |
| Desktop nav text | 14px | 14px | 14px |
| 390×844 and 320×568 header / main gutter | 76/16px | 76/16px | 76/16px |
| Compact dock / active item | 64/50px | 62/48px | 62/48px |
| Compact dock width (390 / 320) | 358/288px | 260/260px | 358/288px |
| Compact nav text | 11px | 11px | 11px |

The new fixed compact label token is 12px for legibility; the current 11px shared implementation is a measured difference to review, not dynamic shrinking. Gimerra and Filmerra had a 20px semantic overview heading; Finerra's overview sample did not expose an h1 in the DOM audit, although the pinned OverviewPage source uses a semantic h1 at L150; investigate that observed/source discrepancy rather than assuming a missing heading. The outer header element itself spanned 1440px in Finerra/Filmerra and 1200px in Gimerra; all content frames were aligned. Native OS picker, installed PWA, physical mobile, real-user data, actual browser zoom and screen-reader tests were not part of this measurement.

## Source-derived alignment and divergences

| Contract | Finerra | Gimerra | Filmerra |
|---|---|---|---|
| Frame / header | 1200 box, 16→24 gutters at 960, min 76→82 header | 1200, gutters change at 768; header 76→82 at 1024 | 1200, 16→24 / 76→82 at 960 |
| Desktop dock | 50/40, 14px nav | 50/40, 14px nav | 50/40 |
| Compact dock | 64px overall, 50px items, max-width cap | Fits contents; min 78px width per item | 62px overall, 48px items |
| Welcome | Centered 560; padding 20/32 | 560, top-biased; padding 16/24 | Centered 560, shared gate styling |
| KPI | Desktop min 156, padding 16/20; amount sizes adapt 20/24/30 for fit; some gap 12 | Min 156 all widths, 24→30, gap16, padding16/20 | Min138 compact/156 desktop; 24→30, padding16/20 |
| Standard editor | 560 center; 90vh max; larger desktop radius from 768 | 560 center desktop, bottom sheet mobile; 92vh max | 560 standard, 448 confirmation; centered with viewport inset |
| View preference | App-scoped local storage | App-scoped local storage | Guarded per-tab session storage, recognized legacy fragment normalization |
| Theme / accent | Shared neutrals + marigold | Shared neutrals + coral | Shared neutrals + lavender; stronger light muted text and boundary tokens |

Most prior shell geometry is aligned; differences are **review items**, not a mandate to change the apps. Fit-based transition widths can differ naturally. Gimerra's gutter/radius transition and welcome alignment, Finerra's mobile dock/gaps/welcome padding, and standard mobile dialog treatment are candidates for gradual parity review. Long financial amounts, different numbers of cards, a task-specific bulk editor or a deliberately documented drawer may justify exceptions. Explicit More/sidebar behavior is a new reusable growth contract, not a claim that current small apps already need those patterns.

Across their CSS the light canvas/surface/hairline and dark canvas/surface/elevated/hairline/ink broadly match. Erra adds named subtle, meaningful-control-border, semantic, focus and neutral-active roles and validates their default contrast pairs. Do not copy a low-contrast decorative border as a necessary input boundary. This standard requires reduced-motion support and actual keyboard validation; source presence/absence alone is not certification.

## Source references (immutable)

| App | Evidence |
|---|---|
| Finerra | [AppShell L67–86](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/components/AppShell.tsx#L67-L86), [main/mobile dock L140–162](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/components/AppShell.tsx#L140-L162), [gate L258–265](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/components/ConnectionGate.tsx#L258-L265), [overview L148–175](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/pages/OverviewPage.tsx#L148-L175), [account dialog L227–241](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/components/AccountModal.tsx#L227-L241), [theme CSS](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/styles/index.css), [session](https://github.com/ferianbagaskara/finerra/blob/a356582d49ddea1dd17283f8cca76e3dbef3ba94/src/lib/session.ts) |
| Gimerra | [App header L502–517](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/App.tsx#L502-L517), [main/mobile L663–715](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/App.tsx#L663-L715), [welcome L48–54](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/components/WelcomeScreen.tsx#L48-L54), [overview L117–126](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/components/views/OverviewView.tsx#L117-L126), [game dialog L319–326](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/components/modals/GameFormModal.tsx#L319-L326), [theme CSS](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/styles/index.css), [store](https://github.com/ferianbagaskara/gimerra/blob/e7360647e775805477399259d524368b48985f94/src/hooks/useGimerraStore.ts) |
| Filmerra | [shell/layout CSS L22–100](https://github.com/ferianbagaskara/filmerra/blob/c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2/src/styles/index.css#L22-L100), [header & gate L262–314](https://github.com/ferianbagaskara/filmerra/blob/c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2/src/styles/index.css#L262-L314), [editor CSS](https://github.com/ferianbagaskara/filmerra/blob/c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2/src/styles/editor.css), [view state L12–43](https://github.com/ferianbagaskara/filmerra/blob/c2ab1fb270d0dd0c85861ac6bdd74a5243f24be2/src/pages/views.ts#L12-L43) |

## Standard verification

The new design-system repository's [token validator](../scripts/check.mjs) is independent of app code; the interactive [specimen](../examples/index.html) exercises the contract with synthetic UI. Its results are not evidence that all existing apps already match. **Standard validation completed on 28 December 2026:**
- `node scripts/check.mjs` passed 457 assertions, 70 unique CSS token names, 63 local links, 133 token references, deterministic generated CSS and JavaScript syntax. Default tested minimum contrast ratios: normal/semantic text **4.72:1**, meaningful control/focus/active **3.26:1**, accent ink **6.94:1**. These are default token pairs, not all possible component color combinations.
- Negative checks on an isolated temporary copy proved that stale generated CSS, unapproved geometry drift, a broken link, insufficient muted-text contrast and an undefined example CSS variable fail validation; the restored copy passed.
- Optional `node scripts/check-specimen.mjs` (local Playwright/Chromium) passed **71 measured configurations**, zero recorded layout issues or browser errors, no external requests. It opened the actual local file entry, confirmed locally loaded Plus Jakarta Sans; 60 width/theme/destination combinations (1440/1200/960/768/390/320 × light/dark × 3/4/5/8/long labels), four grouped-sidebar/adaptive layouts, three accent variants, three short viewports (320×480, 390×568, 720×450), one coarse-pointer context. Desktop 1440 first KPI y128/h156 and true centered dock were measured. At this historical v1.0 audit, five short destinations fit; this does not describe the current four-item bar policy in [navigation](navigation.md). Long/overflow modes preserve labels and current More context. More opening bounds, Escape/focus, actual example JSON download, temporary row/reset, mobile input16 and centered desktop dialog560 passed. Screenshots were manually inspected; reproducible outputs are in ignored `.local/specimen-qa/`.
- The first browser regression found clipped long labels at 768/960 and mobile More clipping at 320; both were corrected by measuring against actual capped dock width and anchoring the panel above a centered dock. Final checks passed.
- Not verified: native physical device, actual browser zoom, screen-reader behavior, installed PWA, OS native file picker or app-specific data flows by this specimen. CI checks the contract without browser or npm dependencies; each app still requires its own QA. No app repository was changed.

Future app adoption requires [QA](qa-checklist.md) against the actual app and documented exceptions.
