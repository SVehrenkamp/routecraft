export const markets=['north','south']
export const validLab=value=>typeof value==='string'&&/^[a-f0-9]{32}$/.test(value)
export const catalogTag=(lab,market)=>'rc:'+lab+':atlas:'+market
export const labCookie=key=>'rc_inspect_'+key
export const profiles={
 guest:{account:'guest',preferred:'store-north',sdd:'store-west',visitor:'rotate'},
 member:{account:'member-b',preferred:'none',sdd:'store-east',visitor:'missing'},
 empty:{account:'guest',preferred:'none',sdd:'none',visitor:'missing'}
}
export const defaultSelection={...profiles.empty,market:'north',mode:'split'}

export function validSelection(input){
 return input&&markets.includes(input.market)&&['split','mixed'].includes(input.mode)&&
  ['guest','member-a','member-b'].includes(input.account)&&
  ['store-north','store-south','none'].includes(input.preferred)&&
  ['store-east','store-west','none'].includes(input.sdd)&&
  ['keep','missing','rotate'].includes(input.visitor)
}

// Replay recorded facts only. The risky keys never reach a persistent cache.
export function compareKey(samples,policy){
 const last=samples.at(-1)
 const sameKey=row=>policy==='sku'||row.market===last.market
 const previous=samples.slice(0,-1).reverse().filter(sameKey)
 if(policy==='mixed'){
  const conflict=previous.find(row=>row.store!==last.store)
  return {unsafe:true,conflict}
 }
 if(policy==='sku')return {unsafe:true,conflict:previous.find(row=>row.market!==last.market)}
 return {unsafe:false,reused:previous.length>0}
}
