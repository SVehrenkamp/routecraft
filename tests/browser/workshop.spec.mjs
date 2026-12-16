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
 await page.getByRole('button',{name:/Prefetch the checkout link earlier/}).click()
 await page.getByRole('button',{name:'Check answer',exact:true}).click()
 await expect(page.getByText('Try again.',{exact:true})).toBeVisible()
 await page.getByRole('button',{name:/Restore the cart from its session/}).click()
 await page.getByRole('button',{name:'Check answer',exact:true}).click()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Mission debrief',exact:true}).click()
 await page.getByRole('link',{name:'Next mission',exact:true}).click()
 await expect(page.getByRole('heading',{name:'Segments, layouts & state',exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
 await page.goto('/#mission/1/3')
 await page.getByRole('button',{name:/Restore the cart from its session/}).click()
 await page.getByRole('button',{name:'Check answer',exact:true}).click()
 await expect(page.getByRole('button',{name:'100 XP, open progress',exact:true})).toBeVisible()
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
