'use client'
import { createContext,useContext,useEffect,useState } from 'react'
import { useSelectedLayoutSegment } from 'next/navigation'
import { usePicker } from '../../../navigation/[lab]/use-trace'
import { checks,contract,guidance,hints,keyed,navigationDraftKey,objectives,refreshed,solution,starter } from '../../../../../lib/forge/navigation-exercise.mjs'
import { ExerciseNav } from '../../exercise-nav'
import { SingleEditor,useSingleDraft } from '../../single-editor'

const Tools=createContext(null)
export const useTools=()=>useContext(Tools)

// This owner outlives [sku] pages unless the learner keys it by product.
// The editor, Compare list and journal stay above the keyed subtree.
function Picker({children,plan,paused,ready}){
 const selection=usePicker()
 return <Tools.Provider value={{selection,plan,paused,ready}}>{children}</Tools.Provider>
}

export default function NavigationLab({initial,children}){
 const sku=useSelectedLayoutSegment()
 const workspace=useSingleDraft(initial,'navigation',starter,navigationDraftKey,'tools.tsx')
 const {result,draft,paused,hint,setHint,replace,jump}=workspace
 const plan=result.plan
 // A restored key must be applied before recording the first picker ID.
 const [ready,setReady]=useState(false)
 useEffect(()=>{
  if(draft!==null&&!workspace.pending)setReady(true)
 },[draft,workspace.pending])
 const pass=checks(plan),count=pass.filter(Boolean).length
 return <div className="forge fn">
  <ExerciseNav active="navigation"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 06</span>
    <h1>Navigate between products</h1>
    <p>Keep Compare across visits, reset size per product and refresh stale delivery and pricing.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{hints[hint-1]}</p>
   {hint<3?<button onClick={()=>setHint(hint+1)}>Next hint →</button>:
    <button disabled={draft===null} onClick={()=>replace(solution)}>Load solution</button>}
  </div>}
  <div className="fn-examples">
   <span>Replace draft</span>
   <button disabled={draft===null} onClick={()=>replace(keyed)}>Key the picker</button>
   <button disabled={draft===null} onClick={()=>replace(refreshed)}>Key + refresh store</button>
   <a href="/migration/forge/navigation">↻ New run</a>
  </div>
  <div className="fg-workspace">
   <SingleEditor workspace={workspace} contract={contract} reason={guidance(plan)}/>
   <Picker key={plan.keyed?sku:'shared'} plan={plan} paused={paused} ready={ready}>{children}</Picker>
   <div className="fg-goals">
    <div className="fg-row"><h2>Code objectives</h2>
     <strong role="status">{paused?'Checks paused':count===3?'✦ Navigation ready · 3 / 3':count+' / 3 completed'}</strong>
    </div>
    <div>{objectives.map((text,i)=>
     <button key={text} disabled={paused} data-pass={!paused&&pass[i]} onClick={()=>jump(plan.lines[i])}>
      <i>{paused?'–':pass[i]?'✓':i+1}</i>{text}<small>Ln {plan.lines[i]}</small>
     </button>
    )}</div>
   </div>
  </div>
  <details><summary>How to test navigation and freshness</summary>
   <ol>
    <li>Save Atlas to Compare and pick M. Open Alpine, then use the browser’s Back button. Compare lives above the picker. Adding a SKU key remounts the picker each time the product changes, including on Back in this exercise.</li>
    <li>On Alpine, switch to West and go Back. Check delivery against the cookie. History may restore an earlier server result. A store refresh updates the active view. Inspect other visits separately and use Refresh route if needed.</li>
    <li>Publish a higher price. Refresh alone can reuse a cached document. Expire the current SKU tag in the publish handler before refreshing. Compare the page reads and location calls for each refresh.</li>
    <li>Reload the document to recreate the layout. The log and cookie can survive a reload. Neither restores the comparison list or size.</li>
   </ol>
   <p>The four history tasks use observations from the latest 30 events, independently of code objectives. Select a completed task to inspect the event that proved it. New run starts an empty history and keeps your draft.</p>
   <p>Use one tab per run in production mode. Links disable prefetch. The log tracks the latest 30 events in session storage. First-event counts are cumulative. Later values show fixture deltas. Route traffic samples completed product fetches with the _rsc parameter. Browser timing entries may be missing. Back and Forward shortcuts require adjacent history entries visible to the Navigation API.</p>
   <p>Prices here are independent of store. Public documents are cached by run and SKU for five minutes. Each server render resolves delivery separately. The fixture Route Handler expires one tag immediately. Production invalidation endpoints need authorization.</p>
   <p>The editor accepts a SKU key and the documented handler steps in tools.tsx. Edits select built-in behaviors locally. Only clicks and navigation run the live experiment. Changing the key remounts the picker. Drafts stay in this browser and never execute. Use synthetic data only. Code objectives are separate from mission credit.</p>
  </details>
  <nav><a href="/migration/navigation">Inspect the navigation lifecycle →</a><a href="/migration/cache">Explore cache layers →</a></nav>
 </div>
}
