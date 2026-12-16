import { fixtureOrigin } from '../../../../../lib/migration/service'
export async function GET(request,{params}){
 const {run}=await params
 if(!/^[a-zA-Z0-9-]{1,80}$/.test(run))return Response.json({error:'Invalid trace'},{status:400})
 const response=await fetch(fixtureOrigin()+'/migration/runs/'+run,{cache:'no-store',signal:AbortSignal.timeout(4000)})
 return Response.json(await response.json(),{status:response.status,headers:{'cache-control':'no-store'}})
}
