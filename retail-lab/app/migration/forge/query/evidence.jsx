import { useEffect,useState } from 'react'
import { baseline } from '../../../../lib/migration/imports.mjs'
import { measureVariant } from '../../../../lib/migration/import-metrics.mjs'
import Graph from '../../imports/graph'

const size=value=>(value/1024).toFixed(2)+' KiB'
const metrics=[['decoded','Decoded JS'],['rsc','Inline RSC'],['requests','Browser re-reads']]

function Measurements({id,development}){
 const [results,setResults]=useState({})
 const [attempt,setAttempt]=useState(0)
 useEffect(()=>{
  const controller=new AbortController()
  async function capture(){
   for(const key of new Set([baseline,id])){
    if(results[key])continue
    let row
    try{row=await measureVariant(key,controller.signal)}
    catch(error){row={error:error.message}}
    if(controller.signal.aborted)return
    setResults(prev=>({...prev,[key]:row}))
   }
  }
  capture()
  return ()=>controller.abort()
 },[id,attempt])
 const before=results[baseline],after=results[id]
 const error=before?.error||after?.error
 const ready=before&&after&&!error
 return <div className="fq-measures">
  <div className="fg-row">
   <span className="eyebrow">{ready?'MEASURED · STARTER → MATCH':error?'CAPTURE FAILED':'MEASURING FIXTURES…'}</span>
   <button disabled={!ready&&!error} onClick={()=>{setResults({});setAttempt(n=>n+1)}}>↻ Measure again</button>
  </div>
  {development&&<p>Development build includes extra tooling. Use production for size comparisons.</p>}
  {error?<p role="alert">{error} Check the fixture service, then measure again.</p>:
   <div className="fq-numbers">{metrics.map(([key,label])=>{
    const format=value=>key==='requests'?value:size(value)
    return <div key={key}><small>{label}</small>
     <span>{before?format(before[key]):'…'} →</span>
     <strong>{ready?format(after[key]):'…'}</strong></div>
   })}</div>}
  {ready&&<p>Size selection verified · {id===baseline?'Edit a file to compare.':
   before.decoded===after.decoded?'Same decoded JS':size(Math.abs(before.decoded-after.decoded))+(after.decoded<before.decoded?' less':' more')+' decoded JS'}</p>}
 </div>
}

export default function Evidence({plan,graphs,sources,development}){
 const [focus,setFocus]=useState('observer')
 const graph=graphs[plan.id]
 const selected=graph[focus]?focus:'registry'
 const count=Object.values(graph).filter(item=>item.realm!=='server').length
 return <div className="fq-evidence">
  <div className="fg-row fq-heading"><h2>Client import graph</h2><span>{count} client-reachable</span></div>
  <Measurements id={plan.id} development={development}/>
  <div className="fq-match">Compiled match <a href={'/boundary/'+plan.id} target="_blank" rel="noreferrer">{plan.id} ↗</a></div>
  <div className="ig">
   <Graph compact graph={graph} sources={sources} focus={selected} setFocus={setFocus}/>
  </div>
 </div>
}
