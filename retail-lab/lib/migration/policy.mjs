export const COOKIE = Object.freeze({preferred:'rc_lab_preferred',sdd:'rc_lab_sdd',visitor:'rc_lab_visitor',account:'rc_lab_demo_session'})
export const STORES = Object.freeze(['store-north','store-south','store-east','store-west'])
export const DEMO_ACCOUNTS = Object.freeze({
 'member-a':Object.freeze({visitorId:'lab-account-a',preferredStoreId:'store-north'}),
 'member-b':Object.freeze({visitorId:'lab-account-b',preferredStoreId:'store-south'})
})
// This allowlisted persona cookie is a local fixture selector, not authentication.
export const validStore = value => STORES.includes(value)?value:null
export const validVisitor = value => typeof value==='string' && /^lab-[a-z0-9-]{1,64}$/.test(value)?value:null
export const PRIVATE_SENTINEL='LAB_PRIVATE_CONTEXT_ONLY'
export const DELIVERY_BUDGET_MS=1500
export const LOCATION_DELAY_MS=1000

export function deliveryFor({preferredStoreId,sddStoreId}){
 const storeId=validStore(sddStoreId)||validStore(preferredStoreId)
 return storeId?{status:'resolved',storeId,source:validStore(sddStoreId)?'session SDD hint':'preferred-store hint',message:'Same-day delivery can be checked for this demo store.'}
  :{status:'unresolved',storeId:null,source:'no valid hint',message:'Choose a store to check delivery.'}
}
