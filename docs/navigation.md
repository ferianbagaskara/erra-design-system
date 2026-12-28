# Adaptive navigation

Erra shares the navigation grammar, not a mandatory number or name of destinations. A product can grow without redesigning every screen. See [tokens](../tokens.json) and [design contract](../DESIGN.md).

## Choose a pattern

| Pattern | Use it when |
|---|---|
| No primary dock | Only one primary destination; header utilities remain real utilities. |
| Centered desktop pill | 2–5 short primary peer destinations, no meaningful hierarchy, enough measured horizontal space. |
| Centered pill + More | A shallow app has more than five destinations, or natural labels no longer fit. Keep priority destinations visible. |
| Sidebar (desktop) | Persistent navigation is genuinely valuable: multiple related groups, nested destinations or repeated cross-workspace movement. A long flat list alone is not a reason. |
| Floating mobile dock | Compact shell: up to four total items, including More when other destinations remain. A complex app may put groups in a More panel/drawer, not a miniature desktop sidebar. |

A small app such as Gimerra need not add a fourth destination. Finerra and Filmerra may keep their four actual tabs. Do not invent or rename business destinations for symmetry.

## Fit rule for centered navigation

Header structure: shared frame, natural brand width on the left, dock at actual center, natural utilities width on the right. Include padding, border, icon, text, gaps and the real loaded font/localized labels. Reserve the header outer gap on **both** sides. In a symmetric inner width `W`, with brand width `L`, utilities width `R` and outer gap `G`:

```text
centered slot = W - 2 × (max(L, R) + G)
natural dock width = 2 × (padding + border)
                   + sum(natural item widths) + sum(item gaps)
```

1. Order destinations by stable product priority, not current selection.
2. If all peer destinations (at most five) fit, show them.
3. Otherwise reserve More's natural width; show the largest priority prefix that fits, at most four direct plus More. Keep at least two direct destinations on a desktop pill where two exist. Move the rest into More. Never duplicate destinations.
4. If the centered pill cannot fit its useful minimum, switch to compact shell. Collapse *secondary utility text* into a labelled icon if needed; do not hide an important state or action. Do not shrink navigation fonts, overlap brand/utilities, cut labels, or create a horizontal-scrolling primary dock.
5. Reevaluate after resize, zoom, locale changes, utility/status changes and fonts loading. Use a stable measured layout without oscillation; avoid reading hidden zero-width items. The same viewport can validly trigger different patterns for different apps.

The exact number of visible items may change with space. Keep a stable order. If the active destination overflows, highlight More with the neutral active treatment and expose the exact active destination in its accessible label and the expanded list. Do not reshuffle priority destinations just because a secondary tab is active. Restore focus to a valid equivalent (More or a direct item) when a resize hides the focused control.

## Desktop hierarchy

Sidebar is an intentional, documented layout variant. It occupies space inside the same maximum content frame, retains shared tokens and header utility grouping, uses meaningful section labels, and exposes current/expanded states. A desktop sidebar may be persistent or explicitly collapsible, but collapsed icon navigation still needs names. Do not mount both primary navs as focusable duplicates. On compact layouts, switch to prioritized direct destinations plus More and expose all groups in a keyboard-operable disclosure, sheet or dialog.

## Mobile dock and More

- Float inside the compact 16px content gutter, offset 12px plus the bottom safe-area inset; inset left/right as needed for device safe areas. A shorter three-item dock can center naturally.
- Use the fixed 12px compact label role (never dynamically shrink it), and the 62px dock (48px actions + 6px padding each + 1px border each). Preserve at least 44×44px touch targets. The dock can grow for accessibility; labels never shrink. Icons are above labels. Each direct item has a visible label; More is a real labelled control.
- Up to four total items, including More if required (three direct + More). Measure actual labels at their target widths; reduce direct count before clipping/truncating text. All destinations remain reachable. Reserve enough bottom scroll clearance for dock height, offset, safe area and focus outline, including when the on-screen keyboard changes available height.
- More opens upward or in a viewport-safe accessible panel. It is not settings, file storage, search or account actions. The primary nav and utility menus remain separate. If using a dialog, trap focus and restore it on close; for a disclosure use ordinary semantic links/buttons and normal Tab progression rather than unsupported `role="menu"`.
- Close on Escape, outside interaction when appropriate, or destination selection. Restore focus to the invoker or newly selected destination. Keep target visible above the dock; don't force a page reload.

## State and accessibility

Use one labelled `nav` for primary destinations; semantic links for real routes, buttons for local state-based destinations. One current destination uses `aria-current="page"`. More controls its disclosed list (`aria-expanded`, `aria-controls`). In a collapsed More whose selected destination is hidden, give More an accessible current-destination name; when expanded, mark the actual current item. Menus/popovers must fit the viewport, support keyboard, and not overlap another open menu. Active fill is neutral, not the app accent. Preserve focus visibility, hover feedback, reduced motion and clear disabled state.

For state-driven local apps, keep the selected view in guarded, app-scoped session preference with clean base URL where appropriate. For actual route architectures, use meaningful routes/history/deep links. Do not sacrifice useful browser Back or bookmarked destinations to impose clean URLs. No navigation operation silently changes, clears, or saves a document.

## Verify

The [QA checklist](qa-checklist.md) covers natural fit, long/localized labels, 320px through 1440px, coarse pointer, zoom, keyboard, More current state and safe-area clearance. The [specimen](../examples/index.html) demonstrates compact and complex modes, not product-wide implementation code.
