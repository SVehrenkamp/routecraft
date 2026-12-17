import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import Sequence from '../../retail-lab/migration/course-contract.cjs'

test('design, partial evidence, incident review and export stay separate from mission XP',async({page})=>{
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('/')
 await page.getByRole('link',{name:'Capstone',exact:true}).click()
 const field=key=>page.locator('[data-summit="'+key+'"]')
 const phase=name=>page.getByRole('navigation',{name:'Capstone phases'}).getByRole('link',{name})
 const fill=async key=>field(key).fill(key+' · Explain the delivery wait, identify the owner and define a measurable business outcome.')
 for(const key of ['architecture','isolation','hypothesis'])await fill(key)
 await phase('Build').click()
 await expect(page.getByText('npm run capstone:grade',{exact:true})).toBeVisible()
 await phase('Validate').click()
 const report={format:'routecraft-summit-1',implementation:'workspace',completedAt:'2026-12-16T18:30:00Z',
  sourceDigest:'a'.repeat(64),metrics:{reads:1,locations:1,pagesMs:1050,productMs:172,deliveryMs:1012},
  checks:Sequence.summit.gates.map(([id])=>({id,passed:id!=='privacy'}))}
 async function upload(data){
  await page.locator('#summit-report').setInputFiles({name:'summit.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 }
 await upload(report)
 await expect(page.getByRole('heading',{name:'7 of 8 gates passed'})).toBeVisible()
 await upload({...report,implementation:'reference'})
 await expect(page.getByRole('alert')).toContainText('workspace report')
 await phase('Defend').click()
 await expect(page.getByText('Bring a verified build')).toBeVisible()
 await phase('Validate').click()
 report.checks.forEach(c=>c.passed=true)
 await upload(report)
 await expect(page.getByRole('heading',{name:'8 of 8 gates passed'})).toBeVisible()
 await expect(page.getByText('172 ms',{exact:true})).toBeVisible()
 await phase('Defend').click()
 for(const [key,gate] of Object.entries({engineering:'critical-path',commerce:'privacy',leadership:'purchase'})){
  await field(key+'Gate').selectOption(gate)
  await fill(key)
 }
 const seal=page.getByRole('button',{name:'Seal defense'})
 await field('position').selectOption('Expand the pilot')
 await field('reviewed').check()
 await seal.click()
 await expect(page.locator('#summit-status')).toContainText('stop rule')
 await field('position').selectOption('Roll back the canary')
 await field('reviewed').check()
 await seal.click()
 await page.reload()
 await expect(seal).toBeDisabled()
 await expect(page.getByRole('button',{name:'0 XP, open progress'})).toBeVisible()
 const pending=page.waitForEvent('download')
 await page.getByRole('button',{name:'Export review packet'}).click()
 const text=await readFile(await (await pending).path(),'utf8')
 for(const value of ['Roll back the canary','architecture · Explain','172 ms','Self-review complete',report.sourceDigest])
  expect(text).toContain(value)
 await field('commerce').fill('New decision')
 await expect(seal).toBeEnabled()
 await expect(field('reviewed')).not.toBeChecked()
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy()
 expect(errors).toEqual([])
})
