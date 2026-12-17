'use client'
import { useParams, useSearchParams } from 'next/navigation'
import { recoveryRun } from '../../../lib/recovery.mjs'
import RecoveryLog from './recovery-log'

export default function ErrorView({reset,retry}){
 const {sku}=useParams()
 const run=recoveryRun(sku,useSearchParams().get('recovery'))
 return <section>
   <div role="alert"><h1>Product temporarily unavailable</h1></div>
   <p>Pricing and selection are disabled.</p>
   {run && <RecoveryLog run={run}/>}
   {run && <button className="boundary-reset" onClick={()=>reset()}>Reset boundary</button>}
   <button onClick={()=>retry()}>Retry server request</button>
   <nav><a href="/">All fixtures</a></nav>
 </section>
}
