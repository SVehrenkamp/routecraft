import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { validLab } from './cache-policy.mjs'
import { basePath,products,stores,storeCookie,navTag } from './navigation.mjs'
import { navigationState,selectedStore } from './navigation-server'

const invalid=()=>Response.json({error:'Invalid experiment input.'},{status:400})
async function control(lab,sku,action,store,forge){
 if(!validLab(lab)||!products.includes(sku))return invalid()
 if(action==='store'&&!stores.includes(store))return invalid()
 const state=await navigationState(lab,sku,action==='publish'?'publish':'observe')
 if(!state)return Response.json({error:'Run expired. Start a new run.'},{status:404})
 if(action==='expire')revalidateTag(navTag(lab,sku),{expire:0})
 const cookie=action==='store'?store:await selectedStore()
 const response=NextResponse.json({...state,cookie},{headers:{'cache-control':'private, no-store'}})
 if(action==='store')response.cookies.set(storeCookie,cookie,{path:basePath(lab,forge),httpOnly:true,sameSite:'lax'})
 return response
}

export async function readView(request,{params}){
 return control((await params).lab,new URL(request.url).searchParams.get('sku'),'observe')
}

export async function changeView(request,{params},forge=false){
 if(request.headers.get('content-type')!=='application/json')return invalid()
 const data=await request.json().catch(()=>null)
 if(!['publish','expire','store'].includes(data?.action))return invalid()
 return control((await params).lab,data.sku,data.action,data.store,forge)
}
