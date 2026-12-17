import { validPair } from '../../../../lib/performance/settings.mjs'
import { fixtureOrigin } from '../../../../lib/migration/service'

export async function POST(request){
 const port=Number(process.env.ROUTECRAFT_INSPECT_PORT||process.env.PORT||3000)
 const host=request.headers.get('host')
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(host)||request.headers.get('origin')!=='http://'+host||
    request.headers.get('content-type')!=='application/json')
  return Response.json({error:'Run this experiment from the local workshop.'},{status:403})
 const input=await request.json().catch(()=>null)
 if(!validPair(input))return Response.json({error:'Invalid configuration.'},{status:400})
 try{
  const response=await fetch(fixtureOrigin()+'/migration/benchmark',{
   method:'POST',redirect:'error',cache:'no-store',headers:{'content-type':'application/json','x-routecraft-runner':'pair'},
   body:JSON.stringify({...input,run:crypto.randomUUID()}),signal:AbortSignal.any([request.signal,AbortSignal.timeout(95000)])
  })
  return Response.json(await response.json(),{status:response.status,headers:{'cache-control':'private, no-store'}})
 }catch{return Response.json({error:'The local runner did not respond. Check the fixture and retry.'},{status:503})}
}
