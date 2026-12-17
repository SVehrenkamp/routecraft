'use strict'

// Saved with the course backup. The runner never executes code pasted into the workshop.
const Summit=(()=>{
 const {gates,receipt}=MigrationSequence.summit
 const phases=['design','build','validate','defend']
 const plan=[
  ['architecture','Draw the request path','Where does the single page read begin? Which work can overlap? Name the first visible product content and the smallest client boundary.'],
  ['isolation','Draw the trust boundary','Which facts can be shared across requests? Explain the cache identity, session store, missing visitor ID and source of authority at checkout.'],
  ['hypothesis','Set a release budget','Choose a measurable win over optimized Pages, a stop condition and a cheaper alternative. What result would change your mind?']
 ]
 const board=[
  ['engineering','Principal engineer','The resolver still takes a second. What got faster? Explain the observed sequence and predict what happens if the page service starts requiring a store.',['critical-path','read-budget','resilience']],
  ['commerce','Checkout lead','A returning shopper changes stores in a second tab after seeing $89. What can they buy? Explain how a retry after a lost response differs from a new intent.',['purchase','privacy']],
  ['leadership','VP of digital','The canary reports faster mobile LCP but one confirmed wrong-store order. What would you do now? Name the owner, rollback verification and evidence needed to resume.',['purchase','discovery','navigation','configuration']]
 ]
 const positions=['Roll back the canary','Hold for investigation','Expand the pilot']
 const fields=[...plan,...board]
 const label=id=>gates.find(g=>g[0]===id)?.[1]
 const score=s=>s.report?.checks.filter(c=>c.passed).length||0
 const complete=s=>score(s)===gates.length
 const normalize=v=>v?.trim().toLowerCase().replace(/\s+/g,' ')||''
 function gap(s){
  const seen=new Set()
  for(const [key,title] of fields){
   if(key==='engineering'&&!complete(s))return 'Pass all eight gates with one workspace report before finalizing.'
   const answer=normalize(s[key])
   if(answer.length<50||seen.has(answer))return 'Write a distinct response of at least 50 characters for “'+title+'”.'
   seen.add(answer)
  }
  if(!positions.includes(s.position))return 'Choose your rollout recommendation.'
  if(s.position==='Expand the pilot')return 'A confirmed order error triggered the stop rule. Revisit exposure before expanding.'
  for(const [key,title,,allowed] of board){
   if(!allowed.includes(s[key+'Gate']))return 'Cite a relevant observation for the '+title+' response.'
  }
  if(!s.reviewed)return 'Confirm the review criteria before sealing your defense.'
  return ''
 }
 function restore(raw,bad){
  const s={}
  if(raw===undefined)return s
  if(!raw||typeof raw!=='object'||Array.isArray(raw)){bad();return s}
  for(const [key] of fields){
   if(raw[key]===undefined)continue
   if(typeof raw[key]!=='string'){bad();continue}
   if(raw[key].length>4000)bad()
   s[key]=raw[key].slice(0,4000)
  }
  if(positions.includes(raw.position))s.position=raw.position
  for(const [key,,,allowed] of board)if(allowed.includes(raw[key+'Gate']))s[key+'Gate']=raw[key+'Gate']
  if(raw.report)try{s.report=receipt(raw.report)}catch{bad()}
  s.reviewed=raw.reviewed===true
  s.sealed=raw.sealed===true&&!gap(s)
  return s
 }
 function importReport(s,value){
  const report=receipt(value)
  s.report=report
  s.sealed=s.reviewed=false
  for(const [key] of board)delete s[key+'Gate']
 }
 function observation(s,id){
  if(!s.report||!id)return ''
  const m=s.report.metrics
  return ({
   'critical-path':`First product HTML · Pages ${m.pagesMs??'—'} ms, candidate ${m.productMs??'—'} ms. Delivery ${m.deliveryMs??'—'} ms.`,
   'read-budget':`Atlas document · ${m.reads??'—'} page reads, ${m.locations??'—'} location calls.`,
   privacy:'Two sessions used the same visitor ID and different delivery stores. Inspect the raw HTML and RSC data.',
   configuration:'Reordered campaign, absent buy block, duplicate block ID and unsupported schema.',
   discovery:'Direct entry with scripts disabled, public canonical, title, price and a retired product.',
   resilience:'Location service returned 503 and exceeded the 1.5 second budget in separate requests.',
   navigation:'Select M on Atlas, simulate focus and switch to Alpine without a second document.',
   purchase:'One fixed Atlas M intent per cart. Replays after a clean add and after price, stock, store and combined changes.'
  })[id]
 }
 function packet(s){
  const lines=['# Summit Pass · Northstar Outfitters',s.sealed?'Self-review complete':'Draft for review','## Proposed migration']
  for(const [key,title] of plan)lines.push('### '+title,s[key]||'Pending')
  lines.push('## Production fixture observations')
  if(s.report){
   lines.push(s.report.completedAt+' · workspace SHA-256 '+s.report.sourceDigest)
   for(const {id,passed} of s.report.checks)lines.push('**'+(passed?'PASS':'FAIL')+' · '+label(id)+'**  \n'+observation(s,id))
  }else lines.push('No workspace report imported.')
  lines.push('Local synthetic cases. Stream arrival measures HTML bytes. Field performance, real traffic and distributed checkout remain unverified.',
   '## Review panel',s.position||'Recommendation pending')
  for(const [key,title,q] of board)lines.push('### '+title,q,'Evidence · '+(label(s[key+'Gate'])||'Pending'),s[key]||'Pending')
  return lines.join('\n\n')+'\n'
 }
 function prompt(s,[key,title,q,allowed]){
  return `<div class="summit-prompt">
    <label for="summit-${key}">${title}</label><p id="ask-${key}">${q}</p>
    ${allowed?`<label class="summit-cite">Cite a release gate<select data-summit="${key}Gate">
    <option value="">Select evidence…</option>${allowed.map(id=>`<option value="${id}" ${s[key+'Gate']===id?'selected':''}>${label(id)}</option>`).join('')}</select></label>
    <p class="summit-fact" id="fact-${key}">${observation(s,s[key+'Gate'])}</p>`:''}
    <textarea data-summit="${key}" id="summit-${key}" aria-describedby="ask-${key}" rows="4" maxlength="4000">${esc(s[key])}</textarea></div>`
 }
 function design(s){
  return `<div class="eyebrow">Release brief · 01</div><h2>Can the jacket launch before the store resolves?</h2>
   <p>Northstar’s winter drop opens in six weeks. Pages starts both reads together, then holds the product until delivery resolves. Merchandising owns one ordered page API. Checkout stays on Pages.</p>
   <div class="summit-flow"><div><b>140 ms</b>Page configuration</div><div><b>1,000 ms</b>Delivery lookup</div><div><b>1 order</b>Wrong store stops rollout</div></div>
   <p>Migrate Atlas and support a switch to Alpine. Retire getInitialProps, page-query hydration and ProductContext on the new route. Keep the public URL, CMS contract and cart guarantees. Compare the pilot with improving Pages in place.</p>
   <h3>Your design record</h3><p class="muted">Sketch your own approach before opening the starter. Each response needs 50 characters. Use synthetic details only.</p>
   ${plan.map(row=>prompt(s,row)).join('')}`
 }
 function build(){
  return `<div class="eyebrow">Local implementation · 02</div><h2>Take over the pilot</h2>
    <p>The existing candidate compiles. Treat every visible result as a claim to verify. Work in your own editor inside <code>retail-lab/capstone/workspace/</code>. Earlier mission files are separate.</p>
    <h3>01　Run the storefront</h3>
    <p>From the repository root, install both dependency sets and Chromium once. If the local app is already running, go straight to the storefront.</p>
    <pre><code>npm ci
npm --prefix retail-lab ci
npx playwright install chromium
npm start</code></pre>
    <a class="secondary" target="_blank" rel="noopener" href="http://127.0.0.1:3000/summit">Launch scenario builder ↗</a>
    <h3>02　Own two files</h3>
    <p><code>product.jsx</code> owns metadata, reads, validation and rendering. <code>purchase.mjs</code> builds the add command and interprets the authoritative receipt. Keep the interfaces in <code>retail-lab/capstone/README.md</code>.</p>
    <p>Test the new campaign order with slow delivery. Change the session store, break the schema and rehearse a lost response after checkout. Try to disprove your design.</p>
    <h3>03　Grade the production build</h3>
    <pre><code>npm run capstone:grade</code></pre>
    <p>Run it in a second terminal after saving. A failing gate returns a nonzero exit and still writes a report. Build failures produce no new evidence. Check the timestamp before importing.</p>
    <a class="plain" href="retail-lab.zip" download>Download standalone lab ↓</a>`
 }
 function gatesView(s){
  return `<ol class="summit-gates">${gates.map(([id,title,hint],i)=>{
   const c=s.report?.checks[i]
   return `<li class="${!c?'':c.passed?'met':'miss'}"><span>${c?c.passed?'PASS':'RETRY':pad(i+1)}</span><div><b>${title}</b><p>${c?.passed?observation(s,id):hint}</p></div></li>`
  }).join('')}</ol>`
 }
 function validate(s){
  const r=s.report,m=r?.metrics
  return `<div class="eyebrow">Production evidence · 03</div><h2>Challenge the candidate</h2>
    <p>Import <code>retail-lab/evidence/summit.json</code>. A new report replaces all results and reopens the defense. Draft answers stay saved.</p>
    <label class="summit-upload">Import workspace report<input id="summit-report" type="file" accept=".json,application/json"></label>
    <div id="summit-error" role="alert"></div>
    ${r?`<div class="summit-trace"><div class="eyebrow">Atlas · slow delivery</div>
    ${[['Pages HTML',m.pagesMs],['Pilot HTML',m.productMs],['Pilot delivery',m.deliveryMs]].map(([name,ms])=>`<div class="summit-bar"><span>${name}</span><div><i style="width:${100*ms/Math.max(1,m.pagesMs,m.productMs,m.deliveryMs)}%"></i></div><b>${ms===null?'—':ms+' ms'}</b></div>`).join('')}
    <p>One local stream sample per router. HTML arrival excludes paint and hydration. The pilot adds configured store slots.</p>
    <small>${esc(new Date(r.completedAt).toLocaleString())} · SHA-256 ${r.sourceDigest.slice(0,12)}</small></div>`:''}
    <h3>${r?score(s)+' of '+gates.length+' gates passed':'Acceptance criteria'}</h3>${gatesView(s)}`
 }
 function defend(s){
  if(!complete(s))return `<div class="eyebrow">Review panel · 04</div><h2>Bring a verified build</h2>
   <p>The panel needs all eight gates from the same workspace run. Use a failed report to plan your next change. You can still export your draft.</p>
   <a class="secondary" href="#capstone/validate">Review the gates →</a>
   ${board.map(([,title,q])=>`<h3>${title}</h3><p>${q}</p>`).join('')}`
  return `<div class="eyebrow">Review panel · 04</div><h2>Defend your rollout</h2>
    <p>Answer each stakeholder in your own words. Cite a gate and explain what it can and cannot establish. Give each response at least 50 characters.</p>
    <div class="story"><b>New incident</b> · The canary has crossed the agreed stop threshold. One wrong-store order is confirmed. All synthetic checks still pass.</div>
    <label class="summit-cite">Recommendation<select data-summit="position"><option value="">Choose a response…</option>${positions.map(v=>`<option ${s.position===v?'selected':''}>${v}</option>`).join('')}</select></label>
    ${board.map(row=>prompt(s,row)).join('')}
    <label class="summit-confirm"><input type="checkbox" data-summit="reviewed" ${s.reviewed?'checked':''}>I explained an alternative, the limits of the measurements, a stop condition and how to verify recovery. I checked the report against my latest files.</label>
    <p class="muted">Self-review checks completeness and evidence links. Ask a peer to challenge the argument in the exported packet.</p>
    <div role="status" id="summit-status">${s.sealed?'Defense sealed · ready for peer review.':''}</div>
    <button class="primary" id="summit-seal" ${s.sealed?'disabled':''}>Seal defense</button>`
 }
 function view(part){
  const s=S.summit
  const i=Math.max(0,phases.indexOf(part))
  const status=s.sealed?'Defense sealed':complete(s)?'Ready to defend':s.report?'Revision needed':'Independent project'
  return `<div class="wrap summit"><div class="summit-hero">${motes()}<div class="eyebrow">Final expedition　/　Capstone</div>
   <h1>Summit Pass</h1><p>Northstar Outfitters · Winter launch</p></div>
   <nav class="stages" aria-label="Capstone phases">${phases.map((p,n)=>`<a href="#capstone/${p}" ${n===i?'class="here" aria-current="step"':''}>${icon(['pen','code','check','trophy'][n],17)}${p[0].toUpperCase()+p.slice(1)}</a>`).join('')}</nav>
   <div class="summit-layout"><article class="pageIn">${[design,build,validate,defend][i](s)}
   <div class="actions">${i?`<a class="plain" href="#capstone/${phases[i-1]}">← Back</a>`:'<a class="plain" href="#journey">Course map</a>'}
   ${i===3?'<button class="secondary" data-packet>Export packet ↓</button>':`<a class="primary" href="#capstone/${phases[i+1]}">${['Open build brief','Review evidence','Meet the panel'][i]} →</a>`}</div></article>
   <aside><div class="summit-side"><div class="eyebrow">Release record</div><h3 id="summit-state">${status}</h3>
   <div class="summit-count"><strong>${score(s)} / 8</strong> gates passed</div>
   <div class="summit-ticks">${gates.map((g,n)=>`<span title="${g[1]}" class="${s.report?s.report.checks[n].passed?'met':'miss':''}"></span>`).join('')}</div>
   <p class="muted">Drafts and the latest report travel with your workshop backup. Your code stays in the lab.</p>
   <button class="secondary" data-packet>${icon('book',16)} Export review packet</button>
   <a href="#notebook/brief">Mission 28 brief ↗</a>
   <a href="http://127.0.0.1:3000/migration/location" target="_blank" rel="noopener">Location &amp; identity ↗</a>
   <a href="http://127.0.0.1:3000/migration/timeline" target="_blank" rel="noopener">Request timeline ↗</a>
   <a href="http://127.0.0.1:3000/summit" target="_blank" rel="noopener">Storefront scenarios ↗</a></div></aside></div></div>`
 }
 function wire(){
  const s=S.summit
  for(const button of $$('[data-packet]'))button.onclick=()=>download(packet(s),'summit-pass.md')
  for(const input of $$('[data-summit]'))input.oninput=()=>{
   const key=input.dataset.summit
   s[key]=input.type==='checkbox'?input.checked:input.value
   if(key!=='reviewed'){
    s.reviewed=false
    const box=$('[data-summit="reviewed"]')
    if(box)box.checked=false
   }
   if(key.endsWith('Gate'))$('#fact-'+key.slice(0,-4)).textContent=observation(s,s[key])
   s.sealed=false
   if(complete(s))$('#summit-state').textContent='Ready to defend'
   if($('#summit-seal')){
    $('#summit-seal').disabled=false
    $('#summit-status').textContent=''
   }
   storeState()
  }
  const file=$('#summit-report')
  if(file)file.onchange=async()=>{
   const selected=file.files[0]
   if(!selected)return
   file.disabled=true
   try{
    if(selected.size>32000)throw Error('Choose the grader JSON file under 32 KB.')
    const data=JSON.parse(await selected.text())
    if(!file.isConnected)return
    importReport(s,data)
    storeState()
    render()
    toast('Report imported · '+score(s)+' of 8 gates passed')
   }catch(error){
    if(file.isConnected)$('#summit-error').textContent=error instanceof SyntaxError?'Invalid JSON. Choose summit.json.':error.message
   }finally{file.disabled=false;file.value=''}
  }
  const seal=$('#summit-seal')
  if(seal)seal.onclick=()=>{
   const issue=gap(s)
   if(issue){$('#summit-status').textContent=issue;return}
   s.sealed=true
   storeState()
   seal.disabled=true
   $('#summit-state').textContent='Defense sealed'
   $('#summit-status').textContent='Defense sealed · ready for peer review.'
   chime('win')
  }
 }
 return {view,wire,restore,packet,importReport,gap}
})()
