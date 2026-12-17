'use client'
import { useEffect, useState } from 'react'

export default function RecoveryLog({run,recovered=false}){
 const [trace,setTrace]=useState(null)
 const reads=trace?.reads
 useEffect(()=>{
   const controller=new AbortController()
   async function loadTrace(){
     try{
       const response=await fetch('/api/migration/trace/'+run,{cache:'no-store',signal:controller.signal})
       if(!response.ok)throw Error('Trace unavailable')
       const {events}=await response.json()
       setTrace({reads:events.filter(event=>event.kind==='catalog:read'),checked:new Date()})
     }catch{
       if(!controller.signal.aborted)setTrace({reads:[]})
     }
   }
   loadTrace()
   return ()=>controller.abort()
 },[run,recovered])
 return <aside className="recovery" aria-label="Catalog recovery">
   <header role="status">
     <small>Mission 16 · Catalog recovery</small>
     <strong>{!reads?'Reading trace…':!reads.length?'Trace unavailable':
       reads.length+' catalog '+(reads.length===1?'read':'reads')}</strong>
   </header>
   {reads?.length>0 && <ol aria-label="Upstream responses">
     {reads.map(({status},index)=><li key={index} data-status={status}>#{index+1} · HTTP {status}</li>)}
   </ol>}
   {trace?.checked && <small>Trace checked at <time dateTime={trace.checked.toISOString()}>{trace.checked.toLocaleTimeString()}</time></small>}
   <p>{recovered
     ? 'Atlas is available again. Which action caused the catalog to return a fresh document?'
     : 'The catalog fails once per run. Reset the boundary and watch the read count. Then retry the server request. Which action reaches the catalog?'}</p>
   <a href="/recovery">Start a fresh run</a>
 </aside>
}
