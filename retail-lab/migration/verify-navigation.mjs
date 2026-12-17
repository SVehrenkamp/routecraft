import assert from 'node:assert/strict'

export async function verifyNavigation(browser,base){
 const page=await browser.newPage({viewport:{width:1280,height:960}})
 page.setDefaultTimeout(10000)
 const network=[],errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('request',request=>{
  const url=new URL(request.url())
  if(!/\/navigation\/[a-f0-9]{32}\/(atlas|alpine)$/.test(url.pathname))return
  network.push(request.resourceType()==='document'?'Document':request.headers().rsc==='1'?'1 RSC':'Unexpected')
 })
 const button=name=>page.getByRole('button',{name,exact:true})
 const state=()=>page.locator('.nv-tree b').allTextContents()
 const markers=()=>page.locator('.nv-tree small').allTextContents()
 const latest=page.locator('.nv-list button').first()
 let count=0
 async function event(action,expected){
  await page.waitForFunction(n=>document.querySelector('.nv-list button small')?.textContent===String(n),++count)
  assert((await latest.innerText()).includes(action))
  const [route,...deltas]=await page.locator('.nv-counts b').allTextContents()
  assert.equal(route,network.shift()||'None observed')
  assert.equal(network.length,0)
  if(expected)assert.deepEqual(deltas,expected)
  return route
 }
 async function click(name,action,expected){
  await button(name).click()
  return event(action,expected)
 }
 const none=['0','0','0'],cold=['+1','+1','+1'],warm=['+1','0','+1']
 try{
  await page.goto(base+'/migration/navigation')
  assert.equal(await event('Open',cold),'Document')
  const atlas=await markers()
  await click('+ Compare','Compare list',none)
  await click('M','Pick size',none)
  assert.deepEqual(await state(),['atlas','atlas · r1','M'])
  await page.getByRole('link',{name:/View Alpine/}).click()
  assert.equal(await event('Product link',cold),'1 RSC')
  const alpine=await markers()
  assert.equal(atlas[0],alpine[0])
  assert.notEqual(atlas[2],alpine[2])
  assert.deepEqual(await state(),['atlas','alpine · r1','Unset'])
  await click('West','Store cookie',none)
  await page.goBack()
  const back=await event('Back')
  assert.match(page.url(),/\/atlas$/)
  assert.equal((await markers())[0],atlas[0])
  assert.deepEqual(await state(),['atlas','atlas · r1','Unset'])
  if(back==='None observed'){
   assert.match(await page.locator('.nv-notice').innerText(),/Restored view.*North.*West/)
   assert.deepEqual((await page.locator('.nv-counts b').allTextContents()).slice(1),none)
  }
  await click('S','Pick size',none)
  const before=await markers()
  await click('Refresh route','Refresh',warm)
  assert.deepEqual(await markers(),before)
  assert.equal((await state())[2],'S')
  assert.equal(await page.locator('.nv-delivery b').innerText(),'West')
  await click('Publish +$1','Publish',none)
  await click('Refresh route','Refresh',warm)
  assert.match(await page.locator('.nv-notice').innerText(),/r1.*r2/)
  await click('Expire tag','Expire tag',none)
  await click('Refresh route','Refresh',cold)
  assert.deepEqual(await state(),['atlas','atlas · r2','S'])
  assert.equal(await page.locator('.nv-hero strong').innerText(),'$90.00')
  await page.setViewportSize({width:390,height:844})
  await page.goForward()
  const forward=await event('Forward')
  assert.deepEqual(await state(),['atlas','alpine · r1','Unset'])
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.reload()
  assert.equal(await event('Reload',warm),'Document')
  assert.notEqual((await markers())[0],atlas[0])
  assert.deepEqual(await state(),['Compare empty','alpine · r1','Unset'])
  assert.equal(await page.locator('.nv-delivery b').innerText(),'West')
  await page.locator('.nv-list button').last().click()
  assert.match(await page.locator('.nv-journal aside h3').innerText(),/Server render · #1/)
  await click('← Back','Back')
  await click('Forward →','Forward')
  assert.deepEqual(errors,[])
  console.log('  Product route traffic · Back:',back,'Forward after refresh:',forward)
 }finally{await page.close()}
}
