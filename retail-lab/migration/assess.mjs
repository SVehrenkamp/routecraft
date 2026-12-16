import assert from 'node:assert/strict'
import { fixture } from '../lib/fixture.mjs'
import { COOKIE, PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

export async function check(id,exercise){
 try{await exercise();return {id,passed:true}}
 catch(error){return {id,passed:false,detail:error.message.slice(0,600)}}
}
const entries=values=>Object.entries(values).map(([name,value])=>({name,value}))
export function assessContext(createSnapshot){
 return Promise.all([
  check('cookie-policy',()=>{
   const snapshot=createSnapshot(entries({[COOKIE.preferred]:'store-north',[COOKIE.sdd]:'store-west'}),()=> 'lab-generated')
   assert.equal(snapshot.preferredStoreId,'store-north','Keep the preferred-store hint independent.')
   assert.equal(snapshot.sddStoreId,'store-west','Use the distinct session SDD hint.')
   const invalid=createSnapshot(entries({[COOKIE.preferred]:'unknown-store',[COOKIE.sdd]:'<invalid>'}),()=> 'lab-generated')
   assert.equal(invalid.preferredStoreId,null,'Reject unknown preferred stores.')
   assert.equal(invalid.sddStoreId,null,'Reject malformed SDD hints.')
   const absent=createSnapshot([],()=> 'lab-request-only')
   assert.equal(absent.visitor.id,'lab-request-only')
   assert.equal(absent.visitor.source,'request')
   assert.equal(absent.preferredStoreId,null)
  }),
  check('visitor-authority',()=>{
   const anonymous=createSnapshot(entries({[COOKIE.visitor]:'lab-account-a'}),()=> 'lab-generated')
   assert.equal(anonymous.persona,'anonymous','A visitor cookie must not select the member persona.')
   assert.equal(anonymous.visitor.id,'lab-account-a','Reuse valid visitor attribution.')
   assert.equal(anonymous.visitor.source,'cookie')
   const member=createSnapshot(entries({[COOKIE.account]:'member-a',[COOKIE.visitor]:'lab-old-anonymous'}),()=> 'lab-generated')
   assert.equal(member.persona,'member')
   assert.equal(member.visitor.id,'lab-account-a','The declared demo account owns its attribution ID.')
   assert.equal(member.visitor.source,'account')
   assert.equal(member.preferredStoreId,'store-north')
   const invalid=createSnapshot(entries({[COOKIE.visitor]:'not-a-lab-id',[COOKIE.account]:'unknown'}),()=> 'lab-generated')
   assert.equal(invalid.persona,'anonymous')
   assert.equal(invalid.visitor.source,'request')
  })
 ])
}
export function publicFixture(sku='atlas'){
 return {...fixture(sku).data,internal:{visitorToken:PRIVATE_SENTINEL}}
}
export function assessModel(projectPage){
 return Promise.all([
  check('contract-rejection',()=>{
   for(const edit of [p=>p.version=99,p=>p.product.sku='wrong',p=>p.blocks.pop(),p=>p.blocks[1].id=p.blocks[0].id]){
    const raw=publicFixture();edit(raw)
    assert.throws(()=>projectPage(raw,'atlas'),'Reject invalid envelopes, product identity, required buy blocks and duplicate keys.')
   }
  }),
  check('projection',()=>{
   const raw=publicFixture('optional');raw.blocks.reverse()
   const model=projectPage(raw,'optional')
   assert.equal(model.sku,'optional')
   assert.equal(model.name,'Atlas Jacket')
   assert.deepEqual(model.blocks.map(block=>block.id),['purchase','details','primary'],'Preserve supported API order and skip the known optional campaign.')
   assert.equal(model.price,89)
   assert.equal(JSON.stringify(model).includes(PRIVATE_SENTINEL),false,'Strip internal diagnostic data.')
   assert.equal('merchandising' in model,false,'Project away unused merchandising data.')
  })
 ])
}
