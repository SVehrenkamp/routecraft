import Sequence from '../../migration/course-contract.cjs'

export const metadata={title:'The Crossing · Executable migration workbench'}
export default function Workbench(){
 return <>
  <section className="workbench-intro"><span className="eyebrow">CHAPTER 03 · EXECUTABLE MIGRATION</span><h1>Move the boundary.<br/><em>Prove what changes.</em></h1><p>The page API is ready in 140 ms. Location takes a second. Edit real source files and find out which wait your architecture can remove.</p><a className="intro-fact" href="/migration/timeline">Compare Pages and App Router on the request timeline →</a></section>
  <div className="workbench-grid">
   <section className="sequence"><h2>Your implementation path</h2><ol>{Sequence.stages.map(stage=><li key={stage.uid}><span className="step-number">{stage.number}</span><div><h3>{stage.title}</h3><p>{stage.goal}</p><div className="file-list">{stage.files.map(file=><code key={file}>migration/workspace/{file}</code>)}</div><code className="command">npm run migration:grade -- --mission={stage.number}</code></div></li>)}</ol></section>
   <aside className="scenario-builder"><span className="eyebrow">CONTROL THE REQUEST</span><h2>Choose your test conditions</h2><p>These choices set synthetic lab cookies. The member persona is an allowlisted fixture, not authentication.</p>
    <form action="/migration/session" method="post">
     <label>Implementation<select name="implementation" defaultValue="workspace"><option value="workspace">My editable workspace</option><option value="reference">Reference · comparison only</option></select></label>
     <label>Page API contract<select name="contract" defaultValue="independent"><option value="independent">Public facts independent of location</option><option value="coupled">Location required before page facts</option></select></label>
     <label>Location service<select name="scenario" defaultValue="slow"><option value="slow">Slow · 1,000 ms</option><option value="fast">Fast · 40 ms</option><option value="timeout">Beyond the 1,500 ms request budget</option><option value="unavailable">Service unavailable · HTTP 503</option></select></label>
     <div className="form-pair"><label>Demo persona<select name="persona"><option value="anonymous">Anonymous</option><option value="member-a">Member A · account preference North</option><option value="member-b">Member B · account preference South</option></select></label><label>Visitor attribution<select name="visitor"><option value="keep">Reuse or establish cookie</option><option value="missing">Leave cookie missing</option><option value="rotate">Rotate to a new visitor ID</option></select></label></div>
     <div className="form-pair"><label>Preferred store<select name="preferred" defaultValue="store-north"><option value="none">No cookie</option><option value="store-north">North</option><option value="store-south">South</option></select></label><label>Session SDD store<select name="sdd" defaultValue="store-west"><option value="none">No cookie</option><option value="store-east">East</option><option value="store-west">West</option></select></label></div>
     <button type="submit" className="gold-button">Launch this request <span aria-hidden="true">→</span></button>
     <button type="submit" name="view" value="timeline">Compare these conditions on the timeline →</button>
    </form>
   </aside>
  </div>
  <section className="dependency-brief"><div><span className="eyebrow">THE CONTRACT IS THE CONSTRAINT</span><h2>Same framework. Different critical paths.</h2></div><div className="dependency-lanes"><div><b>Coupled</b><span>Cookie snapshot</span><i>→</i><span>Location</span><i>→</i><span>Page API</span><i>→</i><strong>Product</strong></div><div><b>Independent</b><span>Cookie snapshot</span><i>→</i><span>Page API</span><i>→</i><strong>Product</strong><small>Location → fulfillment reveals separately</small></div></div><p>The second path requires a service contract that can supply correct public facts before location resolves. Suspense moves a supported wait; it does not make the resolver faster.</p></section>
  <section className="workbench-start"><div><h2>Start with a failing check</h2><p>Edit the workspace in your editor. The grader builds an isolated production app, inspects real responses and uses Chromium. A passing workspace run writes JSON evidence to import in the matching course lab.</p><p>The reference remains separate. No run is a security certification or a production performance benchmark.</p></div><pre><code>npm ci{ '\n'}npx playwright install chromium{'\n'}npm run migration:grade -- --mission=9</code></pre></section>
 </>
}
