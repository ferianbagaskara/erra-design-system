import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { env } from 'node:process'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

// Optional browser QA. Reuse a locally available Playwright installation;
// the design standard and its default CI check have no npm dependencies.
let chromium
try {
  const moduleName=env.PLAYWRIGHT_MODULE ? pathToFileURL(resolve(env.PLAYWRIGHT_MODULE)).href : 'playwright-core'
  ;({chromium}=await import(moduleName))
} catch (error) {
  throw new Error('Browser QA needs a local playwright-core module. Set PLAYWRIGHT_MODULE to its index.mjs path, and CHROMIUM_PATH if needed.',{cause:error})
}
const root=fileURLToPath(new URL('../',import.meta.url))
const contract=JSON.parse(await readFile(resolve(root,'tests/fixtures/navigation-contracts.json'),'utf8'))
const policy=JSON.parse(await readFile(resolve(root,'standard.json'),'utf8')).navigation
assert.equal(contract.maxVisibleBarItems,policy.maxVisibleBarItems)
const url=pathToFileURL(resolve(root,'examples/index.html')).href
const out=resolve(root,'.local/specimen-qa')
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:env.CHROMIUM_PATH})
const results=[], errors=[], issues=[]
const context=await browser.newContext({viewport:{width:1440,height:900},acceptDownloads:true})
const p=await context.newPage()
p.on('pageerror',error=>errors.push(error.message))
p.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
p.on('request',request=>{if(!request.url().startsWith('file:')&&!request.url().startsWith('blob:'))errors.push('external '+request.url())})
const b=name=>p.getByRole('button',{name,exact:true})
const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
const fail=(condition,message)=>{if(!condition)issues.push(message)}
async function theme(value,brand='filmerra'){
  await b('Settings').click()
  await p.getByLabel('Theme',{exact:true}).selectOption(value)
  await p.getByLabel('Accent preview',{exact:true}).selectOption(brand)
  await p.keyboard.press('Escape')
  await settle()
}
async function geometry(target=p,extra={}) {
  await target.evaluate(()=>document.fonts.ready)
  const row=await target.evaluate(()=>{
    const rect=node=>node?.getBoundingClientRect()
    const r=node=>node?Object.fromEntries(['x','y','width','height','left','right','top','bottom'].map(k=>[k,Math.round(rect(node)[k]*100)/100])):null
    const q=s=>document.querySelector(s)
    const nav=q('#primary-nav'), layout=document.documentElement.dataset.layout
    const direct=[...nav.querySelectorAll(':scope > button')]
    return {width:innerWidth,height:innerHeight,layout,theme:document.documentElement.dataset.theme,brand:document.documentElement.dataset.brand,
      overflow:document.documentElement.scrollWidth>innerWidth,header:r(q('.header-inner')),frame:r(q('.workspace')),nav:r(nav),main:r(q('main')),brandBox:r(q('.brand')),utilities:r(q('.utilities')),kpi:r(q('.kpi')),heading:r(q('h1')),
      gutter:parseFloat(getComputedStyle(q('.workspace')).paddingLeft),figure:parseFloat(getComputedStyle(q('.figure')).fontSize),
      label:parseFloat(getComputedStyle(nav.querySelector('button')).fontSize),font:document.fonts.check("14px 'Plus Jakarta Sans'") && [...document.fonts].some(f=>f.family.replaceAll("'",'')==='Plus Jakarta Sans' && f.status==='loaded') && getComputedStyle(document.body).fontFamily.includes('Plus Jakarta Sans'),
      direct:direct.map(x=>({id:x.dataset.destination,text:x.textContent,...r(x),overflow:x.scrollWidth>x.clientWidth+1||x.querySelector('span').scrollWidth>x.querySelector('span').clientWidth+1,current:x.getAttribute('aria-current'),active:x.dataset.active==='true'})),
      hidden:[...nav.querySelectorAll('#more-panel button')].map(x=>({id:x.dataset.destination,text:x.textContent,current:x.getAttribute('aria-current')})),
      moreName:nav.querySelector('[data-destination=more]')?.getAttribute('aria-label')??null,currentName:q('#view-heading').textContent,
      controls:[...q('#utilities').querySelectorAll(':scope > button, :scope > div > button')].map(r),
      navActive:nav.querySelector('[aria-current=page]')?getComputedStyle(nav.querySelector('[aria-current=page]')).backgroundColor:null,
      accent:getComputedStyle(q('#new-item')).backgroundColor,
    }
  })
  results.push({...row,...extra})
  const label=JSON.stringify({...extra,width:row.width,theme:row.theme,layout:row.layout})
  fail(!row.overflow,'Page overflow '+label)
  fail(row.font,'Actual font absent '+label)
  fail(row.frame.width<=1200.1,'Frame too wide '+label)
  fail(row.controls.every(x=>x.height>=40-0.1&&x.width>=40-0.1),'Utility target '+label)
  fail(row.brandBox.right<=row.utilities.left+1,'Brand/util overlap '+label)
  fail(row.direct.every(x=>!x.overflow),'Clipped navigation label '+label)
  fail(row.gutter===(row.layout==='mobile'?16:24),'Gutter '+label)
  fail(row.header.height===(row.layout==='mobile'?76:82),'Header '+label+' actual '+row.header.height)
  if(row.layout==='desktop'){
    fail(Math.abs(row.nav.width/2+row.nav.x-row.header.width/2-row.header.x)<=1,'Nav not centered '+label)
    fail(row.brandBox.right<=row.nav.left+1 && row.nav.right<=row.utilities.left+1,'Dock overlaps header '+label)
    fail(row.nav.height===50 || extra.coarse&&row.nav.height>=50,'Desktop dock height '+label+' actual '+row.nav.height)
    fail(row.direct.length<=policy.maxVisibleBarItems && row.direct.every(x=>x.height>=40-0.1),'Desktop count/target '+label)
    fail(row.label===14,'Desktop nav typography '+label)
  } else if(row.layout==='mobile'){
    fail(row.nav.height>=62&&row.nav.bottom<=row.height+1&&row.nav.left>=0&&row.nav.right<=row.width,'Mobile dock geometry '+label)
    fail(row.direct.length<=policy.maxVisibleBarItems&&row.direct.every(x=>x.height>=44&&x.width>=44),'Mobile item targets/count '+label)
    fail(row.label===12,'Mobile labels '+label)
    fail(row.controls.every(x=>x.height>=44&&x.width>=44),'Mobile utility touch '+label)
    fail(row.figure===24,'Compact KPI '+label)
  }
  const expected=contract.labels[extra.destinations]
  if(expected){
    const visible=row.direct.map(item=>item.text), remaining=row.hidden.map(item=>item.text), overflow=visible.at(-1)==='More'
    const directNames=overflow?visible.slice(0,-1):visible
    fail(JSON.stringify([...directNames,...remaining])===JSON.stringify(expected),'Stable priority prefix and all destinations exactly once '+label)
    if(row.layout==='sidebar') fail(!overflow&&directNames.length===expected.length,'Dedicated sidebar remains grouped, not a horizontal bar '+label)
    else {
      fail(visible.length<=policy.maxVisibleBarItems,'Both bars enforce authoritative cap '+label)
      if(expected.length>policy.maxVisibleBarItems) fail(overflow&&directNames.length<=policy.overflowDirectLimit,'Five-plus always overflow '+label)
      if(overflow) fail(remaining.length>0,'More represents actual remaining destinations '+label)
      const active=expected.indexOf(row.currentName)
      if(active>=directNames.length) fail(overflow&&row.direct.at(-1).active&&row.moreName==='More, current destination '+row.currentName&&row.hidden.filter(x=>x.current==='page').length===1,'Hidden active context '+label)
      else fail(row.direct.filter(x=>x.current==='page').length===1&&!row.direct.at(-1).active,'One direct active destination '+label)
    }
  }
  return row
}
try {
  await p.goto(url)
  await p.evaluate(()=>document.fonts.ready)
  for(const width of contract.viewportWidths){
    await p.setViewportSize({width,height:width<=390?760:900});await settle()
    for(const t of ['light','dark']){
      await theme(t)
      for(const n of contract.cases){
        await p.locator('#destinations').selectOption(n);await settle()
        const row=await geometry(p,{destinations:n})
        if(width===1440&&n==='4'){
          fail(row.kpi.y===128,'Desktop first KPI y='+row.kpi.y)
          fail(row.kpi.height===156,'Desktop KPI height='+row.kpi.height)
          fail(row.figure===30,'Desktop figure font')
          await p.screenshot({path:out+'/'+width+'-'+t+'.png'})
        }
        if(width===1440&&['1','2','3','4'].includes(n)) fail(row.layout==='desktop'&&row.direct.length===Number(n)&&row.hidden.length===0,'One to four short choices fit without More')
        if(width===1440&&['5','8','finerra'].includes(n)) fail(row.layout==='desktop'&&row.direct.length===4&&row.direct.at(-1).id==='more','Five-plus short choices must use three direct choices and More')
        if(width===320&&n==='long-four') fail(row.direct.at(-1).id==='more'&&row.hidden.length>0,'Four long choices overflow when measured space cannot fit them')
        if(width===390&&n==='8') await p.screenshot({path:out+'/'+width+'-'+t+'-more.png'})
      }
    }
  }
  // Finerra's exact stable priority order; selecting overflow never promotes it.
  for(const width of [1440,390,320]) for(const t of ['light','dark']){
    await p.setViewportSize({width,height:width<400?568:900});await theme(t);await p.locator('#destinations').selectOption('finerra');await settle()
    const visible=await p.locator('#primary-nav > button').allTextContents()
    assert.equal(visible.at(-1),'More'); assert.deepEqual(visible.slice(0,-1),contract.finerra.priorityLabels.slice(0,visible.length-1))
    if(width>=390)assert.deepEqual(visible,contract.finerra.priorityLabels)
    const trigger=p.locator('#primary-nav > button[data-destination=more]');await trigger.focus();await p.keyboard.press('Enter');assert(await trigger.evaluate(n=>document.activeElement===n));
    await p.keyboard.press('Tab');assert(await p.locator('#more-panel button').first().evaluate(n=>document.activeElement===n));await p.keyboard.press('Shift+Tab');assert(await trigger.evaluate(n=>document.activeElement===n));
    const overflowNames=await p.locator('#more-panel button').allTextContents();assert.deepEqual(overflowNames.slice(-2),contract.finerra.overflowLabels)
    await b('Self-Plan').click();assert.deepEqual(await p.locator('#primary-nav > button').allTextContents(),visible);assert.equal(await trigger.getAttribute('aria-label'),'More, current destination Self-Plan');assert(await trigger.evaluate(n=>document.activeElement===n));
    await p.keyboard.press('Enter');assert.equal(await b('Self-Plan').getAttribute('aria-current'),'page');await b('Insights').click();assert.deepEqual(await p.locator('#primary-nav > button').allTextContents(),visible);assert.equal(await trigger.getAttribute('aria-label'),'More, current destination Insights');
    await p.keyboard.press('Enter');assert.equal(await b('Insights').getAttribute('aria-current'),'page');if(width===390)await p.screenshot({path:out+`/finerra-${width}-${t}-more-open.png`});await p.keyboard.press('Escape');assert(await trigger.evaluate(n=>document.activeElement===n));
    await geometry(p,{destinations:'finerra',selectedOverflow:true});await p.screenshot({path:out+`/finerra-${width}-${t}.png`})
  }
  // Reduced CSS viewport is the honest reflow equivalent of 200% browser zoom;
  // headless shell does not expose browser chrome's actual zoom controls.
  for(const t of ['light','dark']){
    await p.setViewportSize({width:640,height:450});await theme(t)
    for(const n of ['finerra','localized','long']){await p.locator('#destinations').selectOption(n);await settle();await geometry(p,{destinations:n,zoomEquivalent:'1280x900 at 200% CSS reflow'})}
  }
  await p.setViewportSize({width:1440,height:900});await p.locator('#destinations').selectOption('8');await settle()
  await p.locator('#primary-nav > button[data-destination=more]').click()
  await b('Archive').click()
  assert.equal(await p.locator('#view-heading').innerText(),'Archive')
  const more=p.getByRole('button',{name:'More, current destination Archive',exact:true})
  assert(await more.isVisible())
  await more.click();assert.equal(await b('Archive').getAttribute('aria-current'),'page')
  await p.keyboard.press('Escape');assert.equal(await more.getAttribute('aria-expanded'),'false')
  assert(await more.evaluate(node=>document.activeElement===node))
  await p.setViewportSize({width:320,height:568});await settle()
  assert(await p.getByRole('button',{name:'More, current destination Archive',exact:true}).isVisible())
  await p.getByRole('button',{name:'More, current destination Archive',exact:true}).click()
  const popup=await p.locator('#more-panel').boundingBox()
  assert(popup.x>=0&&popup.y>=0&&popup.x+popup.width<=320&&popup.y+popup.height<=568)
  await p.screenshot({path:out+'/320-more-open.png'})
  await p.keyboard.press('Escape')
  await p.locator('#destinations').selectOption('long');await settle()
  await p.getByRole('button',{name:/^More/}).click()
  const longPanel=await p.locator('#more-panel').boundingBox()
  assert(longPanel.x>=0&&longPanel.y>=0&&longPanel.x+longPanel.width<=320&&longPanel.y+longPanel.height<=568)
  assert(await p.locator('#more-panel').evaluate(node=>node.scrollWidth<=node.clientWidth+1))
  await p.keyboard.press('Escape')
  await p.locator('#destinations').selectOption('8')
  for(const width of [1440,960,390,320]){
    await p.setViewportSize({width,height:width<=390?568:900});await p.locator('#hierarchy').selectOption('grouped');await settle()
    const row=await geometry(p,{destinations:'8',hierarchy:'grouped'})
    assert.equal(row.layout,width>=960?'sidebar':'mobile')
    if(width===1440)await p.screenshot({path:out+'/1440-sidebar.png'})
  }
  // Actual settings and download, not decorative controls.
  await p.locator('#hierarchy').selectOption('flat')
  for(const brand of ['finerra','gimerra','filmerra']){
    await theme('dark',brand)
    const row=await geometry(p,{destinations:'8',brand})
    assert.equal(row.accent,{finerra:'rgb(245, 184, 46)',gimerra:'rgb(255, 138, 76)',filmerra:'rgb(167, 139, 250)'}[brand])
  }
  const fileTrigger=b('File example · sample file'); await fileTrigger.focus(); await p.keyboard.press('Enter'); assert(await fileTrigger.evaluate(node=>node===document.activeElement));
  assert.equal(await fileTrigger.getAttribute('aria-expanded'),'true'); assert.equal(await fileTrigger.getAttribute('aria-controls'),'file-panel')
  await p.keyboard.press('Tab'); assert(await b('Download example JSON').evaluate(node=>node===document.activeElement));
  await p.keyboard.press('Shift+Tab'); assert(await fileTrigger.evaluate(node=>node===document.activeElement));
  await p.keyboard.press('Tab'); await p.keyboard.press('Escape'); assert(await fileTrigger.evaluate(node=>node===document.activeElement));
  await p.keyboard.press('Enter'); await b('Settings').focus(); assert.equal(await fileTrigger.getAttribute('aria-expanded'),'false'); assert(await b('Settings').evaluate(node=>node===document.activeElement));
  await fileTrigger.click(); const filename=p.locator('#file-panel h2'); const originalName=await filename.innerText();
  await filename.evaluate(node=>{node.textContent='example-file-with-a-long-unbroken-title-'.repeat(6)+'.json'})
  assert(await filename.evaluate(node=>node.scrollWidth<=node.clientWidth+1)); await filename.evaluate((node,name)=>node.textContent=name,originalName)
  const download=p.waitForEvent('download')
  await b('Download example JSON').click()
  const file=await download;assert.equal(file.suggestedFilename(),'example-data.json')
  const data=JSON.parse(await readFile(await file.path(),'utf8'));assert.equal(data.specimen,true)
  await b('Add item (sample)').click()
  const dlg=p.getByRole('dialog',{name:'Add sample item'})
  assert(await dlg.isVisible())
  const db=await dlg.boundingBox();assert(db.x>=0&&db.y>=0&&db.x+db.width<=320&&db.y+db.height<=568)
  assert.equal(await p.getByLabel('Title',{exact:true}).evaluate(n=>getComputedStyle(n).fontSize),'16px')
  await p.getByLabel('Title',{exact:true}).fill('Temporary sample record')
  await b('Add sample').click()
  await p.getByText('Temporary sample record',{exact:true}).waitFor()
  assert(await b('Add item (sample)').evaluate(n=>n===document.activeElement))
  await b('Add item (sample)').click();await p.keyboard.press('Escape');assert(!(await dlg.isVisible()))
  assert(await b('Add item (sample)').evaluate(n=>n===document.activeElement))
  for(const [width,height] of [[320,480],[390,568],[720,450]]){
    await p.setViewportSize({width,height});await settle()
    await geometry(p,{shortViewport:true})
    await b('Add item (sample)').click()
    const box=await dlg.boundingBox()
    assert(box.x>=0&&box.y>=0&&box.x+box.width<=width&&box.y+box.height<=height)
    await b('Cancel').click()
  }
  await p.setViewportSize({width:1440,height:900});await settle()
  await b('Add item (sample)').click();assert.equal(Math.round((await dlg.boundingBox()).width),560)
  await p.screenshot({path:out+'/1440-dialog.png'});await b('Cancel').click()
  await p.reload();assert.equal(await p.getByText('Temporary sample record',{exact:true}).count(),0)
  // Coarse-pointer context; the local file specimen has no remote requests.
  const touch=await browser.newContext({viewport:{width:390,height:760},hasTouch:true,isMobile:true})
  const tp=await touch.newPage();await tp.goto(url);await tp.evaluate(()=>document.fonts.ready)
  await geometry(tp,{coarse:true});await tp.locator('#destinations').selectOption('finerra'); await tp.waitForFunction(()=>document.querySelector('#primary-nav > button[data-destination=more]'));
  await tp.locator('#primary-nav > button[data-destination=more]').tap();await tp.getByRole('button',{name:'Self-Plan',exact:true}).tap();
  const tapMore=tp.getByRole('button',{name:'More, current destination Self-Plan',exact:true});assert(await tapMore.isVisible());await tapMore.tap();assert.equal(await tp.getByRole('button',{name:'Self-Plan',exact:true}).getAttribute('aria-current'),'page');await tp.keyboard.press('Escape');await geometry(tp,{coarse:true,destinations:'finerra',tapOverflow:true});await touch.close()
  assert.deepEqual(errors,[])
  assert.deepEqual(issues,[])
  console.log('PASS',results.length,'measured specimen configurations; More, active overflow, sidebar, Escape/focus, download, dialog, transient sample, coarse pointer.')
}finally{
  await writeFile(out+'/results.json',JSON.stringify({results,issues,errors},null,2))
  console.log('Measurements:',results.length,'Issues:',issues.length,'Errors:',errors.length)
  if(issues.length)console.log(issues.slice(0,30))
  await browser.close()
}
