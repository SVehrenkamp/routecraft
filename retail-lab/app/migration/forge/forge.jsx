'use client'
import { useState } from 'react'
import { contract,example,hints,simulate,starter,storageKey } from '../../../lib/forge/exercise.mjs'
import { SingleEditor,useSingleDraft } from './single-editor'
import Simulation from './simulation'
import { ExerciseNav } from './exercise-nav'

const objectives=['Start both reads together','Pass the store promise','Isolate delivery in Suspense']

function explanation(plan,run){
 if(!run.checks[0])return run.start.page>0?'Location blocks the page request. Start both reads before the first await.':'The page read delays location. Start both promises before awaiting the model.'
 if(plan.waitsForStore)return 'Both reads start together, but the page still awaits the store. Let Delivery await it instead.'
 if(plan.boundary==='both')return 'Product shares the fallback with Delivery. Move it outside Suspense.'
 if(plan.boundary==='none')return 'Delivery can suspend the entire page. Give it a Suspense boundary with DeliverySkeleton.'
 return run.product<run.delivery?'Product streams first. The fallback stays visible until delivery settles.':'Location finishes before the page API. Try 1,000 ms to reveal the streaming window.'
}

export default function Forge({initial}){
 const [profile,setProfile]=useState('slow')
 const workspace=useSingleDraft(initial,'waterfall',starter,storageKey)
 const {result,draft,paused,issue,hint,setHint,replace,jump}=workspace
 const run=simulate(result.plan,profile)
 const count=run.checks.filter(Boolean).length
 const lines=result.plan.lines
 const targets=[run.start.page?lines.store:lines.page,lines.wait||lines.store,lines.Suspense||lines.Delivery]
 return <div className="forge">
  <ExerciseNav active="waterfall"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 01</span>
    <h1>Break the waterfall</h1>
    <p>Edit page.tsx to show the jacket in 140 ms while the shopper’s store resolves.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{hints[hint-1]}</p>
   {hint===1&&<button disabled={draft===null} onClick={()=>replace(starter.replace('await resolveLocation','resolveLocation'))}>Try parallel starter</button>}
   {hint<3?<button onClick={()=>setHint(hint+1)}>Next hint →</button>:
    <button disabled={draft===null} onClick={()=>replace(example)}>Load solution</button>}
  </div>}
  <div className="fg-workspace">
   <SingleEditor workspace={workspace} contract={contract} reason={explanation(result.plan,run)}/>
   <div className="fg-side">
    {paused&&<div className="fg-stale" role="status">{issue?'Showing the last valid simulation. Fix page.tsx to update.':'Checking edits…'}</div>}
    <Simulation key={result.id+profile} run={run} baseline={simulate(initial,profile)} profile={profile} setProfile={setProfile} paused={paused}/>
   </div>
  </div>
  <div className="fg-goals">
   <div className="fg-row">
    <h2>Objectives</h2>
    <strong role="status">{paused?'Checks paused':count===3?'✦ Waterfall cleared · 3 / 3':count+' / 3 completed'}</strong>
   </div>
   <div>{objectives.map((text,i)=>
    <button key={text} disabled={paused} data-pass={!paused&&run.checks[i]} onClick={()=>jump(targets[i])}>
     <i>{paused?'–':run.checks[i]?'✓':i+1}</i>{text}<small>Ln {targets[i]}</small>
    </button>
   )}</div>
  </div>
  <details><summary>How to edit and verify this exercise</summary>
   <p>Edit page.tsx directly. The read-only store.tsx tab shows the fixture contract. Use const declarations, independent calls, await, or a two-value Promise.all join. Return Product and Delivery in a fragment with an optional Suspense boundary. Use the hint button for examples. Reset and examples replace the draft and support editor undo.</p>
   <p>The parser checks this TSX subset locally. It never executes the draft or type-checks your app. Drafts stay in this browser when storage is available. Use synthetic examples only. Unsupported code pauses the simulation.</p>
   <p>Rows show end times. Select a row to jump to that moment, drag the playhead or replay in slow motion. The preview starts at product reveal. Show starter compares the original at the same playhead position. The baseline waits for location before starting the 140 ms page API. Timing assumes independent reads, no network overhead and immediate streaming. The timeout resolves to an unavailable result.</p>
   <p>Practice here is separate from mission credit. Apply your changes to the local workspace for mission 12 and verify the actual HTML stream.</p>
  </details>
  <nav><a href="/migration/timeline">Measure a real request →</a><a href="/migration">Open the migration workbench →</a></nav>
 </div>
}
