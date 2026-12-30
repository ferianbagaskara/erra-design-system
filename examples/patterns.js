/* Synthetic interaction reference. Never use this as a file persistence adapter. */
const $ = selector => document.querySelector(selector)
const params = new URLSearchParams(location.search)
const root = document.documentElement
root.dataset.theme = ['light', 'dark'].includes(params.get('theme')) ? params.get('theme') : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
root.dataset.brand = ['finerra', 'gimerra', 'filmerra'].includes(params.get('brand')) ? params.get('brand') : 'filmerra'
$('#theme').value = root.dataset.theme
$('#brand').value = root.dataset.brand
const view = params.get('view') === 'editing' ? 'editing' : 'welcome'
document.body.dataset.view = view
$('#welcome').hidden = view !== 'welcome'
$('#editing').hidden = view !== 'editing'
for (const key of ['theme', 'brand']) $(`#${key}`).addEventListener('change', e => { root.dataset[key] = e.target.value })
const settingsTrigger = $('#settings-trigger')
function closeSettings(restore = false) { $('#settings').hidden = true; settingsTrigger.setAttribute('aria-expanded', 'false'); if (restore) settingsTrigger.focus() }
settingsTrigger.addEventListener('click', () => { const open = $('#settings').hidden; $('#settings').hidden = !open; settingsTrigger.setAttribute('aria-expanded', String(open)) })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#settings').hidden && (e.target === settingsTrigger || $('#settings').contains(e.target))) { e.preventDefault(); closeSettings(true) } })
document.addEventListener('pointerdown', e => { if (!e.target.closest('.settings-anchor')) closeSettings() })
document.addEventListener('focusin', e => { if (!e.target.closest('.settings-anchor')) closeSettings() })
const dialog = $('#example-dialog')
let dialogOpener
function showExample(button) { dialogOpener = button; closeSettings(); dialog.showModal() }
for (const id of ['open-file', 'create-file', 'inspect-recovery', 'edit-record']) $(`#${id}`).addEventListener('click', e => showExample(e.currentTarget))
for (const id of ['close-dialog', 'done-dialog']) $(`#${id}`).addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => dialogOpener?.focus())
$('#demo').addEventListener('click', () => { $('#welcome').hidden = true; $('#editing').hidden = false; document.body.dataset.view = 'editing'; $('#editing-title').focus() })
for (const id of ['library-tab','review-tab']) $(`#${id}`).addEventListener('click', () => { const reviewing=id==='review-tab'; $('#ai-review').hidden=!reviewing; for(const button of document.querySelectorAll('.sample-dock button')) button.removeAttribute('aria-current'); $(`#${id}`).setAttribute('aria-current','page') })
if (params.get('state') === 'unsupported') { $('#open-file').disabled = true; $('#create-file').disabled = true; $('#unsupported').hidden = false; $('#open-file').setAttribute('aria-describedby','unsupported'); $('#create-file').setAttribute('aria-describedby','unsupported') }
if (params.get('state') === 'recovery') { $('#recovery').hidden = false; $('#recovery-name').textContent = 'collection-with-a-deliberately-long-filename-to-check-recovery-wrapping-and-preservation.json' }
let count = 24, saving = false, serial = 0
const display = $('#count-display'), editor = $('#count-editor'), input = $('#count-input'), error = $('#count-error'), status = $('#save-status')
const setStatus = (text, state = 'saved') => { const failed = state === 'failure' || state === 'conflict'; status.textContent = failed ? '' : text; $('#save-error').textContent = failed ? text : ''; status.dataset.state = state }
function endEdit(restoreFocus) { editor.hidden = true; display.hidden = false; input.removeAttribute('aria-invalid'); error.textContent = ''; display.textContent = String(count); display.setAttribute('aria-label', `Edit count, current value ${count}`); if (restoreFocus) display.focus() }
function startEdit() { if (saving) return; display.hidden = true; editor.hidden = false; input.value = String(count); error.textContent = ''; input.focus(); input.select() }
display.addEventListener('click', startEdit)
async function commit(restoreFocus) {
  if (saving || editor.hidden) return
  // This reference accepts non-negative integer counts only. Apps supply domain validation.
  if (!/^\d+$/.test(input.value) || !Number.isSafeInteger(Number(input.value))) { input.setAttribute('aria-invalid', 'true'); error.textContent = 'Enter a whole number of zero or more.'; setStatus('', 'failure'); return }
  const next = Number(input.value)
  if (next === count) { endEdit(restoreFocus); setStatus('No changes to save.'); return }
  saving = true; input.readOnly = true; const request = ++serial; const outcome = $('#save-outcome').value
  setStatus('Saving example…', 'saving')
  await new Promise(resolve => setTimeout(resolve, 100))
  if (request !== serial) return
  saving = false; input.readOnly = false
  if (outcome !== 'success') { setStatus(outcome === 'conflict' ? 'Not saved. The example changed elsewhere; review before retrying.' : 'Not saved. The example write failed; your draft is still here.', outcome); return }
  count = next; display.dataset.saves = String(Number(display.dataset.saves || 0) + 1); endEdit(restoreFocus && document.activeElement === input); setStatus('Example saved. No disk file was written.')
}
input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); void commit(true) } else if (e.key === 'Escape' && !saving) { e.preventDefault(); endEdit(true); setStatus('Edit cancelled. No change saved.') } })
input.addEventListener('blur', () => { void commit(false) })
$('#record-status').addEventListener('change', () => setStatus('Status changed in this temporary example only.'))
