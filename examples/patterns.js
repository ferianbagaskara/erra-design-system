/* Synthetic interaction reference. Never use this as a file persistence adapter. */
const $ = selector => document.querySelector(selector)
const params = new URLSearchParams(location.search)
const root = document.documentElement
root.dataset.theme = ['light', 'dark'].includes(params.get('theme')) ? params.get('theme') : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
root.dataset.brand = ['finerra', 'gimerra', 'filmerra'].includes(params.get('brand')) ? params.get('brand') : 'filmerra'
$('#theme').value = root.dataset.theme
$('#brand').value = root.dataset.brand
const state = params.get('state')
const view = ['recovery', 'rescue', 'rescue-unsupported'].includes(state) ? 'rescue' : params.get('view') === 'editing' ? 'editing' : 'welcome'
function setView(view, focus = false) {
  document.body.dataset.view = view
  for (const id of ['welcome', 'rescue', 'editing']) $(`#${id}`).hidden = id !== view
  if (focus) { $(`#${view}-title`).focus({ preventScroll: true }); window.scrollTo({ top: 0, left: 0, behavior: 'instant' }) }
}
setView(view)
for (const key of ['theme', 'brand']) $(`#${key}`).addEventListener('change', e => { root.dataset[key] = e.target.value })
const settingsTrigger = $('#settings-trigger')
function closeSettings(restore = false) { $('#settings').hidden = true; settingsTrigger.setAttribute('aria-expanded', 'false'); if (restore) settingsTrigger.focus() }
settingsTrigger.addEventListener('click', () => { const open = $('#settings').hidden; $('#settings').hidden = !open; settingsTrigger.setAttribute('aria-expanded', String(open)) })
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#settings').hidden && (e.target === settingsTrigger || $('#settings').contains(e.target))) { e.preventDefault(); closeSettings(true) } })
document.addEventListener('pointerdown', e => { if (!e.target.closest('.settings-anchor')) closeSettings() })
document.addEventListener('focusin', e => { if (!e.target.closest('.settings-anchor')) closeSettings() })
const dialog = $('#example-dialog')
let dialogOpener
function showExample(button) { dialogOpener = button; closeSettings(); $('#dialog-copy').textContent = button.id === 'save-recovery' ? 'A production app must save these preserved bytes to a new real file and verify the write before reporting success. This synthetic reference does not write a file or remove the previous copy.' : 'This specimen does not open or create personal files. The production app must run its validated file workflow.'; dialog.showModal() }
for (const id of ['open-file', 'create-file', 'save-recovery', 'edit-record']) $(`#${id}`).addEventListener('click', e => showExample(e.currentTarget))
for (const id of ['close-dialog', 'done-dialog']) $(`#${id}`).addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => dialogOpener?.focus())
$('#demo').addEventListener('click', () => setView('editing', true))
// Immutable synthetic bytes: a rescue export is not a blank new file or a resume action.
const rescueBytes = '{\n  \"synthetic\": true,\n  \"records\": [{\"title\": \"Preserved example\", \"count\": 24}]\n}\n'
$('#download-recovery').addEventListener('click', () => {
  const href = URL.createObjectURL(new Blob([rescueBytes], { type: 'application/json' }))
  const link = document.createElement('a'); link.href = href; link.download = 'erra-recovery-example.json'; link.click()
  setTimeout(() => URL.revokeObjectURL(href), 1000)
  $('#rescue-feedback').textContent = 'Example download started. The preserved copy is unchanged; no file has been linked.'
})
$('#back-to-welcome').addEventListener('click', () => setView('welcome', true))
for (const id of ['library-tab','review-tab']) $(`#${id}`).addEventListener('click', () => { const reviewing=id==='review-tab'; $('#ai-review').hidden=!reviewing; for(const button of document.querySelectorAll('.sample-dock button')) button.removeAttribute('aria-current'); $(`#${id}`).setAttribute('aria-current','page') })
if (['unsupported', 'rescue-unsupported'].includes(state)) { $('#open-file').disabled = true; $('#create-file').disabled = true; $('#unsupported').hidden = false; $('#open-file').setAttribute('aria-describedby','unsupported'); $('#create-file').setAttribute('aria-describedby','unsupported') }
if (state === 'rescue-unsupported') { $('#save-recovery').disabled = true; $('#save-recovery').setAttribute('aria-describedby', 'rescue-help'); $('#rescue-help').textContent = 'Direct file access is unavailable. Download the synthetic example instead. Returning to welcome preserves it; no personal data is touched.' }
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
