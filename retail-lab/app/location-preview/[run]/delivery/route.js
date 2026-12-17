import { readVisit } from '../../context'
import { resolveDelivery } from '../../../../lib/migration/operations.mjs'
import { effective } from '../../../../lib/migration/location-plan.mjs'

export async function POST(request,{params}){
  const visit=await readVisit((await params).run)
  if(!visit||effective(visit.options)!=='browser')return new Response(null,{status:409})
  const {status,storeId}=await resolveDelivery(visit.context,visit.options.scenario)
  return Response.json({status,storeId},{headers:{'cache-control':'private, no-store'}})
}
