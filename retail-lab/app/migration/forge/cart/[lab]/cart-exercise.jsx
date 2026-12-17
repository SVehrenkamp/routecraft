'use client'
import { cartDraftKey,contract,grade,hints,objectives,partial,solution,starter } from '../../../../../lib/forge/cart-exercise.mjs'
import { ExerciseNav } from '../../exercise-nav'
import { SingleEditor,useSingleDraft } from '../../single-editor'
import Inspector from './inspector'

function decision(issues){
 return issues.length?'Hold · '+issues.join(', '):'Allow'
}

export default function CartExercise({lab,initial,plan}){
 const workspace=useSingleDraft(plan,'cart',starter,cartDraftKey,'actions.ts')
 const {result,draft,paused,hint,setHint,replace,jump}=workspace
 const {rows,checks,failure}=grade(result.plan)
 const count=checks.filter(Boolean).length
 const passed=rows.filter(row=>decision(row.actual)===decision(row.issues)).length
 const reason=failure?'Failed case · '+failure.label+'. Draft · '+decision(failure.actual)+'. Expected · '+decision(failure.issues)+'.':
  'All cases match. Restore stock, review the latest offer, add one unit and replay that request. Watch the cart total.'
 return <div className="forge ft">
  <ExerciseNav active="cart"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 05</span>
    <h1>Protect the cart</h1>
    <p>The price rose, pickup moved and the new store sold out. Fix the checks before the next add.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{hints[hint-1]}</p>
   {hint<3?<button onClick={()=>setHint(hint+1)}>Next hint →</button>:
    <button disabled={draft===null} onClick={()=>replace(solution)}>Load solution</button>}
  </div>}
  <div className="fg-workspace">
   <SingleEditor workspace={workspace} contract={contract} reason={reason}/>
   <Inspector lab={lab} initial={initial} plan={result.plan} paused={paused}/>
   <div className="fg-goals">
   <div className="fg-row"><h2>Code objectives</h2>
    <strong role="status">{paused?'Checks paused':count===3?'✦ Cart protected · 3 / 3':count+' / 3 completed'}</strong>
   </div>
   <div>{objectives.map((text,i)=>
    <button key={text} disabled={paused} data-pass={!paused&&checks[i]} onClick={()=>jump(result.plan.lines[i])}>
     <i>{paused?'–':checks[i]?'✓':i+1}</i>{text}<small>Ln {result.plan.lines[i]}</small>
    </button>
   )}</div>
  </div>
  </div>
  <details className="ft-suite">
   <summary>{paused?'Checks paused':passed+' / '+rows.length+' cases passed'} · Compare every decision</summary>
   <table><thead><tr><th>Scenario</th><th>Draft</th><th>Expected</th></tr></thead>
    <tbody>{rows.map(row=><tr key={row.label} data-miss={!paused&&decision(row.actual)!==decision(row.issues)}>
     <th scope="row">{row.label}</th><td>{paused?'—':decision(row.actual)}</td><td>{decision(row.issues)}</td>
    </tr>)}</tbody>
   </table>
   <button disabled={draft===null} onClick={()=>replace(partial)}>Load a draft that misses existing units</button>
  </details>
  <details><summary>How the Server Action works</summary>
   <p>Edit the three booleans inside commitCart. The local parser accepts true, false, strict equality, inequality and numeric comparisons using the fields in store.tsx. Add inCart to intent.quantity to check total demand. Each check must pass independently, including when another check already blocks the add.</p>
   <p>Your draft predicts a decision locally. Add to cart calls a fixed Server Action that reads a run-specific HTTP-only cookie. The service looks up the displayed offer by revision, checks live facts and writes in one synchronous operation. Only quantity, offer revision and operation ID travel with an add for this run. The price and pickup store come from server records.</p>
   <p>Try changing pickup in <a href={'/migration/forge/cart/'+lab} target="_blank" rel="noreferrer">another tab ↗</a> before adding. A price change in either direction or a store switch requires review. Availability includes units already in this cart at the active store. Review the latest offer before submitting a new request.</p>
   <p>Retry the same operation ID after an uncertain response. A replay returns the original decision. The cart total comes from the latest response. No inventory is reserved. Production requires durable atomic writes and another check at checkout.</p>
   <p>Each reload opens the original offer for this run. New run resets the synthetic cart. Drafts stay in browser storage, never execute and earn no mission credit. Use synthetic data only.</p>
  </details>
  <nav><a href="/migration/cart">Explore the transaction lab →</a><a href="/migration/cache">Inspect cache freshness →</a></nav>
 </div>
}
