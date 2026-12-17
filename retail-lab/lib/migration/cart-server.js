import 'server-only'
import { cookies } from 'next/headers'
import { validLab } from './cache-policy.mjs'
import { service } from './operations.mjs'

export const cartCookie='rc_cart'
export async function sendCart(run,session,command){
 try{
  const response=await service('cart',{run,session,command})
  if(response.ok||response.status===400)return await response.json()
 }catch{}
 return {error:'The cart service did not confirm the result.',uncertain:true}
}

export async function sessionCart(run,command){
 const session=(await cookies()).get(cartCookie)?.value
 if(!validLab(run)||!validLab(session))return {error:'This cart requires its original browser session.'}
 return sendCart(run,session,command)
}
