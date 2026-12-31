import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { access, readFile, readdir } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { generateCSS, readTokens, cssPath } from './generate-tokens.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const tokens = await readTokens()
const standard = JSON.parse(await readFile(resolve(root, 'standard.json'), 'utf8'))
let assertions = 0
const check = (condition, message) => { assert.ok(condition, message); assertions++ }
const equal = (actual, expected, label) => { assert.deepEqual(actual, expected, label); assertions++ }
const keys = (object, required, label) => equal(Object.keys(object).sort(), [...required].sort(), label)

keys(tokens, ['schemaVersion','version','layout','navigation','control','typography','themes','brands'], 'token top-level structure')
equal(tokens.schemaVersion, 1, 'token schema version')
keys(standard, ['schemaVersion','version','tokenVersion','status','patterns','navigation','welcome'], 'standard metadata')
equal(standard.schemaVersion, 1, 'standard schema')
equal(standard.version, '1.1.0', 'additive standard version')
equal(standard.tokenVersion, tokens.version, 'declared token contract')
equal(tokens.version, '1.0.0', 'unchanged token contract version')
equal(standard.status, 'review-candidate', 'truthful release status')
equal(standard.navigation, {maxVisibleBarItems:4,moreCountsAsItem:true,overflowDirectLimit:3,legacyV1DesktopMaxItems:'compatibility-ceiling-only'}, 'authoritative visible-bar policy')
equal(standard.navigation.overflowDirectLimit, standard.navigation.maxVisibleBarItems-1, 'More is one of four slots')
check(standard.navigation.maxVisibleBarItems <= tokens.navigation['max-items-desktop'] && standard.navigation.maxVisibleBarItems <= tokens.navigation['max-items-mobile'], 'policy respects legacy compatibility ceilings')
check((await readFile(resolve(root,'examples/index.html'),'utf8')).includes(`data-max-visible-bar-items="${standard.navigation.maxVisibleBarItems}"`), 'standalone specimen matches authoritative policy')
equal(standard.welcome, {normalActions:['Open existing file','Create new file','Try demo'],normalActionCount:3,scope:'file-only-apps',freshLaunch:'welcome',browserRefresh:'welcome',closeSwitch:'welcome',automaticFileOpen:false,inSessionNavigation:'retain-active-file',normalResume:false,normalRecovery:false,legacyRescue:'separate-exceptional-view',rescueBackPreservesData:true}, 'authoritative three-action welcome, explicit file selection and non-destructive legacy rescue')
check(/^\d+\.\d+\.\d+$/.test(tokens.version), 'semantic version')

// Explicit v1 contract assertions. These deliberately catch accidental drift,
// not replace tokens.json as the source. A reviewed standard change must update
// the normative version, relevant assertions and documentation together.
const geometry = {
  layout: {
    'max-width':'1200px','gutter-desktop':'24px','gutter-mobile':'16px','header-desktop':'82px','header-mobile':'76px',
    'page-top':'8px','heading-gap':'12px','section-gap':'16px','card-padding-desktop':'20px','card-padding-mobile':'16px',
    'card-radius-desktop':'24px','card-radius-mobile':'16px','kpi-min-height-desktop':'156px',
    'dialog-max-width':'560px','sidebar-width':'220px',
  },
  navigation: {
    'dock-desktop':'50px','dock-mobile':'62px','dock-padding-desktop':'4px','dock-padding-mobile':'6px','dock-border':'1px',
    'item-desktop':'40px','item-mobile':'48px','item-gap':'2px','outer-gap':'16px','bottom-offset':'12px',
    // Frozen v1.0 artifact values only; the active bar policy above is four.
    'max-items-desktop':5,'max-items-mobile':4,
  },
  control: {
    'height-desktop':'40px','height-touch':'44px','input-radius':'12px','pill-radius':'999px','brand-mark':'24px',
    icon:'18px','focus-width':'2px','focus-offset':'2px',
  },
  typography: {
    family:"'Plus Jakarta Sans', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    'weight-regular':400,'weight-medium':500,'weight-semibold':600,'weight-bold':700,
    'heading-size':'20px','heading-line':'26px','subheading-size':'16px','body-size':'14px','navigation-size':'14px',
    'meta-size':'12px','mobile-input-size':'16px','kpi-desktop-size':'30px','kpi-mobile-size':'24px',
    'line-height':1.5,'brand-size':'16px','navigation-mobile-size':'12px',
  },
}
for (const [group, values] of Object.entries(geometry)) equal(tokens[group],values,'v1 '+group+' contract')
const px = value => Number.parseFloat(value)
for (const mode of ['desktop','mobile']) {
  equal(px(tokens.navigation['dock-'+mode]),px(tokens.navigation['item-'+mode])+2*(px(tokens.navigation['dock-padding-'+mode])+px(tokens.navigation['dock-border'])),mode+' dock box model')
}
check(px(tokens.navigation['item-mobile'])>=px(tokens.control['height-touch']),'mobile nav touch target')
equal(px(tokens.layout['header-desktop'])+px(tokens.layout['page-top'])+px(tokens.typography['heading-line'])+px(tokens.layout['heading-gap']),128,'ordinary desktop first-content rhythm')
check(px(tokens.layout['card-radius-desktop'])!==px(tokens.layout['card-padding-desktop']),'radius and padding are separate roles')

const commonRoles = ['canvas','surface','elevated','subtle','border','control-border','ink','secondary','muted','focus','active','active-ink','success','warning','danger','info']
const paletteCore = {
  light:{canvas:'#F6F7F9',surface:'#FFFFFF',elevated:'#FFFFFF',subtle:'#EEF0F3',border:'#E6E8EC',ink:'#111111',active:'#1F2937','active-ink':'#FFFFFF'},
  dark:{canvas:'#0F1115',surface:'#171A21',elevated:'#1E222B',subtle:'#222731',border:'#2A303C',ink:'#F3F4F6',active:'#F3F4F6','active-ink':'#111111'},
}
const hex = /^#[0-9A-F]{6}$/
function luminance(color) {
  const [r,g,b]=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
function ratio(a,b) { const v=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (v[0]+.05)/(v[1]+.05) }
let minimumText=Infinity,minimumControl=Infinity,minimumAccent=Infinity
keys(tokens.themes,['light','dark'],'theme names')
for (const [name,palette] of Object.entries(tokens.themes)) {
  keys(palette,commonRoles,name+' theme roles')
  for (const value of Object.values(palette)) check(hex.test(value),name+' hex role '+value)
  for (const [role,value] of Object.entries(paletteCore[name])) equal(palette[role],value,name+' shared '+role)
  for (const background of ['canvas','surface','elevated','subtle']) {
    for (const role of ['ink','secondary','muted','success','warning','danger','info']) {
      const score=ratio(palette[role],palette[background])
      check(score>=4.5,`${name} ${role}/${background} contrast ${score.toFixed(2)} < 4.5`)
      minimumText=Math.min(minimumText,score)
    }
    for (const role of ['control-border','focus','active']) {
      const score=ratio(palette[role],palette[background])
      check(score>=3,`${name} ${role}/${background} contrast ${score.toFixed(2)} < 3`)
      minimumControl=Math.min(minimumControl,score)
    }
  }
  check(ratio(palette.active,palette['active-ink'])>=4.5,name+' neutral selected navigation ink')
}
const existingBrands={finerra:'#F5B82E',gimerra:'#FF8A4C',filmerra:'#A78BFA'}
for(const [brand,accent] of Object.entries(existingBrands)) equal(tokens.brands[brand]?.accent,accent,brand+' approved accent')
for (const [brand,palette] of Object.entries(tokens.brands)) {
  check(/^[a-z][a-z0-9-]*$/.test(brand),'brand key must be a valid selector value')
  keys(palette,['accent','accent-ink'],brand+' roles')
  for(const value of Object.values(palette))check(hex.test(value),brand+' hex color')
  const score=ratio(palette.accent,palette['accent-ink'])
  check(score>=4.5,brand+' accent ink contrast')
  minimumAccent=Math.min(minimumAccent,score)
  for(const theme of Object.values(tokens.themes)) check(palette.accent!==theme.active,brand+' accent is not neutral active nav')
}
const css = await readFile(cssPath, 'utf8')
equal(css,generateCSS(tokens),'tokens.css drift; run node scripts/generate-tokens.mjs after a reviewed token edit')
equal(createHash('sha256').update(css).digest('hex'),'25536628083ddd5af55b8bc5dd280cb1beb88bf76ef49507bdc58582ca7252f7','v1.1 preserves canonical generated CSS bytes')
equal(createHash('sha256').update(await readFile(resolve(root,'tokens.json'))).digest('hex'),'74cb16c1e6c71507c6f30a6cf46109b74263af96652a39f1561082f3d751f351','v1.1 preserves canonical JSON bytes')
const declared = new Set([...css.matchAll(/(--erra-[a-z0-9-]+):/g)].map(m=>m[1]))
for (const group of ['layout','navigation','control','typography']) {
  for (const key of Object.keys(tokens[group])) check(declared.has('--erra-'+group+'-'+key),'missing token '+group+'/'+key)
}
for (const role of commonRoles) check(declared.has('--erra-color-'+role),'missing theme mapping '+role)
for (const role of ['accent','accent-ink']) check(declared.has('--erra-'+role),'missing brand role '+role)

const required=['standard.json','docs/patterns.md','docs/repository-layout.md','docs/validation-v1.1.md','examples/patterns.html','examples/patterns.css','examples/select-control.css','examples/patterns.js','scripts/check-patterns.mjs','tests/fixtures/pattern-contracts.json','tests/fixtures/navigation-contracts.json','tests/browser/package-lock.json','README.md','DESIGN.md','AGENTS.md','CHANGELOG.md','docs/components.md','docs/navigation.md','docs/adoption.md','docs/qa-checklist.md','docs/baseline-validation.md','examples/README.md','examples/index.html','examples/specimen.css','examples/specimen.js','examples/fonts/OFL.txt','scripts/check-specimen.mjs','.github/workflows/verify.yml']
for (const path of required) { await access(resolve(root,path)); assertions++ }
for (const path of ['README.md','DESIGN.md','CHANGELOG.md']) check((await readFile(resolve(root,path),'utf8')).includes(standard.version),path+' version')
check((await readFile(resolve(root,'examples/index.html'),'utf8')).includes('Erra v'+standard.version),'specimen version')
async function files(dir) {
  const entries=await readdir(dir,{withFileTypes:true})
  const output=[]
  for (const e of entries) {
    if(['.git','.local','node_modules'].includes(e.name))continue
    const path=resolve(dir,e.name)
    if(e.isDirectory())output.push(...await files(path));else if(/\.(md|html|css)$/.test(e.name))output.push(path)
  }
  return output
}
let linkCount=0, tokenRefs=0
async function localLink(from,target) {
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target))return // external references are not fetched by CI
  const [rawPath,fragment] = target.split('#',2)
  const path = rawPath.split('?',1)[0]
  const destination=path?resolve(dirname(from),decodeURIComponent(path)):from
  const fromRoot=relative(root,destination)
  check(fromRoot!=='..'&&!fromRoot.startsWith('..'+sep),'link escapes repo: '+target)
  await access(destination).catch(()=>{throw new Error('Broken local link: '+relative(root,from)+' -> '+target)})
  if(fragment && /\.html$/.test(destination)) {
    const contents=await readFile(destination,'utf8')
    check(contents.includes('id="'+decodeURIComponent(fragment)+'"'),'missing HTML anchor '+target)
  }
  linkCount++
}
for (const path of await files(root)) {
  const content=await readFile(path,'utf8')
  const extension=path.split('.').at(-1)
  const links=extension==='md'
    ? [...content.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map(m=>m[1])
    : extension==='html'
      ? [...content.matchAll(/\b(?:href|src)="([^"]+)"/g)].map(m=>m[1])
      : [...content.matchAll(/url\(['"]?([^'"\s)]+)['"]?\)/g)].map(m=>m[1])
  for(const target of links) await localLink(path,target)
  for(const m of content.matchAll(/var\((--erra-[a-z0-9-]+)/g)) {check(declared.has(m[1]),'undefined token '+m[1]+' in '+relative(root,path));tokenRefs++}
}
for (const path of ['examples/patterns.js','scripts/check-patterns.mjs']) execFileSync(process.execPath,['--check',resolve(root,path)])
const fixture=JSON.parse(await readFile(resolve(root,'tests/fixtures/pattern-contracts.json'),'utf8'))
equal(fixture.standardVersion,standard.version,'fixture standard version')
equal(fixture.welcome.normalActions,standard.welcome.normalActions,'welcome action fixture matches standard')
equal(fixture.welcome.maxWidth,parseFloat(tokens.layout['dialog-max-width']),'fixture welcome width')
const navigationFixture = JSON.parse(await readFile(resolve(root,'tests/fixtures/navigation-contracts.json'),'utf8'))
equal(navigationFixture.maxVisibleBarItems,standard.navigation.maxVisibleBarItems,'navigation fixture policy')
equal(navigationFixture.finerra.priorityLabels,['Overview','Wealth','Self-Debt','More'],'Finerra stable primary bar')
equal(navigationFixture.finerra.overflowLabels,['Self-Plan','Insights'],'Finerra ordered overflow')
execFileSync(process.execPath,['--check',resolve(root,'examples/specimen.js')])
execFileSync(process.execPath,['--check',resolve(root,'scripts/check-specimen.mjs')])
console.log(`Erra ${standard.version} (tokens ${tokens.version}): PASS — ${assertions} contract assertions, ${declared.size} unique CSS token names, ${linkCount} local links, ${tokenRefs} token references.`)
console.log(`Minimum palette contrast: normal/semantic text ${minimumText.toFixed(2)}:1, control/focus/active ${minimumControl.toFixed(2)}:1, brand ink ${minimumAccent.toFixed(2)}:1.`)
console.log('Generated CSS is exact; specimen JavaScript parses; actual browser QA remains separate.')
