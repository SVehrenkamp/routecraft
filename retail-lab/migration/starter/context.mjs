import { COOKIE } from '../../lib/migration/policy.mjs'

export function createSnapshot(entries,makeId){
 const values=Object.fromEntries(entries.map(({name,value})=>[name,value]))
 // Mission 9: validate each hint, distinguish demo account and visitor,
 // and only generate request-only attribution when no valid identity exists.
 return {
  persona:values[COOKIE.visitor]?'member':'anonymous',
  visitor:{id:makeId(),source:'request'},
  preferredStoreId:values[COOKIE.preferred]||null,
  sddStoreId:values[COOKIE.preferred]||null
 }
}
