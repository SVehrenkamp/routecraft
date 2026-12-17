import { cases,fixturePath,profiles,readDocument } from '../../../../lib/migration/seo.mjs'

export async function GET(request){
 const params=new URL(request.url).searchParams
 const router=params.get('router'),scenario=params.get('scenario'),profile=params.get('profile')
 if(!['app','pages'].includes(router)||!Object.hasOwn(cases,scenario)||!Object.hasOwn(profiles,profile)){
  return Response.json({error:'Choose a local renderer, scenario and profile.'},{status:400})
 }
 // No caller-provided URL, Host, redirects, cookies or auth headers enter the capture.
 const path=fixturePath(router,scenario)
 const port=Number(process.env.ROUTECRAFT_INSPECT_PORT||process.env.PORT||3000)
 const ua=profiles[profile].ua
 const start=performance.now()
 try{
  const response=await fetch('http://127.0.0.1:'+port+path,{
   cache:'no-store',redirect:'error',
   signal:AbortSignal.any([request.signal,AbortSignal.timeout(20000)]),
   headers:{accept:'text/html','accept-encoding':'identity','user-agent':ua}
  })
  if(![200,404].includes(response.status)||!response.headers.get('content-type')?.startsWith('text/html'))throw Error('Expected a product document')
  const headers=Object.fromEntries(['content-type','cache-control','vary','x-robots-tag','link']
   .map(name=>[name,response.headers.get(name)]).filter(([,value])=>value))
  const reads=await readDocument(response,start)
  return Response.json({router,path,ua,status:response.status,headers,reads},{headers:{'cache-control':'private, no-store'}})
 }catch{
  return Response.json({error:'Could not read the local document. Check the app and fixture, then capture again.'},{status:502})
 }
}
