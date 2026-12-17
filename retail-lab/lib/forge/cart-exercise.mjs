export const cartDraftKey='routecraft.forge.cart.v1'

export const starter=`'use server'

import { parseIntent, commitCart } from './store'

export async function addToCart(input) {
  const intent = parseIntent(input)

  return commitCart(intent, ({ shown, current, inCart }) => ({
    price: true,
    store: true,
    stock: intent.quantity <= shown.stock,
  }))
}`

export const partial=starter.replace('price: true','price: shown.cents === current.cents')
 .replace('store: true','store: shown.store === current.store')
 .replace('shown.stock','current.stock')
export const solution=partial.replace('intent.quantity','inCart + intent.quantity')

export const contract=`// Teaching contract · fixed Atlas jacket, size M
// parseIntent validates the operation ID, offer
// revision and integer quantity (1 to 3).
type Intent = {
  id: string
  revision: number
  quantity: number
}

type Offer = {
  cents: number
  store: string
  stock: number
}

// commitCart uses the session cookie to identify
// the cart. It looks up both offers on the server.
// shown   = offer at intent.revision
// current = live price, pickup and inventory
// inCart  = units already at current.store
//
// It checks and writes in one operation. A false
// field holds the add. The same ID and request
// replay the original receipt without a new write.

type Checks = {
  price: boolean
  store: boolean
  stock: boolean
}

// Example expression for the price check
// shown.cents === current.cents
//
// The live service always enforces all checks.
// Your code models the decision locally.`

export const fields=['price','store','stock']
export const objectives=['Review every price change','Confirm the pickup store','Count units already in the cart']
export const hints=[
 'Replace price: true with a strict equality check between shown.cents and current.cents. The shopper reviews decreases as well as increases.',
 'Compare shown.store and current.store. Matching price and sufficient stock cannot authorize pickup at a different store.',
 'Use inCart + intent.quantity <= current.stock. A stock decrease is fine if enough units remain at the active store.'
]

// Each predicate is a small data record from the worker. A draft has no path
// to the Server Action or to the fixture's authoritative checks.
export function evaluate(plan,{shown,checked,inCart,quantity}){
 const values={
  'shown.cents':shown.cents,'current.cents':checked.cents,
  'shown.store':shown.store,'current.store':checked.store,
  'shown.stock':shown.stock,'current.stock':checked.stock,
  'intent.quantity':quantity,'inCart':inCart,total:inCart+quantity
 }
 return fields.filter(field=>{
  const rule=plan.rules[field]
  if(typeof rule==='boolean')return !rule
  const a=values[rule.left],b=values[rule.right]
  switch(rule.op){
   case '===':return a!==b
   case '!==':return a===b
   case '<=':return a>b
   case '>=':return a<b
   case '<':return a>=b
   case '>':return a<=b
   default:throw Error('Unknown comparison')
  }
 })
}

const shown={cents:8900,store:'store-north',stock:3}
const scenario=(label,changes,issues,inCart=0,quantity=1)=>({
 label,shown,checked:{...shown,...changes},issues,inCart,quantity
})
export const cases=[
 scenario('Same offer',{},[]),
 scenario('Price rises to $99',{cents:9900},['price']),
 scenario('Price falls to $79',{cents:7900},['price']),
 scenario('Pickup moves to West',{store:'store-west'},['store']),
 scenario('Sold out',{stock:0},['stock']),
 scenario('Two left, request two',{stock:2},[],0,2),
 scenario('One left, request two',{stock:1},['stock'],0,2),
 scenario('Two left, one in cart, request one',{stock:2},[],1),
 scenario('Two left, one in cart, request two',{stock:2},['stock'],1,2),
 scenario('New price, new store, sold out',{cents:9900,store:'store-west',stock:0},fields)
]

export function grade(plan){
 const rows=cases.map(example=>({...example,actual:evaluate(plan,example)}))
 const checks=fields.map(field=>rows.every(row=>row.actual.includes(field)===row.issues.includes(field)))
 const failure=rows.find(row=>row.actual.join()!==row.issues.join())
 return {rows,checks,failure}
}
