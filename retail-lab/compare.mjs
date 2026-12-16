import assert from 'node:assert/strict'
const base='http://127.0.0.1:3000'
const rows=[]
for(const path of ['/legacy/atlas','/p/atlas','/p/optional','/p/missing']){
  const r=await fetch(base+path)
  const html=await r.text()
  const heading=html.match(/<h1>([^<]+)<\/h1>/)?.[1]
  const canon=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]
  const surplus=html.includes('extra public data')
  rows.push({path,status:r.status,heading,canonical:canon,decodedBytes:Buffer.byteLength(html),surplus})
}
console.table(rows)
const [old,app,optional,missing]=rows
assert.equal(old.status,200)
assert.equal(app.status,200)
assert.equal(old.heading,'Atlas Jacket')
assert.equal(app.heading,old.heading)
assert.equal(old.canonical,base+'/p/atlas')
assert.equal(app.canonical,old.canonical)
assert.equal(old.surplus,true)
assert.equal(app.surplus,false)
assert.equal(optional.status,200)
assert.equal(optional.heading,'Atlas Jacket')
assert.equal(missing.status,404)
console.log('Baseline and target match. The app leaves unused merchandising copy on the server.')
