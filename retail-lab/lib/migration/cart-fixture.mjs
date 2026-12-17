import { fixture } from '../fixture.mjs'
import { normalize } from '../page-contract.mjs'
import { validLab } from './cache-policy.mjs'

const atlas=normalize(fixture('atlas').data,'atlas')
const product={sku:atlas.sku,name:atlas.name,size:'M',currency:atlas.currency,base:Math.round(atlas.price*100)}
const stores=['store-north','store-west']

function start(session){
 return {session,price:product.base,store:stores[0],stock:{'store-north':3,'store-west':2},
  offers:[],lines:[],results:new Map(),observed:new Set()}
}

function snapshot(state){
 const {price,store,stock,offers}=state
 const current={revision:offers.length+1,cents:price,store,stock:stock[store]}
 offers.push(current)
 return current
}

const invalid={error:'Invalid exercise command.'}
const full={error:'This run is full. Start a new run.'}

// In the single fixture process this entire read/check/write runs synchronously.
// A distributed implementation needs atomic checks and unique (cart, intent) storage.
function commit(state,{id,revision,quantity}){
 if(!validLab(id)||!Number.isInteger(quantity)||quantity<1||quantity>3||
    !Number.isInteger(revision)||revision<1||revision>state.offers.length)return invalid
 const previous=state.results.get(id)
 if(previous){
  if(previous.quantity!==quantity||previous.shown.revision!==revision)
   return {error:'This operation ID already belongs to a different request.'}
  state.observed.add('replay')
  return {receipt:previous,replay:true}
 }
 if(state.results.size>=100)return full
 const shown=state.offers[revision-1],checked=state.offers.at(-1)
 const inCart=state.lines.filter(line=>line.store===checked.store).reduce((n,line)=>n+line.quantity,0)
 const issues=[]
 if(shown.store!==checked.store)issues.push('store')
 if(shown.cents!==checked.cents)issues.push('price')
 if(inCart+quantity>checked.stock)issues.push('stock')
 const receipt={id,quantity,shown,checked,inCart,issues}
 if(!issues.length){
  state.lines.push({id,quantity,store:checked.store,cents:checked.cents})
  state.observed.add('added')
 }
 for(const issue of issues)state.observed.add(issue)
 state.results.set(id,receipt)
 return {receipt,replay:false}
}

export function cartService(){
 const runs=new Map()
 return ({run,session,command})=>{
  if(!validLab(run)||!validLab(session)||!command||typeof command!=='object')return invalid
  if(command.action==='start'&&!runs.has(run)){
   if(runs.size>=64)runs.delete(runs.keys().next().value)
   const state=start(session)
   snapshot(state)
   // Forge opens on the original product view, after all three services drift.
   if(command.forge===true){
    state.price+=1000
    state.store='store-west'
    state.stock[state.store]=0
    snapshot(state)
   }
   runs.set(run,state)
  }
  const state=runs.get(run)
  if(!state||state.session!==session)return {error:'This cart is unavailable in this session. Start a new run.'}
  let result={}
  switch(command.action){
   case 'start':
   case 'read':break
   case 'add':
    result=commit(state,command)
    if(result.error)return result
    break
   case 'price':
   case 'stock':
   case 'store':{
    if(state.offers.length>=200)return full
    if(command.revision!==state.offers.length)return {error:'Another tab changed the service. Sync services and try again.'}
    if(command.action==='price'&&[product.base,product.base+1000].includes(command.value))state.price=command.value
    else if(command.action==='stock'&&[0,1,2,3].includes(command.value))state.stock[state.store]=command.value
    else if(command.action==='store'&&stores.includes(command.value))state.store=command.value
    else return invalid
    snapshot(state)
    break
   }
   default:return invalid
  }
  return {product,original:state.offers[0],current:state.offers.at(-1),lines:[...state.lines],observed:[...state.observed],...result}
 }
}
