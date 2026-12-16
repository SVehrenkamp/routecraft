import { COOKIE, DEMO_ACCOUNTS, validStore, validVisitor } from '../../lib/migration/policy.mjs'

export function createSnapshot(entries,makeId){
 const values=Object.fromEntries(entries.map(({name,value})=>[name,value]))
 const account=Object.hasOwn(DEMO_ACCOUNTS,values[COOKIE.account])?DEMO_ACCOUNTS[values[COOKIE.account]]:null
 const visitor=validVisitor(values[COOKIE.visitor])
 return {
  persona:account?'member':'anonymous',
  visitor:account?{id:account.visitorId,source:'account'}:visitor?{id:visitor,source:'cookie'}:{id:makeId(),source:'request'},
  preferredStoreId:validStore(values[COOKIE.preferred])||account?.preferredStoreId||null,
  sddStoreId:validStore(values[COOKIE.sdd])
 }
}
