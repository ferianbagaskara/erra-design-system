# Shared interaction patterns · v1.1.0

These additive patterns implement the [design contract](../DESIGN.md) with the unchanged v1.0 token set. They apply to supported features, not to the domain, schema or storage engine of another app. The [interactive fixture](../examples/patterns.html) uses synthetic, in-memory state only.

## Welcome

- Keep the app's own compact wordmark/mark and Settings in the common header. A welcome screen has no main destination dock and no second giant logo.
- Center a surface card in the remaining viewport when it fits; otherwise start below the header and let the document scroll. Use maximum width 560px, border-box sizing, a structural 1px border, no shadow, radius 24/16px and padding 20/16px. Outer padding is 32px desktop / 24px compact, horizontal gutters 24/16px. The welcome-specific switch is `60rem`; do not reuse it blindly for application navigation.
- Left-align heading 20/26px, semibold, tracking −0.025em; subtitle 14/21px with 8px gap. Actions start 20px later and stack with 8px gaps. Use minimum height 40px desktop / 44px compact and coarse pointer; allow labels to wrap. Icons are 16px, inherit label color and have accessible text.
- Show **Open existing file** and **Create new file** as separate first-class actions. Opening is normally the brand primary; create is neutral secondary. A safety/recovery state may use a neutral opening action rather than competing with the recovery warning. Only supported actions are enabled, with an adjacent explanation otherwise.
- **Try demo**, when present, has a neutral button and a small explanation after a structural divider, 20px top margin and 16px top padding. It is clearly read-only or explicitly temporary according to the actual app.
- After a structural divider (20px top margin, 16px top padding), use a muted 16px storage icon alongside two 12/18px privacy lines with 4px between paragraphs. Explain ownership succinctly: the JSON file is authoritative; there is no automatic device sync; browser storage is recovery only. Do not advertise an editable browser-copy mode in file-only apps.
- Recovery is a separate labelled elevated-surface section (20px top margin, 16px radius and padding, structural border, heading 16/22px, body 14/21px). Preserve its warning/confirmation order and actual saved-copy identity. Long filenames wrap. Creating a new file must not silently overwrite retained recovery or a nonempty file. No common visual contract may weaken app-specific recovery checks.
- Currency choice, example downloads and different recovery information may change card height. Equal width/rhythm does **not** mean forced equal height or identical product content.

## Border roles

| Role | Treatment |
|---|---|
| Structural card, dock, popover, dialog, framed table, section separator | 1px `--erra-color-border` |
| Interactive utility, file control, settings, input, select, secondary/Edit action | 1px `--erra-color-control-border` |
| Filled primary, selected neutral navigation, individual navigation/menu rows, quiet close/text actions | No extra outline or border; preserve real hover/disabled affordance |
| Keyboard focus | Separate 2px `--erra-color-focus`, offset 2px; never remove it to fix a mouse-only ring |

A structural border is not a substitute for an interactive boundary. A focus ring is not an always-visible decorative outer line. Selected navigation uses `active` / `active-ink`, never brand accent. Disabled controls are genuinely unavailable, not merely faded.

### Native select presentation

Keep a real labelled native `<select>` with its own option popup, keyboard/touch behavior and form semantics. For framed Erra controls only, `appearance: none` removes browser-specific bevel/gray chrome so the control border, radius and theme surface actually paint (the same computed colors alone do not guarantee the same WebKit appearance). Pair it with a decorative `aria-hidden` / non-focusable, pointer-transparent 16px chevron using `currentColor`; reserve at least 32px inline-end space and widen/reflow the field for the longest supported label. In forced-colors mode restore `appearance: auto`, hide the custom chevron and restore normal end padding so the system indicator remains visible. Do not replace the native popup with a scripted menu merely for visual parity. See the [shared reference CSS](../examples/select-control.css).

## Inline editing

The Enter/blur auto-save matrix below applies only to an intentionally seamless **single-field editor**, such as Gimerra’s inline price. Finerra’s financial snapshot, bulk balance and account forms keep their explicit Save/Cancel review step and validation. Never introduce silent financial auto-save or change a multi-field approval boundary to obtain visual parity.

One presentation of a record is mounted at a time. Responsive table/card changes preserve the actual draft, active field and focus without duplicate editors or duplicate saves.

| Event | Required outcome |
|---|---|
| Click/keyboard activate display value | Show a labelled field with the full existing value; do not round away imported precision |
| Status/store/rating select | Show complete label including the longest supported value; persist through the existing validated save path |
| Enter on valid changed amount | Commit once, retain focus only if the user has not moved to another control, and show saving until actual completion |
| Blur on valid changed amount | Same single commit as Enter; Enter followed by blur must not double-write |
| Escape | Restore original value with no mutation, revision increment or success toast |
| Unchanged value | No write or revision change |
| Invalid/blank value | Keep it correctable, show a clear field error, do not silently coerce to zero |
| Failed/conflicting save | Keep the error and recovery route visible; never show success or silently restore a stale record |

For seamless numeric editing, use the displayed value itself as the entry point. Avoid a redundant pencil and permanent instructional paragraph in each cell. Keep the accessible field name and contextual currency/unit. A displayed zero and unknown value must retain the app's actual schema meaning. Generic pattern code must not invent finance precision or acceptable number formats.

Desktop table controls may use a 32px compact height only where comfortably usable; touch controls remain at least 44px. Never shrink or clip a status/store value to preserve a column width. Use fit-aware widths or reflow with labels; scope any genuinely two-dimensional overflow to the table, not the document.

## File feedback and safety

For file-only apps, a browser recovery copy is not a linked file and is not evidence that another device has current data.

| State | What the interface may claim |
|---|---|
| Linked, verified persisted | Saved to file, with the real filename |
| Valid changed draft / write pending | Saving or Unsaved changes; disable unsafe concurrent operations |
| Permission denied / write or verification failure | Not saved, with actionable retry/reopen/backup; preserve recovery |
| Changed underlying file / stale tab | Conflict; stop automatic overwrite and offer deliberate recovery |
| Browser recovery only | Recovery available; reopen/save a real file before resuming edits |
| Demo / unsupported browser | Explicit read-only/temporary limitation, not a working-file badge |

Success follows confirmed persistence/readback according to the app's existing safeguards. Switching, importing or replacing data validates the candidate before replacing the active state. Cancel preserves current data. Retain previous recoverable content when needed. Never clear origin-wide storage.

Transfer the latest JSON to continue on another device, or wait for an independently configured cloud-sync provider to finish. Separate browser tabs/profiles are not synchronized sessions. A verified local write does not prove an external provider has uploaded it.

## AI review, where supported

Use **Start new export** / **Resume export**, a clear current-export identity, a prompt plus JSON, then import → validate → preview → explicit approval. Closing the dialog or restarting may resume only a still-current pending export. Starting a new export supersedes the previous one. An outdated, mismatched or changed-library response is rejected with a precise reason, not a generic malformed-JSON message.

Only the app's eligible blank fields can be proposed. Existing user data, non-eligible fields and identities remain untouched. Validate again at apply time, including concurrent changes. AI suggestions are proposals, not automatic writes. A temporary/failed metadata-storage mode is disclosed and must not claim durable approval safety. Do not add AI to Finerra merely for parity.

## Acceptance

Run the [pattern regression runner](../examples/README.md) and each app's real data-path tests. Inspect full labels, 320px/short viewport scroll, enlarged fonts, dark mode, keyboard focus, touch targets, invalid input, no-op, Enter+blur, Escape and async save failure. A specimen pass is not certification of file operations or AI in production apps.
