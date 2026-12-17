'use strict'
const experiments={
 prefetch:{
 inputs:[['Warming strategy','Automatic','Disabled','Focus or hover'],['Links with intent','4','8','12','18']],
 calc([a,b],seen){
 const n=[96,0,[4,8,12,18][b]][a],kb=18*n
 return {ok:n>=8&&kb<200&&seen.length>=3,summary:`${kb} KB speculative transfer`,
 rows:[['Links warmed',n,96],['Transfer (KB)',kb,1728],['Unused if 1 click (KB)',Math.max(kb-18,0),1728]],
 note:`Each distinct static destination costs 18 KB in this model. ${n?'One click on a warmed link can reuse its payload.':'The click pays for a cold route.'} Tried ${seen.length}/3 strategies.`,
 hint:'Compare all three strategies, then cap intent warming between 8 and 11 links.'}
 }},
 bundle:{
 inputs:[['Client entry','Entire product page','Details drawer','Static description only'],['Description delivery','Import renderer into client','Server-rendered children']],
 calc([a,b]){
 const n=a===0?122:a===1?(b===0?86:12):74
 return {ok:a===1&&b===1,summary:n+' KB client JavaScript',rows:[['Drawer code',a===2?0:12,122],['Markdown library',a===1&&b===1?0:74,122],['Other page imports',a===0?36:0,122]],
 note:[ 'The client page imports the whole feature tree. A slot needs a server parent.', b?'The server parent owns Description. Its rendered content still crosses the boundary.':'Importing the renderer brings its dependencies into the client graph.', 'The drawer now lacks a client owner for its click state.'][a],
 hint:'Place state in the drawer and pass the result of server work through a slot.'}
 }},
 registry:{
 inputs:[['Unknown optional block','Reject envelope','Skip and log','Render API module name'],['Required purchase block missing','Enable default button','Disable purchase and report'],['Known block order','Sort alphabetically','Preserve API order']],
 calc([a,b,c]){
 const checks=[['Valid · hero, copy, buy',c===1,c?'hero, copy, buy':'buy, copy, hero'],['Campaign v2 · new optional block',a===1,['Whole page rejected','Skipped and logged','Untrusted module'][a]],['Missing buy · required',b===1,b?'Safe failure':'Invented offer'],['Unsupported schema v99',true,'Rejected before dispatch']]
 return {ok:checks.every(r=>r[1]),summary:checks.filter(r=>r[1]).length+' / 4 payloads handled',checks,
 note:'The envelope validator always rejects unsupported schema versions. The registry controls how compatible versions render.',
 hint:'Make unknown optional content observable, keep the API sequence intact and fail closed for required commercial facts.'}
 }},
 query:{
 inputs:[['Snapshot owner','Server page loader','Legacy query prefetch'],['Query hydration','Keep dehydrated state','Remove dehydration'],['Browser observer','useQuery on mount and focus','No page query'],['Cart validation','Trust snapshot','Recheck price and stock']],
 calc([a,b,c,d]){
 const duplicate=a===0&&b===0,read=1+Number(duplicate),browser=c===0?(b===1?2:1):0
 return {ok:a===0&&b===1&&c===1&&d===1,summary:read+browser+' page API reads',
 rows:[['Server reads',read,2],['Browser reads',browser,2],['Query payload (KB)',b?0:150,150]],
 note:`Model assumptions include one focus after staleness. ${duplicate?'Keeping a separate query prefetch duplicates the server read. ':''}${c?'No automatic focus refresh. ':b?'No hydrated key, so the observer requests on mount and focus. ':'A warm observer refreshes on focus. '}${d?'Commit checks current terms.':'Stale stock can reach checkout.'}`,
 hint:'Remove both query paths. Ensure the cart transaction still verifies current commercial terms.'}
 }},
 build:{
 inputs:[['SKUs per market','2,000','5,000','10,000','2,000,000'],['Unlisted paths','Reject','Resolve on demand']],
 calc([a,b]){
 const n=[2000,5000,10000,2000000][a],count=4*n,t=count/40+100
 return {ok:n>=5000&&t<=720&&!!b,summary:Math.floor(t/60).toLocaleString()+' min '+t%60+' s to build',
 rows:[['Paths',count,40000],['Seconds',t,720],['Budget (s)',720,720]],
 note:`40 paths per second plus 100 seconds of setup. ${b?'A newly published SKU can be resolved.':'Products outside the snapshot fail until redeployed.'}`,
 hint:'Four markets multiply the SKU count. Leave headroom after the fixed 100-second setup and allow new products.'}
 }},
 stream:{
 inputs:[['Page service','One JSON envelope','Independent reads'],['Scheduling','Sequential','Parallel'],['Render boundary','Wait for all','Suspend reviews'],['Proxy buffering','Enabled','Disabled']],
 calc([a,b,c,d],seen){
 const first=a?140:920,last=a?(b?920:1060):920,hero=c&&d?first:last
 return{ok:a&&b&&c&&d&&seen.includes(0),summary:'Hero at '+hero+' ms',
 rows:[['Shell ready (ms)',50,1100],['Product data',first,1100],['Hero received',hero,1100],['Reviews received',last,1100]],
 note:(!a?'The page response resolves as a whole at 920 ms. Client boundaries cannot make its fields arrive earlier. ':!b?'Reviews start after the 140 ms product read. ':'Both reads start together. ')+(!d?'The proxy holds chunks until completion.':!c?'The server withholds product content until all data resolves.':'Reviews can reveal independently once their data arrives.'),
 hint:'Observe the one-response ceiling first. For the alternative, overlap the reads, suspend reviews and forward chunks.'}
 }},
 cache:{
 inputs:[['Independent server probe','30 s','301 s','3,601 s'],['Client stale window','30 s','60 s','300 s']],
 calc([a,b],seen){
 return {ok:seen.length===3&&b===1,summary:['Fresh server hit','Stale hit, refresh starts','Blocking refresh'][a],
 rows:[['Client reuse (s)',[30,60,300][b],300],['Revalidate (s)',300,3600],['Expire (s)',3600,3600]],
 note:`${seen.length} / 3 probes observed. Each probe goes straight to the server, starting from the same initial snapshot. There are no intervening refreshes.`,
 hint:'Visit each server probe. Client stale is a separate reuse interval of 60 seconds.'}
 }},
 edge:{
 inputs:[['CDN identity','Path only','Path and market','Market, path and representation'],['Private requests','Cache publicly','Bypass'],['Public requests','Cache','Bypass']],
 calc([a,b,c]){
 const hits=new Map()
 const req=[['US','HTML'],['US','RSC'],['CA','HTML'],['US','HTML'],['US','member'],['US','member B']]
 let count=0
 const checks=req.map(([market,kind])=>{
 const personal=kind.startsWith('member'),key=['p','p'+market,'p'+market+(personal?'HTML':kind)][a],skip=personal?b:c,v=market+' '+kind
 const hit=!skip&&hits.has(key)
 const found=hit?hits.get(key):v
 if(!skip)hits.set(key,found)
 if(hit&&v===found)count++
 return [v,v===found&&(!personal||!!skip),skip?'Bypass':(hit?'Hit · ':'Miss · ')+found]
 })
 return {ok:count>0&&checks.every(v=>v[1]),summary:count+' safe public hit'+(count===1?'':'s'),checks,note:'Toy replay treats document and RSC as distinct variants. Real distributions also need correct Vary, query, router header and deployment handling.',
 hint:'Keep public reuse on. Include market and representation and exclude all member responses from shared storage.'}
 }},
 bot:{
 inputs:[['Request client','Shopper','HTML-limited preview'],['Product','Live','Missing'],['Existence check','Inside streamed body','Before rendering']],
 calc([a,b,c],seen,x){
 const t=b&&c?40:a?240:60,status=b&&c?404:200
 return{ok:b&&c&&x.visits?.length===2,summary:'HTTP '+status+' · '+t+' ms to first byte',
 rows:[['First bytes',t,900],['Product metadata',b?0:240,900],['Reviews',b?0:900,900]],
 note:`Live clients observed ${x.visits?.length||0}/2. ${b?c?'A definitive pre-render check returns 404 with a noindex response.':'The 200 is committed before the missing result at 300 ms. Missing UI and noindex follow.':a?'The preview waits for metadata in the initial head. Reviews can stream later.':'The first shell arrives at 60 ms. Metadata arrives in the body at 240 ms.'}`,
 hint:'Compare both clients on Live first. For Missing, verify existence before any successful shell flushes.'}
 }},
 paint:{
 inputs:[['Hero discovery','Client carousel','Server HTML'],['Image selection','Oversized','Responsive sizes'],['Client work','Entire page','Interactive leaves'],['Space reservation','None','Fixed aspect ratio']],
 calc([a,b,c,d]){
 const times=[440,a?90:780,b?970:1550,c?320:570],l=times.reduce((a,b)=>a+b),inp=c?158:285
 return{ok:l<=2200&&inp<=180&&d,summary:`LCP ${l} ms · INP ${inp} ms · CLS ${d?'0.04':'0.19'}`,rows:['TTFB','Discovery','Download','Render delay'].map((v,i)=>[v,times[i],1600]),
 note:'LCP is the sum of these four phases in milliseconds. Client work affects both paint and input delay. Image geometry affects layout stability.',
 hint:'Advance hero discovery, match image size to the slot, reduce hydration and reserve the image space.'}
 }},
 canary:{
 inputs:[['2,100 sessions · LCP +2% · parity clean','Choose','Hold','Promote','Roll back'],['16,000 sessions · LCP +1% · parity clean','Choose','Hold','Promote','Roll back'],['12,000 sessions · LCP −8% · wrong member price','Choose','Hold','Promote','Roll back']],
 calc([a,b,c]){
 return {ok:a===1&&b===2&&c===3,summary:'Canary policy',note:'Example release rules require 10,000 eligible sessions and no more than 3% LCP regression for promotion. Hold when evidence is insufficient. Any customer price error forces immediate rollback.',
 hint:'Correctness comes first. Then check sample size, then the performance budget.'}
 }}
}
function selectLab(i,row,value){
 return `<label>${esc(row[0])}<select data-select="${i}">${row.slice(1).map((v,j)=>`<option value="${j}" ${value===j?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
}
function model(lab,x){
 const exp=experiments[lab.key],v=exp.inputs.map((_,i)=>+x.v[i]||0)
 x.seen=[...new Set([...(x.seen||[]),v[0]])]
 if(lab.key==='bot'&&!v[1])x.visits=[...new Set([...(x.visits||[]),v[0]])]
 return exp.calc(v,x.seen,x)
}
function labOutput(lab,x){
 const out=model(lab,x)
 return `<div class="eyebrow">Simulated output</div><h3>${esc(out.summary)}</h3>${(out.rows||[]).map(([label,n,max])=>`<div class="bar"><span>${esc(label)}</span><div><i style="width:${Math.min(100,n/max*100)}%"></i></div><b>${n.toLocaleString()}</b></div>`).join('')}${(out.checks||[]).map(([label,ok,msg])=>`<div class="trace"><span>${esc(label)}</span><b class="${ok?'ok':'wrong'}">${icon(ok?'check':'close',16)}${esc(msg)}</b></div>`).join('')}<p>${esc(out.note)}</p>`
}
function labComplete(m){
 const state=S.labs[m.uid]
 if(m.lab.key==='review')return !!state?.passed&&reviewDraft().ok
 return m.lab.type==='project'?MigrationSequence.passed(m.uid,state?.evidence):!!state?.passed
}
function projectEvidenceSummary(value){
 return value?`<b>Verified workspace snapshot</b><span>${esc(new Date(value.completedAt).toLocaleString())}</span><code>${esc(value.sourceDigest.slice(0,12))}</code>`:'<span>No verified workspace evidence imported yet.</span>'
}
function projectExercise(m,x){
 const stage=MigrationSequence.get(m.uid)
 return `<section class="executableLab"><div class="eyebrow">REAL NEXT.JS APPLICATION · MISSION ${stage.number}</div>
 <p>Edit the files in your local checkout, then verify the running application. The reference is available separately for comparison.</p>
 <ol class="projectSteps"><li><h3>Open the workbench</h3><p>Start the project with <code>npm start</code>. Use the session form to control synthetic cookie hints and location latency.</p><a class="secondary" href="http://127.0.0.1:3000/migration" target="_blank" rel="noopener noreferrer">Open local workbench ↗</a></li>
 <li><h3>Implement this stage</h3><div class="projectFiles">${stage.files.map(file=>`<code>retail-lab/migration/workspace/${esc(file)}</code>`).join('')}</div><p>Keep the provided API contract and inspect the actual request trace. The local lab README contains the declared fixture policy and reference paths.</p></li>
 <li><h3>Run the behavioral grader</h3><pre><code>npm run migration:grade -- --mission=${stage.number}</code></pre><ul class="projectChecks">${stage.checks.map(([,label])=>`<li>${icon('check',16)}${esc(label)}</li>`).join('')}</ul><p class="muted">The grader uses an isolated production build. Install dependencies and Chromium as described in the lab README. It reports observed behavior, not a production performance score or a secure certification.</p></li>
 <li><h3>Bring back the evidence</h3><p>A passing run writes <code>retail-lab/evidence/mission-${stage.number}.json</code>. Import that file here to unlock the checkpoint. Reference receipts and incomplete runs are rejected.</p><label class="evidenceUpload">Import workspace evidence<input type="file" id="projectEvidence" accept=".json,application/json"></label><div id="evidenceState" class="evidenceState">${projectEvidenceSummary(x.evidence)}</div></li></ol></section>`
}
function initLab(m){
 const lab=m.lab,x=S.labs[uid(mi)]||={v:[]}
 let fields=''
 if(lab.type==='project'){x.passed=labComplete(m);fields=projectExercise(m,x)}
 else if(lab.type==='board')fields=lab.rows.map((r,i)=>`<fieldset><legend>${esc(r[0])}</legend><div class="boardOpts">${order(m.id+i*3+i).map(k=>`<button data-pick="${i}" data-opt="${k}" aria-pressed="${x.v[i]===k}">${esc(r[k+1])}</button>`).join('')}</div><p class="rowHint" id="hint${i}"></p></fieldset>`).join('')
 else if(lab.type==='patch'){
 let p=0
 fields=`<div class="patch">${esc(lab.source).replaceAll('___',()=>{const i=p++;return `<input aria-label="${esc(lab.rows[i][0])}" data-patch="${i}" spellcheck="false" autocapitalize="off" autocomplete="off" value="${esc(x.v[i])}" placeholder="Gap ${i+1}" style="width:${Math.max(10,lab.rows[i][1].length+3)}ch">`})}</div><p class="muted">Enter a single expression per gap. The check compares expressions locally.</p>${lab.rows.map((r,i)=>`<div class="patchHelp"><b>${i+1}. ${r[0]}</b><p class="rowHint" id="hint${i}"></p></div>`).join('')}`
 }else if(lab.key==='review')fields=recordForm()
 else fields=`<div class="simControls">${experiments[lab.key].inputs.map((row,i)=>selectLab(i,row,+x.v[i]||0)).join('')}</div><div id="output" aria-live="polite">${labOutput(lab,x)}</div>`
 $('#lab').innerHTML=fields+`<div id="feedback" role="status"></div><div class="actions"><div class="group">${lab.key==='review'||lab.type==='project'?'':`<button class="plain" data-act="resetLab">Reset lab</button>`}<button class="plain" data-act="hint">Hint</button></div><button class="primary" data-act="run">${lab.type==='project'?'Verify imported evidence':lab.type==='patch'?'Check code':lab.key==='review'?'Review draft':'Check solution'}</button></div><div id="pass">${labComplete(m)?labPassed():''}</div>`
 storeState()
}
function labPassed(){
 return `<div class="apart passWrap">${icon('check',20)}<b>Lab complete</b>${cta(3,'Checkpoint')}</div>`
}
function labFeedback(ok,text){$('#feedback').innerHTML=`<div class="feedback ${ok?'good':'bad'}">${esc(text)}</div>`}
const normalize=v=>String(v||'').trim().replace(/\s+/g,'').replace(/;$/,'')
function reviewDraft(){
 if(!S.record.mode)return {ok:false,hint:'Choose a recommendation before reviewing the draft.'}
 const clean=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 const examples=prompts.map(p=>clean(p[2]))
 const seen=new Set()
 for(const [i,[title]] of prompts.entries()){
   const answer=clean(S.record[i])
   if(answer.length<25||seen.has(answer)||examples.includes(answer)){
     return {ok:false,hint:title+' needs a distinct response in your own words. Include at least 25 letters or digits.'}
   }
   seen.add(answer)
 }
 const pending=criteria.findIndex((_,i)=>!S.record.reviewed?.[i])
 if(pending!==-1)return {ok:false,hint:'Review “'+prompts[pending][0]+'” against its criterion and confirm it when ready.'}
 return {ok:true}
}
function solveLab(m,x){
 const l=m.lab
 if(l.type==='project')return {ok:MigrationSequence.passed(m.uid,x.evidence),hint:'Edit the workspace files, run the local grader, then import the successful evidence JSON for this mission. Reference runs do not unlock the course.'}
 if(l.type==='sim'){
 if(l.key==='review')return reviewDraft()
 return model(l,x)
 }
 const checks=l.rows.map((r,i)=>l.type==='board'?x.v[i]===0:normalize(x.v[i])===normalize(r[1]))
 return {ok:checks.every(Boolean),checks,hint:`${checks.filter(Boolean).length} of ${checks.length} correct. Review the highlighted items and retry.`}
}
function runLab(hint=false){
 const m=missions[mi],l=m.lab,x=S.labs[uid(mi)],sol=solveLab(m,x)
 if(l.rows)l.rows.forEach((r,i)=>{
 const field=$('#hint'+i)
 field.className='rowHint '+(sol.checks[i]?'ok':'wrong')
 field.textContent=sol.checks[i]?'Correct. '+r.at(-1):r.at(-1)+(hint&&l.type==='patch'?' Try '+r[1]+'.':'')
 })
 if(sol.ok){
 x.passed=true;storeState();chime('yes')
 labFeedback(true,l.type==='project'?'Workspace evidence accepted. Rehearse the architectural trade-off in the checkpoint.':l.key==='review'?'Self-review complete. Read your case aloud before the final checkpoint.':'Solution accepted. Apply the same reasoning to a new scenario in the checkpoint.')
 $('#pass').innerHTML=labPassed()
 const a=$('[data-gated]');if(a){a.href=link(mi,3);a.removeAttribute('data-gated');a.innerHTML=icon('trophy',17)+'Checkpoint'}
 $('#pass').scrollIntoView({block:'nearest'})
 }else{if(!hint)chime('no');labFeedback(false,sol.hint);$('#feedback').scrollIntoView({block:'nearest'})}
}
function updateLab(){
 const x=S.labs[uid(mi)],l=missions[mi].lab
 if($('#output'))$('#output').innerHTML=labOutput(l,x)
 $('#feedback').innerHTML='';$$('.rowHint').forEach(p=>p.textContent='')
 storeState()
}
