import { randomUUID } from 'node:crypto'
import { NextResponse } from 'next/server'
import { service } from '../../../lib/migration/operations.mjs'
import { cacheable, hints, validOptions } from '../../../lib/migration/location-plan.mjs'

export async function POST(request){
  const input=await request.json().catch(()=>null)
  if(!validOptions(input))return Response.json({error:'Invalid scenario'},{status:400})
  const token=()=>randomUUID().replaceAll('-','')
  const run=token()
  if(cacheable(input)&&input.catalog==='warm'){
    // Prime only the public fixture record. Its diagnostic envelope is appended after lookup.
    const primer=await service('page',{run:token(),sku:'atlas',benchmark:run,contract:'independent'})
    if(!primer.ok)return Response.json({error:'Cannot prime catalog'},{status:503})
    await primer.body.cancel()
  }
  const response=NextResponse.json({run},{headers:{'cache-control':'no-store'}})
  function set(name,value,maxAge){
    response.cookies.set('rc_plan_'+name,value||'',{path:'/location-preview',httpOnly:true,sameSite:'lax',
      ...(!value?{maxAge:0}:maxAge?{maxAge}:{})})
  }
  const {account,sdd,preferred,visitor}=hints(input)
  set('account',account)
  set('preferred',preferred,86400)
  set('sdd',sdd)
  set('visitor',input.visitor==='rotate'?'lab-'+token():visitor,86400)
  set('run',run)
  set('plan',[input.strategy,input.contract,input.scenario,input.catalog].join('.'))
  return response
}
