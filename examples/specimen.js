/* Standalone reference interaction. No storage, network or app business logic. */
(() => {
  'use strict'
  const byId = id => document.getElementById(id)
  const root = document.documentElement
  const nav = byId('primary-nav')
  const header = byId('header-inner')
  const utility = byId('utilities')
  const measure = byId('measurement')
  const count = byId('destinations')
  const hierarchy = byId('hierarchy')
  const moreId = 'more-panel'
  const baseLabels = ['Overview','Library','Watchlist','Insights','Collections','History','Reports','Archive']
  const paths = [
    '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    '<rect x="4" y="4" width="5" height="16" rx="1"/><rect x="11" y="4" width="5" height="16" rx="1"/><path d="m17 5 4 15"/>',
    '<path d="M6 4h12v16l-6-4-6 4z"/>',
    '<path d="M4 20V4m0 16h17M9 16V9m5 7V6m5 10v-5"/>',
    '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',
    '<path d="M5 4h14v16H5zM8 9h8m-8 4h8m-8 4h5"/>',
    '<path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6"/>',
    '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
  ]
  let current = 0, plan = null, popup = null, framePending = false
  // Mirrors standard.json; the offline contract check verifies this HTML value.
  // Do not use the legacy v1.0 desktop token (5) as the presentation rule.
  const maxVisibleBarItems = Number(root.dataset.maxVisibleBarItems)
  const number = name => Number.parseFloat(getComputedStyle(root).getPropertyValue('--erra-' + name))
  const labels = () => count.value === 'long'
    ? ['Overview','Personal library','Watching and reading list','Insights and reports','Collection management']
    : count.value==='long-four' ? ['Overview','Personal library','Watchlist','Insights and reports']
    : count.value==='finerra' ? ['Overview','Wealth','Self-Debt','Self-Plan','Insights']
    : count.value==='localized' ? ['Ringkasan','Perpustakaan','Daftar tontonan','Wawasan','Koleksi']
    : count.value==='5' ? ['Overview','Library','Queue','Stats','Notes'] : baseLabels.slice(0,Number(count.value))
  const icon = index => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[index]}</svg>`
  function choice(index, title, more = false) {
    const b = document.createElement('button')
    b.type = 'button'; b.className = 'nav-choice'; b.dataset.destination = more ? 'more' : String(index)
    b.innerHTML = icon(more ? 8 : index)
    const span = document.createElement('span'); span.textContent = title; b.append(span)
    return b
  }
  function focusDestination(id) {
    (nav.querySelector(`[data-destination="${id}"]`) || nav.querySelector('[data-destination="more"]') || nav.querySelector('button'))?.focus({preventScroll:true})
  }
  function closePopup(restore = false) {
    if (!popup) return
    const {panel, trigger} = popup
    panel.hidden = true; trigger.setAttribute('aria-expanded','false'); popup = null
    if (restore && trigger.isConnected) trigger.focus({preventScroll:true})
  }
  function togglePopup(panel, trigger) {
    if (popup?.panel === panel) { closePopup(true); return }
    closePopup()
    panel.hidden = false; trigger.setAttribute('aria-expanded','true'); popup = {panel,trigger}
  }
  function measureChoice(index, title, mobile = false, more = false) {
    const b = choice(index,title,more)
    if (mobile) b.classList.add('measure-mobile')
    measure.append(b); const width = b.getBoundingClientRect().width; b.remove()
    return width
  }
  function desktopChromeWidth() {
    const copy = document.createElement('div'); copy.className = 'utilities'
    for (const id of ['file-trigger','settings-trigger','new-item']) {
      const b = byId(id).cloneNode(true); b.removeAttribute('id'); copy.append(b)
    }
    measure.append(copy); const width = copy.getBoundingClientRect().width; copy.remove()
    return width
  }
  function fit(names, available, mobile) {
    const max = Math.min(maxVisibleBarItems, number(mobile ? 'navigation-max-items-mobile' : 'navigation-max-items-desktop'))
    const padding = number(mobile?'navigation-dock-padding-mobile':'navigation-dock-padding-desktop')
    const edge = 2 * (padding + number('navigation-dock-border')), gap = number('navigation-item-gap')
    const widths = names.map((label, index) => measureChoice(index,label,mobile)), more = measureChoice(8,'More',mobile,true)
    const total = values => edge + Math.max(0,values.length-1)*gap + (mobile? Math.max(...values)*values.length : values.reduce((a,b)=>a+b,0))
    if (names.length <= max && total(widths) <= available) return {direct:names.length,needed:total(widths)}
    for (let direct=Math.min(max-1,names.length-1);direct>=0;direct--) {
      const needed=total([...widths.slice(0,direct),more])
      if (needed <= available) return {direct,needed}
    }
    return {direct:0,needed:edge+more}
  }
  function calculate() {
    const names = labels(), container = Math.min(window.innerWidth,number('layout-max-width'))
    const desktopWidth = container - 2*number('layout-gutter-desktop')
    const brandWidth = header.querySelector('.brand').getBoundingClientRect().width
    const sideWidth = desktopChromeWidth(), outer = number('navigation-outer-gap')
    const slot = desktopWidth - 2*(Math.max(brandWidth,sideWidth)+outer)
    // This example only activates its workspace sidebar when a useful main
    // workspace and controls fit. The threshold derives from actual sizes.
    const sidebarFits = desktopWidth >= number('layout-sidebar-width') + number('layout-section-gap') + number('layout-dialog-max-width')
      && desktopWidth >= brandWidth + sideWidth + outer
    if (hierarchy.value==='grouped' && sidebarFits) return {mode:'sidebar',direct:names.length,names}
    const desktop = fit(names,slot,false)
    if (hierarchy.value==='flat' && desktop.direct>=Math.min(2,names.length)) return {mode:'desktop',direct:desktop.direct,names}
    const compactWidth = container - 2*number('layout-gutter-mobile')
    const dockWidth=Math.min(448,compactWidth)
    const mobile=fit(names,dockWidth,true)
    const items=mobile.direct+(mobile.direct<names.length?1:0)
    const target=items===maxVisibleBarItems?dockWidth:Math.max(mobile.needed,items*80+14+Math.max(0,items-1)*number('navigation-item-gap'))
    return {mode:'mobile',direct:mobile.direct,names,width:Math.min(dockWidth,target)}
  }
  function updateHeading() {
    const names = labels()
    if (current >= names.length) current = 0
    byId('view-heading').textContent = names[current]
  }
  function select(index) {
    current=index; updateHeading(); closePopup(); render(plan, String(index))
  }
  function render(next, focusId) {
    if (!next) return
    if (popup?.panel.id === moreId) closePopup()
    nav.replaceChildren()
    root.dataset.layout=next.mode; nav.dataset.mode=next.mode
    byId('sidebar-slot').hidden=next.mode!=='sidebar'
    byId(next.mode==='desktop'?'desktop-slot':next.mode==='sidebar'?'sidebar-slot':'mobile-slot').append(nav)
    if (next.mode==='mobile') nav.style.setProperty('--specimen-nav-width',next.width+'px')
    else nav.style.removeProperty('--specimen-nav-width')
    const destination = (name,index) => {
      const b=choice(index,name)
      if (current===index) b.setAttribute('aria-current','page')
      b.addEventListener('click',()=>select(index))
      return b
    }
    for (let i=0;i<next.direct;i++) {
      if (next.mode==='sidebar' && (i===0||i===4)) {
        const heading=document.createElement('p'); heading.className='group-label'; heading.textContent=i===0?'Main':'Workspace'; nav.append(heading)
      }
      nav.append(destination(next.names[i],i))
    }
    if (next.direct<next.names.length) {
      const more=choice(8,'More',true)
      more.setAttribute('aria-expanded','false'); more.setAttribute('aria-controls',moreId)
      if(current>=next.direct) {
        more.dataset.active='true';more.setAttribute('aria-label','More, current destination '+next.names[current])
      }
      nav.append(more)
      const panel=document.createElement('div'); panel.id=moreId;panel.className='popover more-panel';panel.hidden=true
      for(let i=next.direct;i<next.names.length;i++) panel.append(destination(next.names[i],i))
      nav.append(panel);more.addEventListener('click',()=>togglePopup(panel,more))
    }
    byId('mode-output').textContent=(next.mode==='sidebar'?'Grouped sidebar':next.mode==='mobile'?'Floating bottom dock':'Centered pill') + (next.direct<next.names.length?' + More':'')
    if (focusId) {
      const direct=nav.querySelector(`[data-destination="${focusId}"]`)
      if(direct && !direct.closest('[hidden]')) direct.focus({preventScroll:true});else focusDestination(nav.querySelector('[data-destination="more"]')?'more':String(current))
    }
  }
  function layout(force=false) {
    updateHeading()
    const next=calculate()
    if (!force && JSON.stringify(plan)===JSON.stringify(next)) return
    const focusId=nav.contains(document.activeElement)?document.activeElement.dataset.destination:null
    const oldMode=plan?.mode
    plan=next
    if (oldMode && oldMode!==next.mode) closePopup()
    render(next,focusId)
  }
  function schedule() { if(framePending)return; framePending=true; requestAnimationFrame(()=>{framePending=false;layout()}) }
  count.addEventListener('change',()=>layout(true)); hierarchy.addEventListener('change',()=>layout(true))
  const theme=byId('theme-choice')
  root.dataset.theme=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';theme.value=root.dataset.theme
  theme.addEventListener('change',()=>{root.dataset.theme=theme.value})
  byId('brand-choice').addEventListener('change',e=>{root.dataset.brand=e.target.value})
  for(const name of ['file','settings']) {
    const trigger=byId(name+'-trigger'),panel=byId(name+'-panel')
    trigger.addEventListener('click',()=>togglePopup(panel,trigger))
  }
  document.addEventListener('pointerdown',event=>{
    if(popup&&!popup.panel.contains(event.target)&&!popup.trigger.contains(event.target)) closePopup()
  })
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&popup){event.preventDefault();closePopup(true)}
  })
  document.addEventListener('focusin',event=>{
    if(popup&&!popup.panel.contains(event.target)&&!popup.trigger.contains(event.target)) closePopup()
  })
  let total=24
  const dialog=byId('item-dialog'), form=byId('item-form'), title=byId('sample-title'), detail=byId('sample-detail')
  byId('new-item').addEventListener('click',()=>{closePopup();form.reset();dialog.showModal();title.focus()})
  for(const id of ['dialog-cancel','dialog-close']) byId(id).addEventListener('click',()=>dialog.close())
  dialog.addEventListener('close',()=>byId('new-item').focus({preventScroll:true}))
  form.addEventListener('submit',event=>{
    event.preventDefault()
    if(!form.reportValidity()||!title.value.trim()){title.setCustomValidity('Enter a sample title.');title.reportValidity();return}
    const row=document.createElement('tr')
    for(const [index,text] of [title.value.trim(),'● Sample',detail.value.trim()||'Temporary example','—'].entries()) {
      const cell=document.createElement(index===0?'th':'td');cell.textContent=text
      if(index===0)cell.scope='row';else cell.dataset.label=['','Status','Detail','Value'][index]
      if(index===1)cell.className='semantic info';if(index===3)cell.className='number'
      row.append(cell)
    }
    byId('records-body').append(row);byId('item-count').textContent=String(++total)
    byId('receipt').textContent='Sample row added temporarily. Nothing was persisted.'
    dialog.close()
  })
  title.addEventListener('input',()=>title.setCustomValidity(''))
  byId('download-example').addEventListener('click',()=>{
    const data={specimen:true,example:'No personal data',items:total}
    const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}))
    const a=document.createElement('a');a.href=url;a.download='example-data.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000);closePopup(true)
  })
  for(const row of byId('records-body').rows) for(let i=1;i<row.cells.length;i++) row.cells[i].dataset.label=['','Status','Detail','Value'][i]
  layout(true)
  window.addEventListener('resize',schedule)
  new ResizeObserver(schedule).observe(header)
  new ResizeObserver(schedule).observe(utility)
  document.fonts?.ready.then(schedule)
})()
