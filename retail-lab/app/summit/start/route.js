import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { COOKIE } from '../../../lib/migration/policy.mjs'
import { cartCookie, sendCart } from '../../../lib/migration/cart-server'

const token = () => randomUUID().replaceAll('-', '')
export async function POST(request) {
  const form = await request.formData()
  const track = form.get('track') === 'reference' ? 'reference' : 'workspace'
  const lab = token(), session = token()
  const drift = form.get('drift')
  let state = await sendCart(lab, session, {action:'start'})
  for (const [action,value] of [['store','store-west'],['price',9900],['stock',0]]) {
    if (state.error) break
    if (drift === 'all' || drift === action)
      state = await sendCart(lab, session, {action, value, revision:state.current.revision})
  }
  if (state.error) return new Response('Start the fixture service and try again.', {status:503})
  const params = new URLSearchParams({lab})
  for (const key of ['scenario','release']) params.set(key, String(form.get(key)))
  const response = new NextResponse(null,{status:303,headers:{
    location:'/summit/'+track+'/atlas?'+params, 'cache-control':'private, no-store'
  }})
  const options = {httpOnly:true,sameSite:'lax',path:'/summit'}
  response.cookies.set(cartCookie, session, options)
  response.cookies.set(COOKIE.sdd, form.get('store') === 'east' ? 'store-east' : 'store-west', options)
  return response
}
