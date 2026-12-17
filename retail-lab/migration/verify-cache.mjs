import assert from 'node:assert/strict'
import { labCookie } from '../lib/migration/cache-policy.mjs'

export async function verifyCache(browser,base){
 const guest=await browser.newPage(),member=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[]
 for(const page of [guest,member]){
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
 }
 const click=(page,name)=>page.getByRole('button',{name,exact:true}).click()
 const choose=(page,name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value)
 async function check(page,n,expected){
  const latest=page.locator('.ci-history tbody tr').first()
  await latest.getByRole('cell',{name:'#'+n,exact:true}).waitFor()
  const cells=await latest.locator('td').allTextContents()
  assert.deepEqual(cells.slice(1),expected)
  assert.match(await page.locator('.ci-path').innerText(),/2 → 1/)
 }
 const visitor=async page=>(await page.context().cookies()).find(c=>c.name===labCookie('visitor'))?.value
 const west=['anonymous','cookie','west','north','split','Hit','0','1','r1 / r1']
 const east=['member','account','east','north','split','Hit','0','1','r1 / r1']
 try{
  const response=await guest.goto(base+'/migration/cache')
  assert.match(response.headers()['cache-control'],/private.*no-store/)
  await check(guest,1,['anonymous','request','none','north','split','Miss','1','1','r1 / r1'])
  const url=guest.url()
  await click(guest,'Guest · West')
  await click(guest,'Apply & refresh')
  await check(guest,2,west)
  const original=await visitor(guest)
  assert(original)
  await choose(guest,'Visitor ID','rotate')
  await click(guest,'Apply & refresh')
  await check(guest,3,west)
  assert.notEqual(await visitor(guest),original)
  const html=await (await guest.request.get(url)).text()
  assert(!html.includes(await visitor(guest)))
  const cookies=await guest.context().cookies()
  assert(cookies.every(cookie=>cookie.httpOnly&&cookie.path===new URL(url).pathname))
  assert(cookies.find(c=>c.name===labCookie('preferred')).expires>0)
  assert.equal(cookies.find(c=>c.name===labCookie('sdd')).expires,-1)

  await member.goto(url)
  await check(member,1,['anonymous','request','none','north','split','Hit','0','1','r1 / r1'])
  await click(member,'Member · East')
  await click(member,'Apply & refresh')
  await check(member,2,east)
  await member.getByText('Collision found',{exact:true}).waitFor()
  assert(await member.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await click(guest,'Refresh route')
  await check(guest,4,west)

  await click(member,'Publish revision')
  await member.locator('.ci-hint.stale').waitFor()
  await check(member,2,east)
  await click(guest,'Refresh route')
  await check(guest,5,[...west.slice(0,-1),'r1 / r2'])
  await click(member,'Expire tag')
  await member.getByText(/The tag expired on the server/).waitFor()
  await check(member,2,east)
  await click(guest,'Refresh route')
  await check(guest,6,[...west.slice(0,5),'Miss','1','1','r2 / r2'])
  await click(member,'Refresh route')
  await check(member,3,[...east.slice(0,-1),'r2 / r2'])

  await choose(member,'Public market','south')
  await click(member,'Apply & refresh')
  await check(member,4,['member','account','east','south','split','Miss','1','1','r1 / r1'])
  await choose(member,'Response and proposed shared key','sku')
  await member.getByText('Collision found',{exact:true}).waitFor()
  await choose(member,'Response and proposed shared key','safe')
  await member.getByText('Safe for this public fixture',{exact:true}).waitFor()
  await choose(member,'Page contract','mixed')
  await choose(member,'Session SDD store','none')
  await click(member,'Apply & refresh')
  const privateRow=['member','account','south','south','mixed','Bypass','1','1','r1 / r1']
  await check(member,5,privateRow)
  await click(member,'Refresh route')
  await check(member,6,privateRow)
  assert.equal((await member.request.post(url+'/control',{data:{action:'expire',market:'north'}})).status(),409)
  await guest.getByRole('link',{name:/Visit static control/}).click()
  await guest.getByText(/x-nextjs-cache: HIT/).waitFor()
  await click(guest,'Back to inspector')
  await guest.getByText(/Back restored the same render/).waitFor()
  assert.deepEqual(errors,[])
 }finally{await guest.close();await member.close()}
}
