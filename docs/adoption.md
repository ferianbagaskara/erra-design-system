# Adoption, overrides and versioning

Erra is independent of runtime frameworks. This repository does not publish or install an npm package. Adopting apps bundle a pinned generated CSS file and implement their own accessible components and data behavior.

## New app

1. Copy the reviewed `tokens.css` from an exact Erra commit/release into the app, not a floating remote URL. Set the root theme and brand. Record the Erra version and commit in the app's `DESIGN.md`.
2. Use the shared layout, typography, semantic colors, controls and [adaptive navigation](navigation.md). Define the new app's actual content, workflows and unique logo/accent separately in its product spec.
3. Map to existing styling machinery (plain CSS, CSS modules, Tailwind or other local system). Bundle Plus Jakarta Sans locally; do not add network requests for tokens or fonts.
4. Implement meaningful component states and real accessibility; run [QA](qa-checklist.md) at the actual production base path.

## Existing app migration

1. Read the app's own PRD, DESIGN, agent instructions and storage/upgrade rules. Capture current screenshots and behavior with synthetic data; compare to [baseline validation](baseline-validation.md).
2. Pin this revision, add a local tokens file or explicit alias mapping, and keep current domain/schema/storage/recovery behavior. Introduce theme/typography/boundaries first, then shell/navigation, cards/controls, forms/tables/feedback. Each slice must be usable and tested.
3. Avoid renaming features, copying another app's workflow, changing persistent file formats or replacing safe existing interactions for neatness. Keep existing bookmarks and browser-session data.
4. Validate actual app screens and use a migration/upgrade regression for changes that touch startup or persisted preferences. Record deviations and evidence; no retroactive claim of full conformance merely from adoption of tokens.

## Token mapping example

```css
/* Imported once in the local app stylesheet. */
@import "./erra/tokens.css";

:root {
  --app-canvas: var(--erra-color-canvas);
  --app-card: var(--erra-color-surface);
  --app-text: var(--erra-color-ink);
  --app-accent: var(--erra-accent);
  --app-container: var(--erra-layout-max-width);
}
```

```html
<html lang="en" data-theme="dark" data-brand="filmerra">
```

Use root theme/brand attributes without replacing actual app names. In a future app, choose a distinct accent and accessible ink in its local brand scope, leaving neutral/semantic tokens untouched. Submit a standard update when a new brand is part of the family.

Use aliases to preserve the app's CSS vocabulary. Generated CSS is output, never an independently edited source. For local overrides, apply an app-specific CSS property or scoped alias after tokens, not changes to the copied generated file.

## Exceptions

Required contracts: meaningful accessibility and keyboard use; neutral active navigation; truthful status/recovery; verified accent/semantic contrast; no label shrinking or overlap; app-specific workflow preservation. A justified exception may adapt geometry, density or navigation pattern for actual content, user needs or legitimate route/hierarchy requirements (finance amount fit, two-column mobile metrics or a task-specific drawer, for example). Never use "similar enough" or aesthetic preference alone to override accessibility or data safety.

Record each exception in the app's design doc:

| Field | Example |
|---|---|
| Erra reference | v1.0.0 + reviewed commit |
| Token or pattern | Dialog: standard center 560px |
| Exception and scope | Bulk update uses a dedicated wider drawer |
| Why | Dense task-specific fields need continuous review |
| Evidence | 320/390/1440, keyboard and both themes verified |
| Owner/review | Named reviewer or owner, date and revisit trigger |

A deliberate exception is not a conformance failure; undocumented drift is. Don't alter this standard just to legitimize one accidental inconsistency.

## Versioning

[standard.json](../standard.json) versions the pattern specification independently from `tokens.json`. The additive v1.1.0 candidate keeps tokenVersion 1.0.0 and preserves both token files byte-for-byte, so existing copied tokens remain valid. New patterns require explicit app adoption and tests; the version does not certify production apps. The authoritative `standard.json` navigation policy caps both horizontal bars at four including More. The historical v1.0 desktop maximum of five remains a deprecated compatibility ceiling only; do not bind the visible count to that token. Existing apps already within the cap and measured fit need no token/vendor change.


Use semantic versions: major = incompatible contract or token changes; minor = additive tokens or patterns with prior behavior retained; patch = clarification/fix that preserves adoption contract (a changed visual value with material migration impact belongs in a reviewed major/minor as appropriate). In a token change, update [tokens.json](../tokens.json), regenerate [tokens.css](../tokens.css), update affected normative docs and [CHANGELOG](../CHANGELOG.md), run checks, review implications across each app. A breaking change includes migration notes. App repositories adopt a reviewed revision explicitly; no floating dependency or automatic cross-app deploy.

The standard's baseline is frozen to source commits for reproducibility. Refresh that [report](baseline-validation.md) when a new audit is conducted; distinguish measured deployed behavior from source estimates. App parity is assessed by evidence, not by a version number.

## Portable deployment and safe startup changes

For the current three static file apps, agree on a portable asset-base strategy and verify the same build at the domain root and its repository subpath. Relative asset references are one implementation; the shared visual contract does not require a framework. Test actual HTML, JavaScript, CSS, fonts, icons and any applicable public paths, not just a successful build. Keep strict content security policy and truthful file state unchanged. For the three current file-only apps, require an explicit Open/Create choice on clean startup and refresh; normal menu navigation does not close the active file. Test old remembered handles and multi-tab isolation without deleting underlying data.

The current apps are standardizing on a browser-hosted website without a PWA layer. A service worker is not required for Erra conformance. Retiring an existing PWA needs an app-specific, tested transition for old controlled clients and installed copies: remove only that app's worker/cache resources, preserve JSON files, browser recovery, preferences and sibling apps, and state that offline startup is no longer guaranteed. Do not generalize cache cleanup into origin-wide storage deletion.

Do not combine a base-path change with an unapproved domain cutover. Before assigning a live custom domain, export any browser-only rescue from the old origin and retain verified disk JSON and a separate backup. Test transfer/reopen on the new origin. Existing apps' domain, schema and storage compatibility checks remain authoritative.
