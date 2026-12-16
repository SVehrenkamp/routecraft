import Link from 'next/link'
import { randomUUID } from 'node:crypto'
import { notFound } from 'next/navigation'
import { implementations } from '../../../../lib/migration/implementations'
import { loadModel,loadDelivery,inputs } from '../../../../lib/migration/load'
import TraceInspector from '../../ui/trace-inspector'

export async function generateMetadata({params,searchParams}){
 const {implementation,sku}=await params
 if(!Object.hasOwn(implementations,implementation))notFound()
 const {contract,scenario,run}=inputs(await searchParams)
 const model=await loadModel(implementation,contract,sku,scenario,run)
 if(!model)notFound()
 return {title:model.title,alternates:{canonical:model.canonical}}
}
export default async function Page({params,searchParams}){
 const {implementation,sku}=await params
 if(!Object.hasOwn(implementations,implementation))notFound()
 const {contract,scenario,run}=inputs(await searchParams),adapter=implementations[implementation]
 const contextPromise=adapter.getRequestContext(run)
 const fulfillment=loadDelivery(implementation,scenario,run)
 const model=await loadModel(implementation,contract,sku,scenario,run)
 if(!model)notFound()
 const context=await contextPromise,Experience=adapter.Experience
 const next=sku==='alpine'?'atlas':'alpine',query=new URLSearchParams({contract,scenario,run:randomUUID()})
 return <>
  <div className="run-heading"><span className="eyebrow">{implementation==='reference'?'REFERENCE · FOR COMPARISON':'YOUR EDITABLE WORKSPACE'}</span><span className={'contract '+contract}>{contract} page API</span></div>
  <div className="context-strip"><span>Persona <b>{context.persona}</b></span><span>Visitor source <b>{context.visitor.source}</b></span><span>Location <b>{scenario}</b></span></div>
  <p className="contract-note">{contract==='coupled'?'This API requires a location decision before it returns product facts. Rendering boundaries cannot remove that dependency.':'This contract can return public product facts without a resolved store. Fulfillment remains request-specific.'}</p>
  <div className="product-stage"><Experience model={model} fulfillment={fulfillment} run={context.traceId} scenario={scenario} contract={contract}/></div>
  <nav aria-label="Product navigation"><Link prefetch={false} href={'/migration/'+implementation+'/'+next+'?'+query}>Switch product</Link><Link prefetch={false} href="/migration">Change the scenario</Link><Link prefetch={false} href={'/migration/timeline?'+new URLSearchParams({contract,scenario,implementation})}>Compare request timelines</Link></nav>
  <TraceInspector run={context.traceId}/>
 </>
}
