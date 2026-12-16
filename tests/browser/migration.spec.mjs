import { test,expect } from '@playwright/test'

function evidence(implementation='workspace'){
 return {format:'routecraft-migration-evidence-1',suiteVersion:1,implementation,missionId:'retire-get-initial-props',completedAt:'2026-12-16T12:00:00.000Z',sourceDigest:'a'.repeat(64),checks:['cookie-policy','visitor-authority','request-reuse'].map(id=>({id,passed:true}))}
}
async function openLab(page,done=8){
 await page.goto('/')
 await page.evaluate(done=>{
  localStorage.clear()
  localStorage.setItem('routecraft.odyssey.v1',JSON.stringify({done,started:true,labs:{8:{v:[0,0,0],passed:true}}}))
 },done)
 await page.reload()
 await page.goto('/#mission/9/2')
 await expect(page.getByRole('heading',{name:'Own one request snapshot',exact:true})).toBeVisible()
}
async function upload(page,value){
 await page.locator('#projectEvidence').setInputFiles({name:'evidence.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
}

test('a historical preflight pass and a reference receipt do not bypass the executable lab',async({page})=>{
 await openLab(page)
 await page.getByRole('link',{name:'Checkpoint',exact:true}).click()
 await expect(page.getByText('Complete the lab to unlock this checkpoint.',{exact:true})).toBeVisible()
 await upload(page,evidence('reference'))
 await expect(page.getByText('Choose successful workspace evidence for this mission and suite version.',{exact:true})).toBeVisible()
 await expect(page.getByText('Lab complete',{exact:true})).toHaveCount(0)
 await page.goto('/#mission/9/3')
 await expect(page.getByRole('heading',{name:'Own one request snapshot',exact:true})).toBeVisible()
})

test('successful workspace evidence unlocks the checkpoint and survives reload',async({page})=>{
 await openLab(page)
 await upload(page,evidence())
 await expect(page.getByText('Verified workspace snapshot',{exact:true})).toBeVisible()
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
 await page.reload()
 await expect(page.getByText('Verified workspace snapshot',{exact:true})).toBeVisible()
 await expect(page.getByText('Lab complete',{exact:true})).toBeVisible()
 await page.getByRole('link',{name:'Checkpoint',exact:true}).last().click()
 await expect(page.getByRole('heading',{name:/A Pages link transition worked even when ctx.req was absent/})).toBeVisible()
 await expect(page.getByRole('button',{name:'800 XP, open progress',exact:true})).toBeVisible()
})

test('existing course completion retains XP without inventing implementation evidence',async({page})=>{
 await openLab(page,9)
 await expect(page.getByRole('button',{name:'900 XP, open progress',exact:true})).toBeVisible()
 await expect(page.getByText('No verified workspace evidence imported yet.',{exact:true})).toBeVisible()
 await expect(page.getByText('Lab complete',{exact:true})).toHaveCount(0)
})
