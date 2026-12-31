import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { resolve, extname, sep } from 'node:path'
import { createServer } from 'node:http'

const root = fileURLToPath(new URL('../', import.meta.url))
const modulePath = process.env.PLAYWRIGHT_MODULE || resolve(root, 'tests/browser/node_modules/playwright-core/index.mjs')
const { chromium } = await import(pathToFileURL(modulePath).href)
const contract = JSON.parse(await readFile(resolve(root, 'tests/fixtures/pattern-contracts.json'), 'utf8'))
const tokens = JSON.parse(await readFile(resolve(root, 'tokens.json'), 'utf8'))
const out = resolve(root, '.local/pattern-qa')
await mkdir(out, { recursive: true })
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
// Serve the same exact static reference at both a root and a repository prefix.
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const relative = pathname.replace(/^\/erra-reference(?=\/)/, '').replace(/^\//, '')
    const file = resolve(root, relative)
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) { res.writeHead(403); res.end(); return }
    const type = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.json':'application/json'}[extname(file)] || 'application/octet-stream'
    const body = await readFile(file)
    res.writeHead(200, {'Content-Type':type, 'Cache-Control':'no-store'}); res.end(body)
  } catch { res.writeHead(404); res.end() }
})
await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done) })
const origin = `http://127.0.0.1:${server.address().port}`
const measurements = [], issues = [], pageErrors = [], mutationChecks = []
let assertions = 0
const check = (condition, message) => { assertions++; if (!condition) issues.push(message) }
const close = (actual, expected, message, tolerance = 1) => check(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} != ${expected}`)
const rgb = hex => `rgb(${hex.slice(1).match(/../g).map(x => parseInt(x, 16)).join(', ')})`
const url = (params = {}) => { const u = pathToFileURL(resolve(root, 'examples/patterns.html')); Object.entries(params).forEach(([key,value]) => u.searchParams.set(key,value)); return u.href }
async function fresh(options = {}) {
  const context = await browser.newContext({viewport: {width: 1440,height: 900}, reducedMotion: 'reduce', ...options})
  const page = await context.newPage()
  page.on('pageerror', e => pageErrors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') pageErrors.push(m.text()) })
  page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith(origin + '/')) pageErrors.push('Unexpected request: ' + r.url()) })
  return {context,page}
}
async function ready(page, params) { await page.goto(url(params)); await page.evaluate(() => document.fonts.ready) }
async function welcomeGeometry(page, contextLabel, coarse = false, defaultFont = 16) {
  const m = await page.evaluate(() => {
    const get = s => document.querySelector(s), rect = e => { const b=e.getBoundingClientRect(); return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom} }, style = e => { const c=getComputedStyle(e); return {borderWidth:parseFloat(c.borderTopWidth),borderColor:c.borderTopColor,bg:c.backgroundColor,color:c.color,padding:parseFloat(c.paddingLeft),radius:parseFloat(c.borderTopLeftRadius),minHeight:parseFloat(c.minHeight),fontSize:parseFloat(c.fontSize),lineHeight:parseFloat(c.lineHeight),weight:c.fontWeight} }
    const card=get('#welcome'),actions=get('.welcome-actions'),demo=get('#demo-help'), h=get('h1')
    return {viewport:[innerWidth,innerHeight], compact:matchMedia('(max-width: 59.999rem)').matches,theme:document.documentElement.dataset.theme,brand:document.documentElement.dataset.brand,font:document.fonts.check("14px 'Plus Jakarta Sans'") && [...document.fonts].some(f=>f.family.replaceAll("'",'')==='Plus Jakarta Sans' && f.status==='loaded') && getComputedStyle(document.body).fontFamily.includes('Plus Jakarta Sans'),overflow:document.documentElement.scrollWidth>innerWidth,header:rect(get('.header-inner')),card:{...rect(card),...style(card)},heading:style(h),subtitleGap:parseFloat(getComputedStyle(get('.subtitle')).marginTop),actionsGap:parseFloat(getComputedStyle(actions).gap),actionsTop:parseFloat(getComputedStyle(actions).marginTop),demoHelpTop:parseFloat(getComputedStyle(demo).marginTop),primary:{...rect(get('#open-file')),...style(get('#open-file'))},secondary:{...rect(get('#create-file')),...style(get('#create-file'))},demo:{...rect(get('#demo')),...style(get('#demo'))},utility:{...rect(get('#settings-trigger')),...style(get('#settings-trigger'))},privacy:{margin:parseFloat(getComputedStyle(get('.privacy')).marginTop),padding:parseFloat(getComputedStyle(get('.privacy')).paddingTop),border:getComputedStyle(get('.privacy')).borderTopColor,gap:parseFloat(getComputedStyle(get('.privacy-copy')).gap)},icons:[...card.querySelectorAll('.welcome-actions svg,.privacy > svg')].map(rect),actions:[...card.querySelectorAll('button')].map(n=>n.textContent.trim()),rescueHidden:get('#rescue').hidden}
  })
  measurements.push({...m,label:contextLabel})
  const prefix = JSON.stringify(contextLabel), mode = m.compact ? contract.welcome.compact : contract.welcome.desktop, palette=tokens.themes[m.theme]
  check(m.font, prefix+' actual local font loaded'); check(!m.overflow,prefix+' no page overflow')
  check(m.compact === (m.viewport[0] < contract.welcome.breakpointRem*defaultFont), prefix+' font-relative breakpoint')
  close(m.header.height,mode.header,prefix+' header'); close(m.card.width,Math.min(560,m.viewport[0]-2*mode.gutter),prefix+' card width')
  close(m.card.padding,mode.padding,prefix+' padding'); close(m.card.radius,mode.radius,prefix+' radius')
  close(m.card.borderWidth,1,prefix+' structural border'); check(m.card.borderColor===rgb(palette.border),prefix+' structural border color')
  close(m.heading.fontSize,20,prefix+' heading size'); close(m.heading.lineHeight,26,prefix+' heading line'); check(m.heading.weight==='600',prefix+' heading weight')
  for (const key of ['subtitleGap','actionsGap','actionsTop','demoHelpTop']) close(m[key],contract.welcome[key],prefix+' '+key)
  close(m.privacy.margin,20,prefix+' privacy top'); close(m.privacy.padding,16,prefix+' privacy padding'); close(m.privacy.gap,4,prefix+' privacy copy gap'); check(m.privacy.border===rgb(palette.border),prefix+' privacy divider'); check(m.icons.length===4&&m.icons.every(i=>i.width===16&&i.height===16),prefix+' common 16px icons'); check(m.secondary.weight==='500',prefix+' medium secondary')
  close(m.primary.borderWidth,0,prefix+' primary borderless'); check(m.primary.bg===rgb(tokens.brands[m.brand].accent),prefix+' brand primary'); check(m.primary.color===rgb(tokens.brands[m.brand]['accent-ink']),prefix+' primary ink')
  check(JSON.stringify(m.actions)===JSON.stringify(contract.welcome.normalActions),prefix+' exactly three canonical welcome actions'); check(m.rescueHidden,prefix+' rescue absent from ordinary welcome');
  for (const name of ['secondary','demo','utility']) { close(m[name].borderWidth,1,prefix+' '+name+' control border'); check(m[name].borderColor===rgb(palette['control-border']),prefix+' '+name+' control color') }
  for (const name of ['primary','secondary','demo','utility']) check(m[name].height >= Math.max(mode.control,coarse?44:0)-.1,prefix+' '+name+' height')
  close(m.primary.width,m.secondary.width,prefix+' open/create shared width'); close(m.primary.width,m.demo.width,prefix+' open/demo shared width');
  close(m.card.x+m.card.width/2,m.viewport[0]/2,prefix+' horizontally centered')
  const available=m.viewport[1]-mode.header
  if (m.card.height+2*mode.outerPadding<=available) close(m.card.y+m.card.height/2,mode.header+available/2,prefix+' safe center')
  else close(m.card.y,mode.header+mode.outerPadding,prefix+' short viewport starts below header')
  return m
}
try {
  const {context,page}=await fresh()
  for (const viewport of contract.viewports) {
    await page.setViewportSize({width:viewport[0],height:viewport[1]})
    for (const theme of contract.themes) for (const brand of contract.brands) {
      await ready(page,{theme,brand}); await welcomeGeometry(page,{viewport,theme,brand})
      if (brand==='filmerra'&&[1440,390,320].includes(viewport[0])&&viewport[1]!==480) await page.screenshot({path:resolve(out,`welcome-${viewport[0]}-${theme}.png`),fullPage:true,animations:'disabled',caret:'hide'})
    }
  }
  // Legacy rescue is exceptional, not embedded in the ordinary welcome card.
  for (const [width,height] of [[1440,900],[390,640],[320,480]]) for (const theme of contract.themes) {
    await page.setViewportSize({width,height}); await ready(page,{theme,state:'rescue'})
    check(await page.locator('#rescue').isVisible() && !await page.locator('#welcome').isVisible(),'separate rescue view '+width+theme)
    check(await page.locator('h1:visible').count()===1,'single rescue heading '+width+theme)
    check(JSON.stringify(await page.locator('#rescue button').allTextContents())===JSON.stringify(contract.welcome.rescueActions),'rescue has only safe example export/save-as/back '+width+theme)
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'rescue no document overflow '+width+theme)
    if(width===320) await page.screenshot({path:resolve(out,`rescue-${width}-${theme}.png`),fullPage:true,animations:'disabled',caret:'hide'})
    check(await page.locator('#recovery-name').evaluate(n=>n.getBoundingClientRect().width<=document.querySelector('#rescue').clientWidth),'long preserved filename wraps '+width+theme)
    for (const id of ['download-recovery','save-recovery','back-to-welcome']) check(await page.locator('#'+id).evaluate(n=>n.getBoundingClientRect().height)>=(width<960?44:40),'rescue action height '+id+width)
    await page.locator('#save-recovery').click(); check(await page.locator('dialog').isVisible(),'save-as explains real write requirement'); await page.keyboard.press('Escape')
    check(await page.locator('#save-recovery').evaluate(n=>document.activeElement===n),'rescue dialog Escape restores opener')
    const downloadPromise = page.waitForEvent('download'); await page.locator('#download-recovery').click(); const download=await downloadPromise
    check(download.suggestedFilename()==='erra-recovery-example.json','honest synthetic export filename')
    const downloaded=await readFile(await download.path(),'utf8')
    check(downloaded==='{\n  "synthetic": true,\n  "records": [{"title": "Preserved example", "count": 24}]\n}\n','synthetic export preserves exact original bytes')
    const preservedText=await page.locator('#recovery-name').textContent()
    await page.locator('#back-to-welcome').click(); check(await page.locator('#welcome').isVisible()&&!await page.locator('#rescue').isVisible(),'Back returns to ordinary welcome')
    check(await page.locator('#welcome-title').evaluate(n=>document.activeElement===n),'Back restores destination heading focus')
    check(await page.locator('#recovery-name').textContent()===preservedText,'Back keeps synthetic preserved copy reference')
    await welcomeGeometry(page,{afterRescue:true,width,theme})
    await page.locator('#open-file').click(); await page.keyboard.press('Escape'); await page.locator('#create-file').click(); await page.keyboard.press('Escape')
    check(await page.locator('#recovery-name').textContent()===preservedText,'ordinary action examples do not erase rescue')
    await page.reload(); check(await page.locator('#rescue').isVisible()&&!await page.locator('#welcome').isVisible(),'explicit unresolved-data fixture scenario restores separate rescue on refresh')
    check(await page.locator('#recovery-name').textContent()===preservedText,'synthetic rescue scenario retains its preserved-copy reference after refresh')
  }
  await ready(page,{state:'rescue-unsupported'}); check(await page.locator('#save-recovery').isDisabled() && await page.locator('#download-recovery').isEnabled(),'unsupported rescue can export without a file handle'); await page.locator('#back-to-welcome').click(); check(await page.locator('#open-file').isDisabled()&&await page.locator('#create-file').isDisabled(),'Back preserves unsupported normal file state')
  await ready(page,{state:'recovery'}); check(await page.locator('#rescue').isVisible()&&!await page.locator('#welcome').isVisible(),'old fixture URL now selects separate rescue, not an embedded fourth action')
  await ready(page,{state:'unsupported'}); await page.keyboard.press('Tab'); check(await page.locator('.skip-link').evaluate(n=>document.activeElement===n),'first Tab skip to content'); await page.keyboard.press('Enter'); check(await page.locator('main').evaluate(n=>document.activeElement===n),'skip focuses main'); check(await page.locator('main:visible').count()===1&&await page.locator('h1:visible').count()===1,'one visible main and heading'); check(await page.locator('#open-file').isDisabled()&&await page.locator('#create-file').isDisabled(),'unsupported file actions disabled')
  check(await page.locator('#unsupported').isVisible(),'unsupported explanation visible'); check(await page.locator('#open-file').getAttribute('aria-describedby')==='unsupported'&&await page.locator('#create-file').getAttribute('aria-describedby')==='unsupported','unsupported accessible description')
  await page.locator('#demo').click(); check(await page.locator('#editing').isVisible(),'demo reaches synthetic editing'); check(await page.locator('#editing-title').evaluate(n=>document.activeElement===n),'explicit demo transition focuses heading'); check(await page.locator('h1:visible').count()===1,'one visible heading after demo')
  for (const width of [1440,960,768,390,320]) for (const theme of ['light','dark']) {
    await page.setViewportSize({width,height:width<500?568:900}); await ready(page,{view:'editing',theme}); await page.locator('#record-status').selectOption('Awaiting a detailed review')
    const m=await page.evaluate(()=>{const q=s=>document.querySelector(s),s=getComputedStyle(q('#record-status')),t=q('#record-status').selectedOptions[0].textContent,c=document.createElement('canvas').getContext('2d');c.font=s.font; return {width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,selectWidth:q('#record-status').clientWidth,textWidth:c.measureText(t).width+parseFloat(s.paddingLeft)+parseFloat(s.paddingRight),dockBorder:getComputedStyle(q('.sample-dock')).borderTopColor,activeBg:getComputedStyle(q('[aria-current]')).backgroundColor,activeBorder:getComputedStyle(q('[aria-current]')).borderTopWidth,inputSize:s.fontSize,appearance:s.appearance,endPadding:parseFloat(s.paddingInlineEnd),selectBg:s.backgroundColor,selectBorder:s.borderTopColor,chevron:getComputedStyle(q('#record-status + svg')).pointerEvents,chevronHidden:q('#record-status + svg').getAttribute('aria-hidden'),tableBorder:getComputedStyle(q('.table-frame')).borderTopColor,count:document.querySelectorAll('#count-input').length}})
    measurements.push({...m,label:'editing-'+width+'-'+theme}); check(!m.overflow,'editing no whole page overflow '+width); check(m.selectWidth>=m.textWidth,'long selected label fits '+width); check(m.count===1,'one editor '+width)
    check(m.dockBorder===rgb(tokens.themes[theme].border)&&m.tableBorder===rgb(tokens.themes[theme].border),'structural roles '+width+theme)
    check(m.activeBg===rgb(tokens.themes[theme].active)&&m.activeBorder==='0px','neutral borderless active nav '+width+theme)
    check(m.appearance==='none'&&m.endPadding>=32&&m.chevron==='none'&&m.chevronHidden==='true','native select normalized with decorative chevron '+width+theme)
    check(m.selectBg===rgb(tokens.themes[theme].elevated)&&m.selectBorder===rgb(tokens.themes[theme]['control-border']),'native select theme roles '+width+theme)
    if(width<960)check(m.inputSize==='16px','mobile input text '+width)
  }
  await ready(page,{view:'editing',theme:'dark'}); await page.emulateMedia({forcedColors:'active'});
  const systemSelect=await page.locator('#record-status').evaluate(n=>({appearance:getComputedStyle(n).appearance,arrow:getComputedStyle(n.nextElementSibling).display,padding:parseFloat(getComputedStyle(n).paddingInlineEnd)})); check(systemSelect.appearance==='auto'&&systemSelect.arrow==='none'&&systemSelect.padding===12,'forced colors retains system select arrow'); await page.emulateMedia({forcedColors:'none'});
  await page.locator('#count-display').click(); await page.locator('#count-input').fill('31'); await page.keyboard.press('Enter'); await page.locator('#edit-record').focus(); await page.waitForFunction(()=>document.querySelector('#count-display').textContent==='31')
  check(await page.locator('#count-display').getAttribute('data-saves')==='1','Enter plus blur writes once')
  check(await page.locator('#edit-record').evaluate(n=>document.activeElement===n),'async Enter completion preserves subsequently chosen focus')
  await page.locator('#count-display').click(); await page.keyboard.press('Enter'); check(await page.locator('#count-display').getAttribute('data-saves')==='1','unchanged value no write')
  await page.locator('#count-display').click(); await page.locator('#count-input').fill('42'); await page.keyboard.press('Escape'); check(await page.locator('#count-display').innerText()==='31','Escape cancels')
  await page.locator('#count-display').click(); await page.locator('#count-input').fill('bad'); await page.keyboard.press('Enter'); check(await page.locator('#count-error').isVisible()&&await page.locator('#count-input').getAttribute('aria-invalid')==='true','invalid remains correctable'); check(await page.locator('#save-error').innerText()===''&&await page.locator('#save-status').innerText()==='','field validation announced once')
  await page.locator('#count-input').fill(''); await page.locator('#edit-record').focus(); check(await page.locator('#count-display').getAttribute('data-saves')==='1','blank blur does not write')
  await page.locator('#count-input').focus(); await page.keyboard.press('Escape'); await page.locator('summary').click(); await page.locator('#save-outcome').selectOption('failure'); await page.locator('#count-display').click(); await page.locator('#count-input').fill('99'); await page.keyboard.press('Enter'); await page.waitForFunction(()=>document.querySelector('#save-status').dataset.state==='failure'); check(await page.locator('#count-input').inputValue()==='99','failed save preserves draft'); check(await page.locator('#save-error').getAttribute('role')==='alert'&&await page.locator('#save-error').innerText()!==''&&await page.locator('#save-status').innerText()==='','actionable save failure separate from polite status'); check(await page.locator('#count-display').getAttribute('data-saves')==='1','failed save no success')
  await page.keyboard.press('Escape'); await page.locator('#save-outcome').selectOption('conflict'); await page.locator('#count-display').click(); await page.locator('#count-input').fill('88'); await page.keyboard.press('Enter'); await page.waitForFunction(()=>document.querySelector('#save-status').dataset.state==='conflict'); check(await page.locator('#count-input').inputValue()==='88','conflict preserves draft'); await page.keyboard.press('Escape')
  await page.locator('#save-outcome').selectOption('success'); await page.locator('#count-display').click(); await page.locator('#count-input').fill('0'); await page.locator('#edit-record').focus(); await page.waitForFunction(()=>document.querySelector('#count-display').textContent==='0'); check(await page.locator('#count-display').getAttribute('data-saves')==='2','explicit zero blur saved once')
  await page.locator('#count-display').click(); await page.locator('#count-input').fill('77'); await page.setViewportSize({width:1440,height:900}); check(await page.locator('#count-input').inputValue()==='77'&&await page.locator('#count-input').evaluate(n=>document.activeElement===n),'resize retains draft and focus'); await page.keyboard.press('Escape')
  const settings=page.locator('#settings-trigger'); await settings.focus(); await page.keyboard.press('Enter');
  check(await settings.evaluate(n=>document.activeElement===n),'disclosure activation retains opener focus')
  check(await settings.getAttribute('aria-expanded')==='true'&&await settings.getAttribute('aria-controls')==='settings','disclosure state and target')
  await page.keyboard.press('Tab'); check(await page.locator('#theme').evaluate(n=>document.activeElement===n),'ordinary Tab enters panel')
  await page.keyboard.press('Shift+Tab'); check(await settings.evaluate(n=>document.activeElement===n),'Shift+Tab returns opener')
  await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); check(await settings.evaluate(n=>document.activeElement===n)&&await settings.getAttribute('aria-expanded')==='false','settings keyboard restores focus')
  await page.keyboard.press('Enter'); await page.locator('#edit-record').focus(); check(await page.locator('#edit-record').evaluate(n=>document.activeElement===n)&&await settings.getAttribute('aria-expanded')==='false','outside focus closes disclosure without focus stealing')
  await settings.focus(); await page.keyboard.press('Enter'); await page.locator('#count-display').click(); check(await page.locator('#count-input').evaluate(n=>document.activeElement===n)&&await settings.getAttribute('aria-expanded')==='false','outside pointer closes disclosure without focus stealing'); await page.keyboard.press('Escape'); await settings.focus()
  const focus=await page.locator('#settings-trigger').evaluate(n=>({width:getComputedStyle(n).outlineWidth,style:getComputedStyle(n).outlineStyle,color:getComputedStyle(n).outlineColor})); check(focus.width==='2px'&&focus.style==='solid'&&focus.color===rgb(tokens.themes.dark.focus),'keyboard focus role')
  await page.reload(); check(await page.locator('#count-display').innerText()==='24','reference has no persistence')
  // Prove this gate rejects representative drift instead of only capturing images.
  await ready(page,{theme:'light'})
  for (const [name,css] of [['padding drift','#welcome{padding:2px}'],['primary border drift','#open-file{border:3px solid red}']]) {
    const before=issues.length, countBefore=measurements.length
    const style=await page.addStyleTag({content:css})
    await welcomeGeometry(page,{mutation:name})
    const detected=issues.splice(before)
    measurements.splice(countBefore)
    await style.evaluate(n=>n.remove())
    assert(detected.length>0,'Regression oracle did not reject '+name)
    mutationChecks.push({name,detected})
  }
  const before=issues.length, countBefore=measurements.length
  await page.locator('.welcome-actions').evaluate(n=>{ const b=document.createElement('button'); b.id='injected-fourth-action'; b.textContent='Continue'; n.append(b) })
  await welcomeGeometry(page,{mutation:'fourth welcome action'})
  const detected=issues.splice(before); measurements.splice(countBefore)
  await page.locator('#injected-fourth-action').evaluate(n=>n.remove())
  assert(detected.some(message=>message.includes('exactly three canonical welcome actions')),'Regression oracle did not reject a fourth welcome action')
  mutationChecks.push({name:'fourth welcome action',detected})
  for (const prefix of ['', '/erra-reference']) {
    const failures=[]
    const responses=response=>{if(!response.ok())failures.push(response.url()+': '+response.status())}
    page.on('response',responses)
    await page.goto(origin+prefix+'/examples/patterns.html?theme=dark'); await page.evaluate(()=>document.fonts.ready)
    await welcomeGeometry(page,{hosting:prefix||'root'})
    await page.locator('#demo').click(); check(await page.locator('#editing').isVisible(),'served demo script works at '+prefix)
    const entryUrl = page.url()
    await page.locator('#count-display').click(); await page.locator('#count-input').fill('31'); await page.keyboard.press('Enter'); await page.waitForFunction(()=>document.querySelector('#count-display').textContent==='31')
    await page.locator('#review-tab').click(); check(await page.locator('#editing').isVisible()&&await page.locator('#ai-review').isVisible(),'local navigation retains the selected synthetic session at '+prefix)
    check(await page.locator('#ai-review').evaluate(n=>getComputedStyle(n).gap==='12px'&&getComputedStyle(n).paddingTop==='16px'),'independent AI-review panel geometry retained at '+prefix)
    await page.locator('#library-tab').click(); check(await page.locator('#count-display').innerText()==='31'&&!await page.locator('#ai-review').isVisible(),'local navigation retains changed synthetic data at '+prefix)
    check(page.url()===entryUrl,'demo and local navigation leave entry URL clean at '+prefix)
    const other = await context.newPage(); await other.goto(entryUrl); await other.evaluate(()=>document.fonts.ready)
    check(await other.locator('#welcome').isVisible()&&!await other.locator('#editing').isVisible(),'fresh tab requires explicit entry at '+prefix)
    check(await page.locator('#editing').isVisible()&&await page.locator('#count-display').innerText()==='31','another tab does not replace existing synthetic session at '+prefix)
    await other.close()
    await page.reload(); await page.evaluate(()=>document.fonts.ready)
    check(await page.locator('#welcome').isVisible()&&!await page.locator('#editing').isVisible(),'normal refresh returns to welcome at '+prefix)
    await welcomeGeometry(page,{refresh:prefix||'root'})
    await page.locator('#demo').click(); check(await page.locator('#count-display').innerText()==='24','fresh explicit demo entry starts with original synthetic value at '+prefix)
    check(failures.length===0,'all reference assets served at '+prefix+': '+failures.join('; '))
    page.off('response',responses)
  }
  await context.close()
  const touch=await fresh({viewport:{width:1440,height:900},hasTouch:true}); await ready(touch.page,{}); await welcomeGeometry(touch.page,{coarse:true},true); await touch.context.close()
  // Chromium default-font preference, not a root CSS override, changes rem media queries.
  const fontContext=await fresh({viewport:{width:1024,height:800}})
  const cdp=await fontContext.context.newCDPSession(fontContext.page)
  for(const size of [12,20]) {
    await cdp.send('Page.setFontSizes',{fontSizes:{standard:size,fixed:size}}); await ready(fontContext.page,{theme:'light'}); await welcomeGeometry(fontContext.page,{defaultFont:size},false,size)
  }
  await fontContext.context.close()
  check(pageErrors.length===0,'no browser errors or outbound requests: '+pageErrors.join('; '))
  assert.deepEqual(issues,[])
  console.log(`PASS ${assertions} deterministic visual/interaction assertions across ${measurements.length} measured configurations. No physical-device or app persistence claim.`)
} finally {
  await writeFile(resolve(out,'results.json'),JSON.stringify({browser:browser.version(),assertions,measurements,issues,pageErrors,mutationChecks},null,2))
  if(issues.length)console.error(issues.slice(0,30))
  await browser.close()
  await new Promise(done=>server.close(done))
}
