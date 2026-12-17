import { randomUUID } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { catalogState,settings } from '../../../../../lib/migration/cache-server'
import { catalogTag,labCookie,validLab,validSelection } from '../../../../../lib/migration/cache-policy.mjs'

export async function POST(request,{params}){
 const {lab}=await params
 const invalid=()=>Response.json({error:'Invalid exercise input'},{status:400})
 if(!validLab(lab)||request.headers.get('content-type')!=='application/json')return invalid()
 const input=await request.json().catch(()=>null)
 const action=input?.action
 if(action==='clear-demo'){
  const response=NextResponse.json({cleared:true},{headers:{'cache-control':'private, no-store'}})
  for(const key of ['account','preferred','sdd','market','mode','visitor']){
   response.cookies.set(labCookie(key),'',{maxAge:0,httpOnly:true,sameSite:'lax',path:'/migration/cache/'+lab})
  }
  return response
 }
 if(!['apply','expire','publish'].includes(action))return invalid()
 if(action==='apply'&&!validSelection(input.selection))return invalid()
 const {market}=await settings()
 if(input.market!==market)return Response.json({error:'Market changed. Refresh the route first.'},{status:409})
 const state=await catalogState(action==='publish'?'publish':'observe',lab,market)
 if(!state)return Response.json({error:'Exercise expired. Start a new run.'},{status:404})
 if(action==='expire')revalidateTag(catalogTag(lab,market),{expire:0})
 const response=NextResponse.json(state,{headers:{'cache-control':'private, no-store'}})
 if(action==='apply'){
  const {selection}=input
  for(const key of ['account','preferred','sdd','market','mode','visitor']){
   let value=selection[key]
   if(key==='visitor'&&value==='keep')continue
   if(key==='visitor'&&value==='rotate')value='lab-'+randomUUID()
   const clear=['none','guest','missing'].includes(value)
   const persistent=['preferred','visitor'].includes(key)
   response.cookies.set(labCookie(key),clear?'':value,{
    httpOnly:true,sameSite:'lax',path:'/migration/cache/'+lab,
    ...(clear?{maxAge:0}:persistent?{maxAge:86400*30}:{})
   })
  }
 }
 return response
}
