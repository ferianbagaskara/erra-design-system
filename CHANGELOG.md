# Changelog

## Unpublished onboarding/accessibility follow-up to 1.1.0

- Clarify supported file setup, unsupported/recovery copy, accessible utility disclosures, landmark/focus and save/error feedback contracts.
- Align the synthetic reference with ordinary disclosure Tab order, meaningful demo-entry focus, clearly separated status/alert and label-in-name. Add regression assertions without a new runtime dependency.
- This is a separate local candidate based on the reviewed v1.1 head; it does not change token bytes or imply that the open v1.1 PR is merged.

## 1.1.0 · review candidate

- Added welcome/recovery, border-role, inline-editing, file-feedback, native-select presentation and optional AI-review contracts.
- Added a synthetic interaction fixture and measured visual/interaction regressions, included in PR CI.
- Documented low-churn repository layout, clearer README navigation and explicit version/license limitations.
- Preserved tokens.json and tokens.css byte-for-byte at token contract v1.0.0; no runtime dependency or automatic app migration.
- This candidate is not tagged or published.

## 1.0.0

- Established the shared Erra visual and interaction contract, canonical tokens and generated CSS.
- Defined fit-based centered navigation, More overflow, intentional desktop sidebar and compact bottom dock.
- Added component, accessibility, adoption, exception and release QA contracts; baseline report for Finerra, Gimerra and Filmerra.
- Added a local interactive reference specimen and a zero-dependency reproducibility/contract check.
