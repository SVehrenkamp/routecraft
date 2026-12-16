import { loadModel,inputs } from '../../../../lib/migration/load'
import { service } from '../../../../lib/migration/service'
export async function GET(request){
 const url=new URL(request.url),query=Object.fromEntries(url.searchParams),{contract,scenario,run}=inputs(query)
 if(!run)return Response.json({error:'Trace required'},{status:400})
 await service('event',{run,kind:'browser-observer'})
 const model=await loadModel('workspace',contract,query.sku||'atlas',scenario,run)
 return Response.json(model,{status:model?200:404,headers:{'cache-control':'no-store'}})
}
