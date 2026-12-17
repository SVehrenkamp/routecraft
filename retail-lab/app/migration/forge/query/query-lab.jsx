'use client'
import { useCallback,useEffect,useRef,useState } from 'react'
import { explainQuery,objectives,queryFiles,queryKey,steps,validDraft } from '../../../../lib/forge/query-exercise.mjs'
import { baseline } from '../../../../lib/migration/imports.mjs'
import { limit } from '../../../../lib/forge/exercise.mjs'
import { ExerciseNav } from '../exercise-nav'
import { useAnalysis } from '../use-analysis'
import Editor from '../editor'
import Evidence from './evidence'

const starter=queryFiles(baseline)
const files=['page','entry']

export default function QueryLab({initial,graphs,sources,development}){
 const {result,pending,issue,change}=useAnalysis(initial,'query')
 const [draft,setDraft]=useState(null),[active,setActive]=useState('both')
 const [saved,setSaved]=useState('Local drafts'),[previous,setPrevious]=useState(null)
 const [hint,setHint]=useState(0),[notice,setNotice]=useState('')
 const current=useRef(starter)
 const page=useRef(null),entry=useRef(null)
 const refs={page,entry}
 const paused=!!issue||pending
 const plan=result.plan
 const count=plan.checks.filter(Boolean).length
 const problemFile=issue?.file||'page'

 useEffect(()=>{
  let value=starter
  try{
   const stored=JSON.parse(localStorage.getItem(queryKey))
   if(validDraft(stored)){value=stored;setSaved('Draft restored')}
  }catch{setSaved('Draft unavailable')}
  current.current=value
  setDraft(value)
  if(value!==starter)change(value)
 },[change])

 const edit=useCallback((file,text)=>{
  const value={...current.current,[file]:text}
  current.current=value
  setNotice('')
  try{localStorage.setItem(queryKey,JSON.stringify(value));setSaved('Saved locally')}
  catch{setSaved('Storage unavailable')}
  change(value)
 },[change])
 const changePage=useCallback(text=>edit('page',text),[edit])
 const changeEntry=useCallback(text=>edit('entry',text),[edit])
 const oversize=useCallback(()=>setNotice('Limit '+limit+' characters per file.'),[])

 function replace(next){
  setPrevious(current.current)
  setHint(0)
  setActive('both')
  for(const file of files)refs[file].current.replace(next[file],false)
 }
 function jump({file,line}){
  setActive(file)
  requestAnimationFrame(()=>refs[file].current?.jump(line))
 }
 return <div className="forge fq">
  <ExerciseNav active="query"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 02</span>
    <h1>Retire React Query</h1>
    <p>Keep the Atlas size picker interactive. Let the server own the page snapshot.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{steps[hint].hint}</p>
   {hint<3&&<button onClick={()=>setHint(hint+1)}>Next hint →</button>}
   <button disabled={!draft} onClick={()=>replace(queryFiles(steps[hint].id))}>Load this step</button>
  </div>}

  <div className="fg-workspace">
   <div className="fq-left">
    <div className="fg-source" data-view={active} data-short={!plan.usesEntry}>
     <div className="fg-tabs">
      <button aria-pressed={active==='both'} onClick={()=>setActive('both')}>Split</button>
      {files.map(file=><button key={file} aria-pressed={active===file} onClick={()=>setActive(file)}>
       <i>TS</i> {file}.tsx{issue&&problemFile===file?' !':''}
      </button>)}
      <button disabled={!draft} onClick={()=>replace(starter)}>↺ Reset</button>
     </div>
     {files.map(file=><div key={file} className={'fq-file '+file} hidden={active!=='both'&&active!==file}>
      {active==='both'&&<div className="fq-caption"><b>{file}.tsx</b>{file==='page'?'Server':plan.usesEntry?'Client boundary':'Disconnected'}</div>}
      <div className="fg-code">
      {draft?<Editor file={file+'.tsx'} initial={draft[file]} ref={refs[file]} change={file==='page'?changePage:changeEntry}
       oversize={oversize} issue={problemFile===file?issue:null}/>:<pre>{starter[file]}</pre>}
      </div>
     </div>)}
     <div className="fg-status">
      <span>{pending?'Parsing…':issue?'Check '+problemFile+'.tsx':active==='entry'&&!plan.usesEntry?'Outside the import graph':'● Live analysis'}</span>
      <span>{saved}</span>
     </div>
     {notice&&<div className="fg-note" role="status">{notice}</div>}
     {issue?<button className="fg-problem" onClick={()=>jump({file:problemFile,line:issue.line})}>{problemFile}.tsx · line {issue.line} · {issue.error}</button>:
      <p className="fg-reason">{explainQuery(plan)}</p>}
    </div>
    <div className="fq-steps">
     <div className="fg-row"><h2>Migration examples</h2>{previous&&<button onClick={()=>replace(previous)}>Restore previous pair</button>}</div>
     <p>Each step replaces both files. You can restore the previous pair.</p>
     <div className="fq-choices">{steps.map(({id,label},i)=>
      <button key={id} disabled={!draft} aria-pressed={!paused&&plan.id===id} onClick={()=>replace(queryFiles(id))}>
       <span>0{i}</span> {label}
      </button>
     )}</div>
    </div>
    <details className="fq-api"><summary>Fixture imports and editing guide</summary>
     <p>Use one awaited read in the default async Page. Choose <code>const {'{ state }'} = await prefetch()</code> from ./prefetch or <code>const model = await load('atlas')</code> from ./load. Both are named imports. For a server registry with a query picker, destructure both model and state.</p>
     <p>Use default imports for Entry (./entry), Registry (./registry), PageQuery (./query) and BuyPanel (./buy-panel). ProductProvider and ContextBuy are named imports from ./context. Keep the fixture import names and remove unused imports.</p>
     <p>Entry is a client module. Accept the prop the server passes. PageQuery takes state and a model callback. Registry takes model and a purchase slot. BuyPanel accepts sku and sizes from that same model. If the page stops importing Entry, edits to entry.tsx have no effect.</p>
    </details>
   </div>
   <div className="fg-side">
    {paused&&<div className="fg-stale" role="status">{issue?'Last valid match · fix '+problemFile+'.tsx to update':'Checking edits…'}</div>}
    <Evidence plan={plan} graphs={graphs} sources={sources} development={development}/>
   </div>
  </div>
  <div className="fg-goals">
   <div className="fg-row"><h2>Objectives</h2><strong role="status">{paused?'Checks paused':count===3?'✦ Picker isolated · 3 / 3':count+' / 3 completed'}</strong></div>
   <div>{objectives.map((text,i)=>
    <button key={text} disabled={paused} data-pass={!paused&&plan.checks[i]} onClick={()=>jump(plan.locations[i])}>
     <i>{paused?'–':plan.checks[i]?'✓':i+1}</i>{text}<small>{plan.locations[i].file} · {plan.locations[i].line}</small>
    </button>
   )}</div>
  </div>
  <details><summary>How the route match and measurements work</summary>
   <p>The worker parses a limited TSX subset locally. It never runs your drafts. Both files save together in this browser. Use synthetic examples only. Unsupported code pauses the graph. Exercise progress stays separate from mission evidence.</p>
   <p>The diagram and metrics come from the matching prebuilt Atlas route, using the same eight designs as the import inspector. The lab tests size selection inside each measured page. Decoded JS sums external Next.js script bodies including shared runtime. Inline RSC counts Flight script text in HTML. Cached assets count toward body sizes.</p>
   <p>Browser re-reads count requests to the product snapshot endpoint. The query observer here intentionally refreshes on mount. Removing it changes freshness behavior. A different policy could keep the observer without that request.</p>
  </details>
  <nav><a href={'/migration/imports?variant='+plan.id}>Inspect all eight routes →</a><a href="/migration/cart">Verify cart freshness →</a><a href="/migration">Try mission 11 →</a></nav>
 </div>
}
