# Shared interaction patterns · v1.1.0

These additive patterns implement the [design contract](../DESIGN.md) with the unchanged v1.0 token set. They apply to supported features, not to the domain, schema or storage engine of another app. The [interactive fixture](../examples/patterns.html) uses synthetic, in-memory state only.

## Welcome

- Keep the app's own compact wordmark/mark and Settings in the common header. A welcome screen has no main destination dock and no second giant logo.
- Center a surface card in the remaining viewport when it fits; otherwise start below the header and let the document scroll. Use maximum width 560px, border-box sizing, a structural 1px border, no shadow, radius 24/16px and padding 20/16px. Outer padding is 32px desktop / 24px compact, horizontal gutters 24/16px. The welcome-specific switch is `60rem`; do not reuse it blindly for application navigation.
- Left-align heading 20/26px, semibold, tracking −0.025em; subtitle 14/21px with 8px gap. Actions start 20px later and stack with 8px gaps. Use minimum height 40px desktop / 44px compact and coarse pointer; allow labels to wrap. Icons are 16px, inherit label color and have accessible text.
- The ordinary welcome card has **exactly three** first-class actions in one stacked group, in this order: **Open existing file**, **Create new file**, **Try demo**. Opening is brand primary; create and demo are neutral secondary. The demo explanation follows the group with an 8px gap. Only supported actions are enabled, with an adjacent explanation otherwise.
- After a structural divider (20px top margin, 16px top padding), use a muted 16px storage icon alongside two 12/18px privacy lines with 4px between paragraphs. The common copy is “Your data stays in your JSON file. No account or automatic sync.” and “To continue on another device, transfer the latest file or wait for cloud sync to finish.”
- Ordinary welcome contains no Continue, Resume, recent-file list, recovery controls or sample-file downloads. Settings/theme controls remain in the header. The three-action policy is [machine-readable](../standard.json); it does not remove in-session safety actions or optional AI-export resume inside an opened library.
- Keep Finerra's currency choice where creation requires it; opening an existing file does not require choosing a currency. Equal width/rhythm does **not** mean forced equal height or identical product content.

### Explicit file entry and refresh

For the three current file-only Erra apps (Finerra, Gimerra and Filmerra), a clean fresh launch, a browser refresh and a completed Close / Switch file all lead to the ordinary three-action welcome. The next file is chosen explicitly through Open existing file or Create new file; no automatic connection, remembered-handle resume, permission prompt from a remembered handle, or cross-tab substitution. A previously authorized handle or clean saved journal does not change this rule. An unresolved-data preservation gate is the exception, not a resumed editing session.

Within an already opened session, normal menu navigation retains the selected file, without reopening it or returning to welcome. Each tab chooses its own file. Keep confirmed disk writes, unsaved or uncertain journal bytes and preferences intact. Retain applicable safeguards when a write is pending or a tab closes unexpectedly; do not treat refresh as permission to discard data. Optional AI-export resume still works after explicitly opening the current matching library; it does not automatically open that library. These startup rules are specific to file-only apps, not a blanket prohibition on other legitimate app session models or public route-based content.

### File setup copy and action order

Keep the product-specific heading/subtitle. Add one short instruction: **Open a saved JSON file or create a new empty file and choose its location.** No mandatory tour. The demo is read-only in the three applications; this reference is an explicitly temporary synthetic editing exercise. State that difference next to the action rather than implying demo changes are saved.

When access is unsupported, keep both disabled file actions visible and immediately associate the nearby explanation with them using `aria-describedby`: “Editing requires direct file access, such as Chrome or Edge on a computer. You can still try the read-only demo.” Keep the explanation readable even when the disabled controls are skipped by Tab. Use the app's existing localization; browser examples are not a guarantee for every device or version.

### Exceptional legacy-data rescue

Removing ordinary welcome recovery controls is a presentation change, not permission to delete or strand user data. A verified outstanding unsaved draft, failed-write copy, or legacy browser-only collection may require a **separate exceptional rescue view or blocking gate** before normal file selection. A routine clean journal, remembered filename, or old file handle alone is not a reason to show this gate.

- Explain the actual preserved copy and why it may differ from the saved file. Wrap long filenames. Do not imply it is current without verifying it.
- Offer **Download recovery JSON** or **Save recovery to new file** only when supported; use **Download original** when raw bytes cannot be parsed safely. In this synthetic reference the download is explicitly an example, not personal data.
- **Back to welcome** returns to the ordinary three actions without clearing, replacing or consuming the preserved bytes. Opening or creating another file must not overwrite that copy; retain it separately until an explicit, safe resolution. Do not hide a safety blocker by removing its controls.
- Rescue is export/save-as only, never Continue, editable browser-copy mode, or automatic stale-data resume. A download is not proof of a linked or verified disk save. Restore focus to the destination heading on explicit view changes.
- Preserve existing in-session permission-loss, conflict, failed-write and backup actions. On refresh or a completed Close / Switch file, follow explicit file entry above; if unsaved data needs protection, show the exceptional gate before entering a new session. Never silently reopen an old file.

Test old-to-new upgrades with synthetic bytes, not personal data. Confirm the copy survives Back, opening/creating an unrelated file, cancellation, failed export/write and reload where persistence is supported. The specimen demonstrates presentation only; its in-memory fixture does not certify any application's rescue implementation.

## Border roles

| Role | Treatment |
|---|---|
| Structural card, dock, popover, dialog, framed table, section separator | 1px `--erra-color-border` |
| Interactive utility, file control, settings, input, select, secondary/Edit action | 1px `--erra-color-control-border` |
| Filled primary, selected neutral navigation, individual navigation/menu rows, quiet close/text actions | No extra outline or border; preserve real hover/disabled affordance |
| Keyboard focus | Separate 2px `--erra-color-focus`, offset 2px; never remove it to fix a mouse-only ring |

A structural border is not a substitute for an interactive boundary. A focus ring is not an always-visible decorative outer line. Selected navigation uses `active` / `active-ink`, never brand accent. Update selected text and fill together immediately when the current destination changes; animate those colors only if every intermediate frame preserves at least 4.5:1 text contrast, while retaining visible keyboard focus and reduced-motion behavior. Disabled controls are genuinely unavailable, not merely faded.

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

### File actions disclosure

Use a compact file-status button with visible status text or, when space is scarce, a concise icon plus an accessible name that includes status. The panel displays the full filename (wrap unbroken names), the exact save state, and real ordinary buttons: backup and supported exchange actions first, Close / Switch file separately at the bottom. Add retry/reconnect/recovery actions only in their applicable states. Keep a warning and its recovery route visible outside a closed panel. Follow the [native disclosure contract](components.md#native-utility-disclosure), not an ARIA menu without composite keyboard behavior.

## AI review, where supported

Use **Start new export** / **Resume export**, a clear current-export identity, a prompt plus JSON, then import → validate → preview → explicit approval. Closing the dialog or restarting may resume only a still-current pending export after explicitly opening its matching library; no file auto-opens. Starting a new export supersedes the previous one. An outdated, mismatched or changed-library response is rejected with a precise reason, not a generic malformed-JSON message.

Only the app's eligible blank fields can be proposed. Existing user data, non-eligible fields and identities remain untouched. Validate again at apply time, including concurrent changes. AI suggestions are proposals, not automatic writes. A temporary/failed metadata-storage mode is disclosed and must not claim durable approval safety. Do not add AI to Finerra merely for parity.

## Acceptance

Run the [pattern regression runner](../examples/README.md) and each app's real data-path tests. Inspect full labels, 320px/short viewport scroll, enlarged fonts, dark mode, keyboard focus, touch targets, invalid input, no-op, Enter+blur, Escape and async save failure. A specimen pass is not certification of file operations or AI in production apps.
