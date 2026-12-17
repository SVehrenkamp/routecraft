import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { cartCookie,sendCart } from './cart-server'

export async function startCartRun(forge=false){
 const run=randomUUID().replaceAll('-',''),session=randomUUID().replaceAll('-','')
 const result=await sendCart(run,session,{action:'start',forge})
 if(result.error)return new Response('Start the fixture service and reload this page.',{status:503})
 const path=(forge?'/migration/forge/cart/':'/migration/cart/')+run
 const response=new NextResponse(null,{status:303,headers:{location:path,'cache-control':'private, no-store'}})
 response.cookies.set(cartCookie,session,{httpOnly:true,sameSite:'lax',path,maxAge:3600})
 return response
}
