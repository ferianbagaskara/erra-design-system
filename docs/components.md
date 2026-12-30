# Component contracts

Use the [design contract](../DESIGN.md) and [canonical tokens](../tokens.json), translating them into the app's actual framework. A component library is not required. These are patterns and state requirements, not permission to copy business features between apps.

## Header, brand and settings

Single compact wordmark with a unique app mark at the 24px mark size and calm semibold name. Use the 82/76px baseline and aligned content frame. The primary nav follows [adaptive navigation](navigation.md); header utilities are separate. Icon-only settings has a visible affordance, accessible name, standard target and focus indicator. Its popover shows actual options (e.g. appearance, app-specific language/currency only when supported). Respect OS theme until explicit selection; retain app-scoped preference without relying on storage access for startup.

## Buttons and fields

- Primary: reserved for the next valuable action. Use brand accent with tested accent-ink, 40px desktop / ≥44px touch, radius token or pill when appropriate. Secondary: neutral surface with meaningful boundary when needed. Text-only: quiet but readable and unmistakably actionable. Danger: semantic danger and explicit wording, not just a red icon.
- Every actionable control has hover, visible focus, active and genuinely disabled states. Use `button` for actions, anchors for navigation, semantic labels and `type="button"` in forms when needed. Icon + text only when the icon adds recognition. Never create a disabled-looking working button or unlabelled click handler.
- Forms use actual `label` associations, input radius, common heights, logical order and 16px minimum mobile input text. Place related fields together, not in endlessly nested cards. Allow multiline content and wrap errors. Mark required fields; show field-level validation plus an accessible announcement when submission fails. Don't change values silently on validation errors.

## Cards, metrics and charts

Cards share neutral surfaces, subtle borders, 24/16px radius, 20/16px interior padding and 16px gap. Use headings, aligned tabular data and useful metadata rather than decorative icon boxes. Do not turn every heading or scalar into its own card. KPI row uses 156px minimum desktop height and 30px figure; mobile 24px, reflow to appropriate column count. Finance amounts, counts and units belong to their own domain. A missing value is unknown or not applicable, not zero. Label denominators, coverage, estimates and units honestly; no invented charts, numeric ratings or unlabeled status colors. Chart and metric meaning must survive color loss, enlargement and dark theme.

## Lists, records and table

Desktop uses semantic table headers/cells when tabular; actual button/link for an editable row title (not a non-semantic entire row with overridden role). Default desktop data cell padding 12px vertical / 16px horizontal; compact records may adapt to domain/action needs. Use alignments and soft dividers instead of row cards-within-cards. Right-align comparable numbers. Keep title/metadata closely grouped and long text readable. On narrow viewports reflow to labelled stacked rows or consciously scoped overflow for truly two-dimensional data, never whole-page overflow. Editing, filtering and sorting remain available by keyboard and touch. Preserve useful data rather than hiding all but titles.

## Search, filters and status

Use a clear search label, real selection controls, visible active filters and a reset action when applicable. Keep action and filter groups responsive and labelled. A status pill is compact and semantically colored only when it conveys actual state; pair status text with its dot/icon. Filter/selection state can use a neutral treatment. No decorative labels that duplicate the same content. A no-result state explains the filter and offers clear reset, distinct from an empty library or loading state.

## Welcome, file operations and feedback

See [v1.1 interaction patterns](patterns.md) for exact welcome geometry, role boundaries, file-only states and inline-editing behavior. The broader v1.0 local-first wording below also covers other app models; current file-only Erra apps use browser storage for recovery only.


Welcome is a centered 560px maximum card with a quiet, clear heading and real opening/creation/recovery actions where supported. No compulsory tutorial or fake file connection. Existing validated sessions reopen safely without welcome detours. File-backed apps distinguish Local draft, Saved to disk, Saving, Disk unsaved, conflict and error. A filename must be the real linked filename or a clearly identified backup/default name; never imply a link for a browser-only draft. Status uses semantic dots, not accent color. A compact utility menu may show filename and explicit backup, app-specific supported exchange tools, and close/switch; move advanced opening/recovery to a secondary accessible surface. Cancel/resume preserves current data; confirm destructive replacement. Never copy another app's AI/export feature merely for visual parity.

Display feedback as a brief status/toast for non-blocking success (after actual completion), inline error for actionable failures, or recovery panel for data risk. Keep error and recovery visible until resolved. Loading must not be a blank page, and skeleton/placeholder must not look like confirmed personal data.

## Dialogs and popovers

Use a standard 560px maximum dialog, comfortable internal spacing, labelled title/description, deliberate footer actions and a responsive safe-area-aware max-height. Scroll the content rather than clipping actions. Center on desktop; on mobile a centered floating dialog with viewport inset is the default. A bottom sheet/drawer is a documented exception for an appropriate flow, not the default modal replacement. Text inputs use 16px minimum on mobile.

Use a proven accessible dialog primitive or native equivalent; initial focus on appropriate field or heading, focus trapping for modal, Escape/cancel/close, focus restoration, explicit discard confirmation for unsaved edits. Popovers are anchored, constrained to viewport, dismissible on Escape and outside interaction; don't assign menu roles without implementing their keyboard model. No competing overlays, removed focus ring or scroll lock that hides focused elements.

## Evidence

See the [component specimen](../examples/index.html) for deterministic illustrative UI and the [QA checklist](qa-checklist.md) for actual browser tests. Match roles, states and geometry, not exactly the sample content.
