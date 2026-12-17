import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { navigationState } from './navigation-server'
import { basePath,storeCookie,stores } from './navigation.mjs'

export async function startJourney(forge=false){
 const lab=randomUUID().replaceAll('-','')
 await navigationState(lab,'atlas','start')
 const response=new NextResponse(null,{status:303,headers:{location:basePath(lab,forge)+'/atlas','cache-control':'private, no-store'}})
 response.cookies.set(storeCookie,stores[0],{path:basePath(lab,forge),httpOnly:true,sameSite:'lax'})
 return response
}
