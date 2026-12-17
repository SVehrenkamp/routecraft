import { test as base, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const test=base.extend({
 pageErrors:[async({page},use)=>{
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await use(errors)
  expect(errors).toEqual([])
 },{auto:true}]
})

async function seed(page,state,{key='routecraft.odyssey.v1',raw=false}={}){
 await page.goto('/')
 await page.evaluate(({key,value})=>{localStorage.clear();localStorage.setItem(key,value)}, {key,value:raw?state:JSON.stringify(state)})
 await page.reload()
}
async function profile(page){
 await page.getByRole('button',{name:'Profile and settings',exact:true}).click()
 await expect(page.getByRole('dialog',{name:'Your progress',exact:true})).toBeVisible()
}
async function importBackup(page,value){
 await profile(page)
 await page.locator('#file').setInputFiles({name:'progress.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
}
async function writeNote(page,value){
 await page.goto('/#mission/1/0')
 await page.getByRole('button',{name:'Mission note',exact:true}).click()
 await page.getByRole('textbox',{name:'Mission note',exact:true}).fill(value)
 await page.getByRole('button',{name:'Done',exact:true}).click()
}

test('malformed storage preserves a valid note and offers the damaged original for export',async({page})=>{
 await seed(page,{done:0,stars:null,labs:null,notes:{0:'Keep the configuration API.'}})
 await expect(page.getByText('Some saved progress needed recovery.',{exact:false})).toBeVisible()
 await page.getByRole('link',{name:'Start journey',exact:true}).click()
 await expect(page.getByRole('heading',{name:'From Pages to App Router',exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Notebook',exact:true}).click()
 await expect(page.getByText('Keep the configuration API.',{exact:true})).toBeVisible()
 await profile(page)
 await expect(page.getByRole('button',{name:'Export recovery data',exact:true})).toBeVisible()
 await page.reload()
 await profile(page)
 await expect(page.getByRole('button',{name:'Export recovery data',exact:true})).toBeVisible()
})

test('legacy migration preserves bookmarks, settings and notes after a reload',async({page})=>{
 await seed(page,{done:1,started:true,step:0,stars:[0],notes:{0:'Baseline retained.'},sound:false,motion:false})
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Resume journey',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Segments, layouts & state',exact:true})).toBeVisible()
 await page.reload()
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 await page.getByRole('button',{name:'Bookmarks',exact:true}).click()
 await expect(page.getByRole('heading',{name:'From Pages to App Router',exact:true})).toBeVisible()
 await profile(page)
 await expect(page.getByRole('checkbox',{name:'Animated effects',exact:true})).not.toBeChecked()
})

test('a real lab and checkpoint unlock the next mission exactly once',async({page})=>{
 await page.goto('/#mission/1/2')
 await page.getByRole('button',{name:'Check solution',exact:true}).click()
 await expect(page.getByText('0 of 3 correct.',{exact:false})).toBeVisible()
 for(const name of ['app/(store)/brands/[slug]/page.tsx','pages/p/[sku].tsx','app/layout.tsx']){
  await page.getByRole('button',{name,exact:true}).click()
 }
 await page.getByRole('button',{name:'Check solution',exact:true}).click()
 await page.getByRole('link',{name:'Checkpoint',exact:true}).last().click()
 const check=page.getByRole('button',{name:'Check decisions',exact:true})
 const evidence=page.getByRole('button',{name:/Open checkout in a new tab/})
 await page.getByRole('button',{name:/Import the same cart provider/}).click()
 await expect(check).toBeDisabled()
 await evidence.click()
 await check.click()
 await expect(page.getByText(/The roots instantiate separate providers/)).toBeVisible()
 await expect(evidence).toBeDisabled()
 await expect(page.getByRole('button',{name:'0 XP, open progress',exact:true})).toBeVisible()
 await expect(page.getByText('Mission debrief',{exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:/Restore the cart from its session/}).click()
 await check.click()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Mission debrief',exact:true}).click()
 await page.getByRole('link',{name:'Next mission',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Segments, layouts & state',exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
 await page.goto('/#mission/1/3')
 await evidence.click()
 await page.getByRole('button',{name:/Restore the cart from its session/}).click()
 await check.click()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
})

test('review draft rejects samples, saves criteria and reopens after edits',async({page})=>{
 await seed(page,{done:27,started:true})
 await page.goto('/#mission/28/2')
 await page.getByLabel('Recommendation').selectOption('Pilot one route family')
 const review=page.getByRole('button',{name:'Review draft'})
 const responses=[
  'Pilot jackets against Pages with a smaller bundle. Pause if selecting a variant takes longer.',
  'Stream delivery independently, cache public titles and check the store at cart commit.',
  'Proposed gate for the pilot is zero canonical changes on the fixture set.',
  'The release lead switches back to Pages and retests the cart on a wrong-store report.'
 ]
 for(const button of await page.getByRole('button',{name:'Insert example'}).all())await button.click()
 await review.click()
 await expect(page.getByText(/needs a distinct response/)).toBeVisible()
 for(const [i,response] of responses.entries())await page.locator('#brief'+i).fill(response)
 await review.click()
 await expect(page.getByText(/against its criterion/)).toBeVisible()
 for(const box of await page.getByRole('checkbox').all())await box.check()
 await page.reload()
 await review.click()
 await expect(page.getByText('Lab complete')).toBeVisible()
 await page.locator('#brief0').fill(responses[0]+' Hold at 1%.')
 await expect(page.getByText('Lab complete')).toHaveCount(0)
 await expect(page.locator('[data-review="0"]')).not.toBeChecked()
 await page.goto('/#notebook/brief')
 const pending=page.waitForEvent('download')
 await page.getByRole('button',{name:/Export brief/}).click()
 const brief=await readFile(await (await pending).path(),'utf8')
 expect(brief).toContain('Hold at 1%.')
 expect(brief).toContain(responses[3])
})

test('patch answers and a completed lab persist through reload',async({page})=>{
 await seed(page,{done:1,started:true})
 await page.goto('/#mission/2/2')
 for(const [label,value] of [['Read the dynamic segment','await props.params'],['Read the query','await props.searchParams'],['Reset only when the brand changes','slug']]){
  await page.getByRole('textbox',{name:label,exact:true}).fill(value)
 }
 await page.getByRole('button',{name:'Check code',exact:true}).click()
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('textbox',{name:'Read the dynamic segment',exact:true})).toHaveValue('await props.params')
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
})

test('simulation controls record the required exploration and accept a solution',async({page})=>{
 await seed(page,{done:2,started:true})
 await page.goto('/#mission/3/2')
 await page.getByRole('combobox',{name:'Warming strategy',exact:true}).selectOption({label:'Disabled'})
 await expect(page.getByRole('heading',{name:'0 KB speculative transfer',exact:true})).toBeVisible()
 await page.getByRole('combobox',{name:'Warming strategy',exact:true}).selectOption({label:'Focus or hover'})
 await page.getByRole('combobox',{name:'Links with intent',exact:true}).selectOption({label:'8'})
 await expect(page.getByRole('heading',{name:'144 KB speculative transfer',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Check solution',exact:true}).click()
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
})

test('export and import restore a note and settings after subsequent edits',async({page})=>{
 await writeNote(page,'Resolve location outside the product critical path when the contract permits.')
 await profile(page)
 await page.getByRole('checkbox',{name:'Animated effects',exact:true}).uncheck()
 const pending=page.waitForEvent('download')
 await page.getByRole('button',{name:'Export progress',exact:true}).click()
 const download=await pending
 const backup=JSON.parse(await readFile(await download.path(),'utf8'))
 expect(backup.format).toBe('routecraft-2')
 expect(backup.state.notes['pages-to-app']).toContain('Resolve location')
 await page.getByRole('button',{name:'Close',exact:true}).click()
 await writeNote(page,'A later edit.')
 await importBackup(page,backup)
 await page.getByRole('dialog',{name:'Replace saved progress?',exact:true}).getByRole('button',{name:'Import backup',exact:true}).click()
 await page.getByRole('link',{name:'Notebook',exact:true}).click()
 await expect(page.getByText('Resolve location outside the product critical path when the contract permits.',{exact:true})).toBeVisible()
 await expect(page.getByText('A later edit.',{exact:true})).toHaveCount(0)
 await profile(page)
 await expect(page.getByRole('checkbox',{name:'Animated effects',exact:true})).not.toBeChecked()
})

test('invalid backup import leaves the existing note intact',async({page})=>{
 await writeNote(page,'Do not replace my work.')
 await importBackup(page,{format:'unknown',state:{}})
 await expect(page.getByRole('dialog',{name:'Invalid backup',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Close',exact:true}).click()
 await page.getByRole('link',{name:'Notebook',exact:true}).click()
 await expect(page.getByText('Do not replace my work.',{exact:true})).toBeVisible()
})

test('navigation and filter selection expose their state to keyboard and assistive technology',async({page})=>{
 await page.goto('/#mission/1/0')
 await expect(page.getByRole('link',{name:'Briefing',exact:true})).toHaveAttribute('aria-current','step')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 await page.getByRole('button',{name:'Your migration',exact:true}).click()
 await expect(page.getByRole('button',{name:'Your migration',exact:true})).toHaveAttribute('aria-pressed','true')
 await expect(page.getByRole('button',{name:'All topics',exact:true})).toHaveAttribute('aria-pressed','false')
 const trigger=page.getByRole('button',{name:'Profile and settings',exact:true})
 await trigger.press('Enter')
 await expect(page.getByRole('dialog',{name:'Your progress',exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Close',exact:true}).press('Escape')
 await expect(trigger).toBeFocused()
})

test('the Field Guide exposes the recovery experiment before mission 16 unlocks',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 await page.getByRole('button',{name:/^16 .*Failures, redirects & recovery/}).click()
 const lab=page.getByRole('link',{name:/Open recovery lab/})
 await expect(lab).toBeVisible()
 await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/recovery')
 await expect(page.locator('.tip').getByText('Retry server request',{exact:true})).toBeVisible()
})

test('the Field Guide links server writes, query retirement and cache invalidation to the cart lab',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^08 .*Server Actions/,/^11 .*Remove React Query hydration/,/^19 .*Invalidate after a write/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const forge=page.getByRole('link',{name:/Protect the cart in The Forge/})
  await expect(forge).toBeVisible()
  await expect(forge).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge/cart')
  const lab=page.getByRole('link',{name:/Open transaction consistency lab/})
  await expect(lab).toBeVisible()
  await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/migration/cart')
  await topic.click()
 }
})

test('the Field Guide offers the Forge streaming exercise',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^12 .*Dismantle ProductContext/,/^15 .*Stream the critical path/,/^25 .*Performance that shoppers feel/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const link=page.getByRole('link',{name:/Practice in The Forge/})
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge')
  await topic.click()
 }
})

test('the Field Guide connects the performance lab to streaming and measurement',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^15 .*Stream the critical path/,/^25 .*Performance that shoppers feel/,/^26 .*Instrument the migration/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const link=page.getByRole('link',{name:/Open performance engineering lab/})
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href','http://127.0.0.1:3000/migration/performance')
  await topic.click()
 }
})

test('the Field Guide exposes the navigation lifecycle inspector',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^02 .*Segments, layouts/,/^03 .*Navigation & prefetching/,/^12 .*Dismantle ProductContext/,/^17 .*Find the stale layer/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const forge=page.getByRole('link',{name:/Navigate between products in The Forge/})
  await expect(forge).toBeVisible()
  await expect(forge).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge/navigation')
  const link=page.getByRole('link',{name:/Open navigation lifecycle inspector/})
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href','http://127.0.0.1:3000/migration/navigation')
  await topic.click()
 }
})

test('rendering lessons link to the configuration lab from the Field Guide',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^06 .*Draw the client boundary/,/^10 .*Render one configuration safely/,/^12 .*Dismantle ProductContext/,/^15 .*Stream the critical path/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const forge=page.getByRole('link',{name:/Build a server registry in The Forge/})
  await expect(forge).toBeVisible()
  await expect(forge).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge/config')
  const lab=page.getByRole('link',{name:/Open configuration-driven rendering lab/})
  await expect(lab).toBeVisible()
  await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/migration/config')
  await topic.click()
 }
})

test('client boundary and dependency retirement topics link to the import graph',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^06 .*Draw the client boundary/,/^11 .*Remove React Query hydration/,/^12 .*Dismantle ProductContext/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const forge=page.getByRole('link',{name:/Retire React Query in The Forge/})
  await expect(forge).toBeVisible()
  await expect(forge).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge/query')
  const lab=page.getByRole('link',{name:/Open client import graph/})
  await expect(lab).toBeVisible()
  await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/migration/imports')
  await topic.click()
 }
})

test('the Field Guide connects cache layers, invalidation and CDN policy to the inspector',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^17 .*Find the stale layer/,/^19 .*Invalidate after a write/,/^20 .*CDN keys/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const forge=page.getByRole('link',{name:/Fix the cache leak in The Forge/})
  await expect(forge).toBeVisible()
  await expect(forge).toHaveAttribute('href','http://127.0.0.1:3000/migration/forge/cache')
  const lab=page.getByRole('link',{name:/Open cache inspector/})
  await expect(lab).toBeVisible()
  await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/migration/cache')
  await topic.click()
 }
})

test('location and identity experiments are reachable from the Field Guide and capstone',async({page})=>{
 const url='http://127.0.0.1:3000/migration/location'
 for(const id of [9,15,17,18,25]){
  await page.goto('/#guide/'+id)
  const link=page.getByRole('link',{name:/Open location & identity lab/})
  await expect(link).toBeVisible()
  await expect(link).toHaveAttribute('href',url)
 }
 await page.goto('/#capstone')
 await expect(page.getByRole('link',{name:/Location & identity/})).toHaveAttribute('href',url)
})

test('both SEO topics open the local response inspector from the Field Guide',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('link',{name:'Field Guide',exact:true}).click()
 for(const title of [/^21 .*Metadata & canonical parity/,/^22 .*Bot rendering & HTTP status/]){
  const topic=page.getByRole('button',{name:title})
  await topic.click()
  const lab=page.getByRole('link',{name:/Open SEO response inspector/})
  await expect(lab).toBeVisible()
  await expect(lab).toHaveAttribute('href','http://127.0.0.1:3000/migration/seo')
  await topic.click()
 }
})

test('unavailable browser storage leaves the workshop and export accessible',async({page})=>{
 await page.addInitScript(()=>{
  Storage.prototype.getItem=function(){throw Error('Storage disabled for this test')}
  Storage.prototype.setItem=function(){throw Error('Storage disabled for this test')}
 })
 await page.goto('/')
 await expect(page.getByText('Storage is unavailable.',{exact:false})).toBeVisible()
 await page.getByRole('link',{name:'Start journey',exact:true}).click()
 await expect(page.getByRole('heading',{name:'From Pages to App Router',exact:true})).toBeVisible()
 await profile(page)
 await expect(page.getByRole('button',{name:'Export progress',exact:true})).toBeEnabled()
})

test('a write failure during note autosave is announced and the note remains exportable',async({page})=>{
 await page.goto('/#mission/1/0')
 await page.getByRole('button',{name:'Mission note',exact:true}).click()
 await page.evaluate(()=>{Storage.prototype.setItem=function(){throw Error('Quota exceeded for this test')}})
 await page.getByRole('textbox',{name:'Mission note',exact:true}).fill('Keep this unsaved decision.')
 await expect(page.getByText('Autosave unavailable. Export your progress before closing this tab.',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:'Done',exact:true}).click()
 await profile(page)
 const pending=page.waitForEvent('download')
 await page.getByRole('button',{name:'Export progress',exact:true}).click()
 const backup=JSON.parse(await readFile(await (await pending).path(),'utf8'))
 expect(backup.state.notes['pages-to-app']).toBe('Keep this unsaved decision.')
})
