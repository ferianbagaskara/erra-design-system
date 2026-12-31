# Erra design contract · v1.1.0

Erra is the shared **UI/UX signature**, not a shared product specification. Use it for every new Erra app and gradual adoption in existing ones. The additive pattern specification is v1.1.0; the token contract remains v1.0.0 unchanged. Numeric/color values in [tokens.json](tokens.json) are canonical; [tokens.css](tokens.css) is generated from them. Component behavior is defined here and in the [component](docs/components.md) [interaction-pattern](docs/patterns.md) and [navigation](docs/navigation.md) contracts. See [adoption](docs/adoption.md) for intentional exceptions.

## 1. Design intent

Soft modern consumer: quiet, clear, approachable, data-first. Shared typographic hierarchy, generous but purposeful spacing, neutral surfaces, predictable interactions and one restrained accent. Roughly 90% neutral, 8% semantic and 2% accent is a **visual heuristic**, not a pixel quota.

No gratuitous gradients, glass effects, excessive shadows, decorative badges, redundant labels, promotional copy, fake controls, invented statistics or generic hero sections. Every surface, icon and color earns its place. Use whitespace and content alignment rather than decoration. Prefer actual useful content and honest empty states over filler.

## 2. What is shared and what is unique

| Shared contract | App identity and product decisions |
|---|---|
| Typography, surfaces, contrast, spacing, control sizes and geometry | Name, wordmark, logo, accent, tone and terminology |
| Shell, adaptive navigation, header utilities, feedback and keyboard interactions | Real destinations, hierarchy, actions and permissions |
| Cards, forms, tables, filtering, dialogs and empty/error states | Metrics, data schema, business rules, chart kinds and workflows |
| Responsive behavior, accessibility, recovery and release QA | Data storage implementation and app-specific capabilities |

Use Finerra marigold, Gimerra coral and Filmerra lavender from the brand tokens. Future apps choose their own accent; check readable ink on that accent. Save/error/warning/info colors are semantic, never brand accents. Active navigation is a neutral fill in both themes. Accent is primarily for a high-value action, never every icon or every card.

## 3. Layout and typography

| Area | Desktop baseline | Compact/mobile baseline |
|---|---:|---:|
| Content frame (border-box, including gutters) | 1200px maximum, 24px gutter | 16px gutter |
| Airy header | 82px | 76px |
| Centered nav dock / item | 50px / 40px | Floating 62px dock / 48px item |
| Action/control | 40px | At least 44px touch target |
| Section/grid gap | 16px | 16px |
| Card radius / inside padding | 24px / 20px | 16px / 16px |
| Overview KPI height | 156px minimum | Fit actual content |
| KPI figure | 30px | 24px |
| Welcome/standard dialog | 560px maximum | Fit viewport with gutters/safe area |
| Input radius | 12px | 12px |

The desktop/mobile distinction follows available space and interaction affordances, not device names. Use the tokens, not an outer 1200px content box plus padding. Align the header and content to the same frame. The ordinary desktop header, compact 26px heading line and 12px heading gap place the first content at y≈128px in a clean specimen; an actual alert or additional necessary content can push it lower. Never enforce fixed height if text wraps, data grows or the user zooms. Do not squeeze labels or clip useful content to preserve a mockup.

Use Plus Jakarta Sans bundled locally, weights 400/500/600/700, sans-serif fallback; no CDN font loading. Use tabular and lining numerals for aligned figures.

| Role | Baseline |
|---|---:|
| Page heading | 20px / 600, line 26px |
| Section heading | 16px / 600 |
| Body, desktop navigation, form label | 14px |
| Compact bottom-dock labels | 12px (fixed role, not responsive type shrinking) |
| Metadata | 12px |
| Mobile text inputs | ≥16px (avoid mobile focus zoom) |

Use one clear page heading, then semantic heading levels. Keep the visual scale calm. For amounts that genuinely cannot fit, prefer reflow/column changes and meaningful currency formatting. A documented, readable number-only sizing exception is acceptable; navigation labels never shrink to fit.

## 4. Theme and semantic color

Use the light and dark palettes in [tokens.json](tokens.json). Light canvas #F6F7F9, surface white; dark canvas #0F1115, surface #171A21, elevated #1E222B. Text/foreground and surfaces are paired in the token checker. Decorative hairlines are intentionally subtle; do **not** use them as the only visible boundary of interactive controls. Use the stronger control-border token when a boundary is necessary.

Default to the user's OS preference for a new visitor, permit explicit light/dark choice, retain it safely, and set the actual document color-scheme. Use restrained semantic colors for status, error, warning, information and success; always pair them with text or icon/shape cues. Test the actual foreground/background pair (including tinted custom surfaces, charts and focus). Normal text requires at least 4.5:1; meaningful non-text control boundaries and focus indicators at least 3:1 against adjacent colors. Disabled state is clearly distinct and truly unavailable; don't use low-contrast muted colors for ordinary text.

## 5. Shell and navigation

Use an airy, normally non-sticky header, brand at left, genuinely centered navigation when it fits, utilities at right. Group settings, file status and page actions separately from top-level destinations. Never tuck settings or file operations into `More` merely because the nav is crowded. Use clear accessible names on icon-only actions and honest status labels.

Both the desktop header bar and mobile bottom bar show at most four visible items including More. One to four natural peer destinations may show in full when they fit; five or more require at most three stable primary destinations plus More. If space is insufficient, move further destinations into More rather than shrinking labels. A genuinely grouped dedicated sidebar is a separate documented pattern; its mobile-bar fallback follows the same four-item cap. The [navigation contract](docs/navigation.md) gives the fit algorithm, menu behavior, focus, active-state and safe-area rules.

## 6. Interaction and recovery

Use semantic elements, visible focus, accessible labels, a pointer cursor on actionable controls when hovering, and keyboard routes for every interaction. Preserve focus through overlays and navigation. Provide reduced-motion support. Avoid unlabelled icon-only controls at any width.

Open menus/dialogs by explicit action; close on Escape and restore focus. Disable unavailable actions rather than pretending they work. Keep transient UI preference separate from personal data. For local-first file apps, show the real active copy and save state in the application. Ordinary welcome has only Open existing file, Create new file and Try demo; genuine legacy-data rescue is a separate exceptional view, not another regular welcome action. Follow the [welcome and rescue contract](docs/patterns.md#welcome). In the three file-only apps, clean launch, browser refresh and a completed close/switch return to welcome without automatically opening a remembered file; normal in-session navigation retains the active file. Preserve unsaved data through exceptional rescue. Other app models may restore a validated session and selected view where appropriate; no session transition silently discards data. Clean tab URLs are preferred for simple local apps; legitimate deep linking or route-based complex apps may differ. Always preserve valid existing bookmarks and data-safe upgrades. No app-wide destructive resets, origin-wide storage deletion or forced reload to repair a visual problem.

## 7. Release

Adopt existing app functionality unchanged. Run the actual browser [QA checklist](docs/qa-checklist.md), not just the repository token validator. Reference [baseline validation](docs/baseline-validation.md) for what is currently established and what still differs. Document intentional exceptions; update the canonical standard only through a reviewed revision.
