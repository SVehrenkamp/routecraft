'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const words=s=>esc(s).replace(/~(.+?)~/g,'<code>$1</code>')
const pad=n=>String(n).padStart(2,'0')
const key='routecraft.odyssey.v2', legacyKey='routecraft.odyssey.v1', recoveryKey=key+'.recovery'
const missionIds=missions.map(m=>m.uid)
let persistent=true,recoveryData=null,recovered=false
let S=Progress.empty()
try{
 const raw=localStorage.getItem(key), legacy=raw===null
 const source=legacy?localStorage.getItem(legacyKey):raw
 const loaded=Progress.load(source,missionIds,{legacy})
 S=loaded.state;recovered=loaded.recovered
 recoveryData=localStorage.getItem(recoveryKey)
 if(recovered){recoveryData=source;localStorage.setItem(recoveryKey,source)}
}catch{persistent=false}
const total=missions.length
const uid=i=>missions[i].uid
const complete=m=>S.completed.includes(m.uid)
const done=()=>missions.filter(complete).length
const current=()=>{const i=missions.findIndex(m=>!complete(m));return i<0?total-1:i}
const available=m=>complete(m)||m.id===current()
const chapter=i=>missions.filter(m=>m.c===i)
const collected=i=>chapter(i).filter(complete).length
const storageMessage='Autosave unavailable. Export your progress before closing this tab.'
function storeState(){
 try{localStorage.setItem(key,JSON.stringify(Progress.backup(S)))}catch{
  const notify=persistent
  persistent=false
  if(typeof document!=='undefined'){
   const status=$('#noteStatus')
   if(status)status.textContent=storageMessage
   if(notify)toast('Changes are kept in this tab. Export progress to save them.')
  }
 }
}
let timer,ac,view,mi,step,focusChapter=Math.floor(current()/4)
function toast(msg){$('#toast').textContent=msg;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2800)}
function chime(type){
 if(!S.sound)return
 try{ac ||= new (window.AudioContext||window.webkitAudioContext)()
 if(ac.state==='suspended')ac.resume()
 ;(type==='win'?[392,523,659,784]:type==='no'?[233,196]:[523,659]).forEach((hz,i)=>{
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.095
 o.type='triangle';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.22)
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.28)
 })}catch{S.sound=false;storeState();toast('Sound unavailable on this browser')}
}
const link=(id,stage=0)=>'#mission/'+(id+1)+'/'+stage
const resume=()=>done()===total?'#notebook/brief':link(current(),S.step)
const rank=()=>{let title='Explorer';for(let i=0;i<chapters.length&&collected(i)===chapter(i).length;i++)title=chapters[i][3];return title}
const pct=()=>Math.round(done()/total*100)
function header(){
 document.body.classList.toggle('calm',!S.motion)
 $('#header').innerHTML=`<div class="top wrap"><a href="#journey" class="brand"><img width="36" height="36" alt="" src="assets/logo.svg">Routecraft</a>
 <nav aria-label="Main">${[['map','Journey','journey'],['guide','Field Guide','guide'],['book','Notebook','notebook'],['trophy','Capstone','capstone']].map(([glyph,label,url])=>`<a href="#${url}" ${view===url||url==='journey'&&view==='mission'?'aria-current="page"':''}>${icon(glyph,19)}${label}</a>`).join('')}</nav>
 <div class="utilities"><button class="xp" data-act="profile" aria-label="${done()*100} XP, open progress">${icon('bolt',22)}${done()*100} XP</button><span></span><button class="audio plain" aria-label="Workshop sounds" title="Turn sounds ${S.sound?'off':'on'}" aria-pressed="${S.sound}" data-act="sound">${icon(S.sound?'sound':'mute',21)}</button><button class="profile" data-act="profile" aria-label="Profile and settings"><img width="38" height="38" src="assets/avatar.svg" alt=""></button></div></div>`
}
const picture=c=>sceneFor([0,1,6,2,3,4,5][c])
const sceneFor=i=>i===6?'<div class="scene lastScene"></div>':`<div class="scene" style="--x:${i%2*100}%;--y:${Math.floor(i/2)*50}%" aria-hidden="true"></div>`
const meter=()=>`<div class="meter" role="progressbar" aria-label="Missions complete" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done()}">${Array.from({length:total},(_,i)=>`<b class="${i<done()?'full':''}"></b>`).join('')}</div>`
const stats=[['layers',chapters.length+' chapters'],['swords',total+' missions'],['clock','~'+Math.ceil(missions.reduce((sum,m)=>sum+m.min,0)/60)+' hours']]
function home(){
 return `<section class="hero"><div class="backdrop"></div>${motes()}<div class="wrap intro">
 <div class="eyebrow kicker"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="currentColor"/><path d="M7 17V7l11 14M16 7v8" stroke="#181528" stroke-width="2"/></svg>Next.js 16 <span></span> Workshop</div>
 ${titleArt()}
 <p>Master the Next.js App Router by migrating a high-traffic retail storefront, one mission at a time.</p>
 <div class="stats">${stats.map(([g,label])=>`<span>${icon(g,18)}${label}</span>`).join('')}</div>
 <a href="${resume()}" class="primary start">${icon(done()===total?'trophy':'play',21)}${done()===total?'View migration brief':S.started?'Resume journey':'Start journey'}</a>
 </div></section>
 <section class="wrap journey" id="course"><div class="courseHead"><h2>${icon('sign',30)}Course map</h2>
 <div class="courseCount"><span><b>${done()}</b> / ${total} missions</span>${meter()}<strong>${pct()}%</strong></div></div>
 <div class="chapters">${chapters.map((c,i)=>chapterCard(c,i)).join('')}</div>
 <a href="#capstone" class="summit-entry">${icon('trophy',28)}<span><span class="eyebrow">Independent capstone</span><strong>Summit Pass · Defend your migration</strong></span>${icon('play',20)}</a>
 </section><footer class="wrap"><span>Routecraft · Next.js 16</span><button data-act="profile" class="plain">Progress &amp; settings</button></footer>`
}
function chapterCard(c,i){
 let count=collected(i),active=(i===Math.floor(current()/4)&&done()<total),list=chapter(i),closed=!list.some(available),cleared=count===list.length
 return `<article class="chapter ${active?'active':closed?'locked':cleared?'cleared':'visited'}">
 <button class="chapterTop" data-chapter="${i}" aria-controls="chapter${i}" aria-expanded="${focusChapter===i}">
 ${picture(i)}
 <div class="chapterText"><div class="eyebrow">Chapter ${pad(i+1)}<span class="sep">/</span><span class="area">${c[1]}</span></div>
 <h3>${c[0]}</h3>
 <div class="smallStats"><span>${icon('swords',16)}${list.length} missions</span><span>${icon('clock',16)}${list.reduce((a,m)=>a+m.min,0)} min</span><span>${icon('bolt',16)}${list.length*100} XP</span></div>
 </div><div class="chState">${active?`<span class="flag"><i></i>${count||S.started?'In progress':'Start here'}</span>`:closed?icon('lock',19):cleared?icon('check',23):count+' / '+list.length}</div>
 <span class="chev">${icon('down',20)}</span></button>
 <div class="chapterList" id="chapter${i}" ${focusChapter!==i?'hidden':''}>${list.map(m=>missionRow(m)).join('')}</div></article>`
}
function missionRow(m,compact=false){
 const unlocked=available(m),past=complete(m),now=!past&&m.id===current()
 return `<a class="missionrow ${now?'now':''} ${unlocked?'':'later'} ${compact&&mi===m.id?'selected':''}" href="${unlocked?link(m.id,now?S.step:0):'#'}" ${unlocked?'':'data-locked="'+m.id+'"'}><span class="node">${past?icon('check',16):now?icon('play',14):icon('lock',14)}</span><span class="rowTitle">${m.title}</span>${compact?'':`<small>${m.min} min</small><small class="rowxp">${icon('bolt',15)}100 XP</small>`}</a>`
}
function render(){
 const parts=location.hash.slice(1).split('/')
 if(parts[0]==='content'){$('#content').focus();return}
 if($('#modal').open)$('#modal').close()
 view=['mission','guide','notebook','capstone'].includes(parts[0])?parts[0]:'journey'
 mi=Number(parts[1])-1;step=Number(parts[2]||0)
 if(view==='mission'){
 if(!Number.isInteger(mi)||mi<0||mi>=total||!available(missions[mi])){location.replace('#journey');return}
 if(!Number.isInteger(step)||step<0||step>4)step=0
 if(step===4&&!complete(missions[mi]))step=3
 if(step===3&&!complete(missions[mi])&&!labComplete(missions[mi]))step=2
 if(location.hash!==link(mi,step))history.replaceState(null,'',link(mi,step))
 S.started=true;if(mi===current()){S.step=step;S.resumeId=uid(mi)}
 focusChapter=Math.floor(current()/4)
 storeState()
 }
 header()
 $('#content').innerHTML=(persistent?'':'<div class="notice" role="status">Storage is unavailable. Export your progress from the profile before closing the tab.</div>')+(recovered?'<div class="notice" role="status">Some saved progress needed recovery. Your recoverable notes were kept. Original data is available from Progress &amp; settings.</div>':'')+(view==='journey'?home():view==='mission'?mission(missions[mi]):view==='guide'?guide():view==='capstone'?Summit.view(parts[1]):notebook(parts[1]))
 if(view==='capstone')Summit.wire()
 if(view==='mission'&&step===2)initLab(missions[mi])
 if(view==='guide'){
 if(parts[1]==='migration'){
 $$('.chip[data-filter]').forEach(b=>b.classList.toggle('on',b.dataset.filter==='2'))
 }
 filterGuide()
 }
 document.title=(view==='mission'?missions[mi].title:view==='guide'?'Field Guide':view==='notebook'?'Notebook':view==='capstone'?'Summit Pass':'App Router Odyssey')+' · Routecraft'
 if(view==="guide"&&Number.isInteger(mi)&&missions[mi]){const b=$(`[data-topic="${mi}"]`);openTopic(b);requestAnimationFrame(()=>b.scrollIntoView({block:"start"}))}
 window.scrollTo({top:0,behavior:'instant'})
 $('#content').focus({preventScroll:true})
}

 const stages=['Briefing','Code','Lab','Checkpoint']
const objLink=id=>D[id][1].startsWith('http')?D[id][1]:'https://nextjs.org/docs/app/'+D[id][1]
const refs=m=>`<div class="refs">${m.refs.map(k=>`<a href="${objLink(k)}" target="_blank" rel="noopener noreferrer">${icon('link',15)}${esc(D[k][0])}</a>`).join('')}</div>`
function formatCode(t){
 return t.split('\n').map(line=>`<span class="codeline">${line.split(/(\/\/.*|'[^'\n]*'|"[^"\n]*"|\b(?:import|export|default|async|function|return|const|if|type|from|true|false|null|await|throw|new|case|switch|let|of)\b|\b\d+\b|\b[A-Z]\w*\b)/g).map((s,i)=>i%2?`<span class="${s.startsWith('//')?'comment':/^['"]/.test(s)?'string':/^[\dA-Z]/.test(s)?'type':'keyword'}">${esc(s)}</span>`:esc(s)).join('')||' '}</span>`).join('\n')
}
function snippet(m){
 const scope={
  'pages-to-app':'Directory map', 'quick-views':'Directory map',
  'cdn-delivery':'Illustrative HTTP exchange', 'bot-rendering':'Shell script · local companion',
  'canary-rollback':'Playwright test · local companion', 'architecture-review':'Illustrative decision record'
 }
 return `<p class="muted">${scope[m.uid]||'TypeScript excerpt · supply the application helpers and domain types in your project.'}</p><div class="snippet"><div class="apart"><span>${icon('code',18)}${esc(m.file)}</span><button class="plain" data-copy="${m.id}">${icon('copy',16)}Copy</button></div><pre tabindex="0"><code>${formatCode(m.code)}</code></pre></div>`}
function concepts(m){return `<div class="concepts">${m.concepts.map(s=>{let [title,p]=s.split('|');return `<section><h3>${title}</h3><p>${words(p)}</p></section>`}).join('')}</div>`}
function starButton(m){return `<button data-star="${m.id}" class="plain pin" aria-label="Bookmark ${esc(m.title)}" title="Bookmark mission" aria-pressed="${S.stars.includes(m.uid)}">${icon('pin',19)}</button>`}
const verify=m=>`<div class="tip"><h3>${icon('lab')}Try it in your repo</h3><p>${words(m.experiment)}</p>
 ${['client-boundary','retire-react-query','retire-product-context'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge/query" target="_blank" rel="noopener noreferrer">Retire React Query in The Forge ↗</a>':''}
 ${['retire-product-context','stream-critical-path','shopper-performance'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge" target="_blank" rel="noopener noreferrer">Practice in The Forge ↗</a>':''}
 ${['retire-get-initial-props','stream-critical-path','cache-layers','cache-components','shopper-performance'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/location" target="_blank" rel="noopener noreferrer">Open location &amp; identity lab ↗</a>':''}
 ${['stream-critical-path','shopper-performance','migration-instrumentation'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/performance" target="_blank" rel="noopener noreferrer">Open performance engineering lab ↗</a>':''}
 ${['segments-and-state','navigation-prefetch','retire-product-context','cache-layers'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge/navigation" target="_blank" rel="noopener noreferrer">Navigate between products in The Forge ↗</a><a class="secondary" href="http://127.0.0.1:3000/migration/navigation" target="_blank" rel="noopener noreferrer">Open navigation lifecycle inspector ↗</a>':''}
 ${['client-boundary','configuration-registry','retire-product-context','stream-critical-path'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge/config" target="_blank" rel="noopener noreferrer">Build a server registry in The Forge ↗</a><a class="secondary" href="http://127.0.0.1:3000/migration/config" target="_blank" rel="noopener noreferrer">Open configuration-driven rendering lab ↗</a>':''}
 ${['server-writes','retire-react-query','cache-invalidation'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge/cart" target="_blank" rel="noopener noreferrer">Protect the cart in The Forge ↗</a><a class="secondary" href="http://127.0.0.1:3000/migration/cart" target="_blank" rel="noopener noreferrer">Open transaction consistency lab ↗</a>':''}
 ${['client-boundary','retire-react-query','retire-product-context'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/imports" target="_blank" rel="noopener noreferrer">Open client import graph ↗</a>':''}
 ${m.uid==='failure-recovery'?'<a class="secondary" href="http://127.0.0.1:3000/recovery" target="_blank" rel="noopener noreferrer">Open recovery lab ↗</a>':''}
 ${['cache-layers','cache-invalidation','cdn-delivery'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/cache" target="_blank" rel="noopener noreferrer">Open cache inspector ↗</a>':''}
 ${['cache-layers','cache-invalidation','cdn-delivery'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/forge/cache" target="_blank" rel="noopener noreferrer">Fix the cache leak in The Forge ↗</a>':''}
 ${['metadata-canonicals','bot-rendering'].includes(m.uid)?'<a class="secondary" href="http://127.0.0.1:3000/migration/seo" target="_blank" rel="noopener noreferrer">Open SEO response inspector ↗</a>':''}</div>`
const cta=(n,label)=>`<a href="${link(mi,n)}" class="primary">${label}</a>`
function mission(m){
 const c=m.c
 return `<div class="wrap workspace"><aside><a href="#journey" class="plain maplink">${icon('map',18)} Course map</a>
 <div class="asideBox">${picture(c)}<div class="asideInner">
 <div class="eyebrow">Chapter ${pad(c+1)} · ${chapters[c][1]}</div><h3>${chapters[c][0]}</h3>
 ${chapter(c).map(x=>missionRow(x,true)).join('')}
 </div></div>
 <div class="asideLinks"><button class="plain" data-note="${mi}">${icon('pen',18)} ${S.notes[uid(mi)]?'Edit':'Add'} mission note</button><a href="#notebook/brief" class="plain">${icon('book',18)} Migration brief</a></div>
 </aside>
 <article class="lesson"><div class="apart"><div class="eyebrow">Mission ${pad(mi+1)} / ${total} <span class="sep">·</span> ${m.min} min</div><div class="group"><button class="plain" data-note="${mi}" title="Mission note" aria-label="Mission note">${icon('pen',19)}</button>${starButton(m)}</div></div>
 <h1>${m.title}</h1>
 <div class="stages">${stages.map((s,i)=>{const disabled=i===3&&!labComplete(m)&&!complete(m);return `<a ${i===step?'aria-current="step"':''} ${disabled?'data-gated="true" href="#"':'href="'+link(mi,i)+'"'} class="${i===step?'here':i<step?'was':''}">${icon(disabled?'lock':['guide','code','lab','trophy'][i],17)}${s}</a>`}).join('')}</div>
 <div class="pageIn">${step===0?`<div class="story">${words(m.story)}</div>${[0,8,10].includes(mi)?compareTrace():''}${concepts(m)}<div class="actions">${cta(1,'Explore the code')}</div>`:
 step===1?`${snippet(m)}<p>${words(m.read)}</p>${verify(m)}${mi===0||m.c===2?projectCard():''}<h3 class="refsTitle">Further reading</h3>${refs(m)}<div class="actions"><a href="${link(mi)}" class="plain">Briefing</a>${cta(2,'Enter lab')}</div>`:
 step===2?`<div class="labIntro"><h2>${m.lab.title}</h2><p>${words(m.lab.goal)}</p></div><div id="lab"></div>`:
 step===3?checkpoint(m):reward(m)}</div>
 </article></div>`
}
function order(id){return [[2,0,1],[1,2,0],[0,2,1],[2,1,0],[0,1,2],[1,0,2]][(id*5+Math.floor(id/4))%6]}
function checkpoint(m){
 const {situation,questions}=Checkpoints[m.uid]
 return `<div class="test"><div class="story">${words(situation)}</div>
 ${questions.map((q,i)=>`<fieldset class="decision" data-question="${i}">
 <legend><span class="eyebrow">Decision ${i+1} of ${questions.length}</span>${words(q.prompt)}</legend>
 <div class="choices">${q.choices.map(([label],n)=>`<button data-answer="${n}" aria-pressed="false"><b>${'ABC'[n]}</b><span>${words(label)}</span></button>`).join('')}</div>
 <div class="rationale" tabindex="-1"></div></fieldset>`).join('')}
 <div id="result" role="status">Choose one answer for each decision.</div>
 <div class="actions"><a class="plain" href="${link(mi,2)}">Review lab</a><button class="primary" id="check" data-act="check" disabled>Check decisions</button></div></div>`
}
function checkAnswer(){
 const fields=$$('[data-question]')
 const selected=fields.map(f=>f.querySelector('[aria-pressed=true]'))
 if(selected.some(x=>!x))return
 const questions=Checkpoints[uid(mi)].questions
 const results=gradeDecisions(questions,selected.map(x=>Number(x.dataset.answer)))
 const missed=results.indexOf(false)
 fields.forEach((field,i)=>{
   const ok=results[i],el=selected[i]
   el.classList.add(ok?'pass':'fail')
   if(ok)field.disabled=true
   const why=questions[i].choices[el.dataset.answer][1]
   field.querySelector('.rationale').innerHTML=`<div class="feedback ${ok?'good':'bad'}"><b>${ok?'Correct.':'Reconsider.'}</b> ${words(why)}</div>`
 })
 $('#check').disabled=true
 $('#result').textContent=missed<0?'Both decisions correct.':results.some(Boolean)?'One correct. Revise the other decision.':'Revisit both decisions.'
 if(missed<0){
 if(!complete(missions[mi])){S.completed.push(uid(mi));S.step=0;S.resumeId=uid(current());S.answers[uid(mi)]=true;focusChapter=Math.floor(current()/4);header()}
 $('#check').outerHTML=cta(4,'Mission debrief')
 chime('win')
 }else{S.attempts[uid(mi)]=(S.attempts[uid(mi)]||0)+1;chime('no')}
 storeState()
 const feedback=fields[Math.max(missed,0)].querySelector('.rationale')
 feedback.focus({preventScroll:true})
 feedback.scrollIntoView({block:'center'})
}
function reward(m){
 const final=m.id===total-1,end=m.id%4===3
 return `<div class="reward">${motes()}<div class="medal">${icon(end?'trophy':'check',40)}</div><div class="eyebrow">${end?'Chapter complete':'Mission complete'} · 100 XP</div><h2>${final?'Route Architect':end?chapters[m.c][3]+' unlocked':m.title}</h2>
 <p>${m.insight}</p><div class="group">${final?'<a class="primary" href="#capstone">Enter Summit Pass</a><a class="plain" href="#notebook/brief">Open migration brief</a>':ctaLink(m.id+1,end?'Start next chapter':'Next mission')}<button class="secondary" data-note="${m.id}">${icon('pen',17)}Notebook</button></div></div>
 <div class="tip"><h3>${icon('book',20)}${final?'Prepare for your review':'Next up'}</h3><p>${final?'Use the migration brief to rehearse your recommendation. Replace example assumptions with real baselines and export your decisions.':missions[m.id+1].story}</p></div>`
}
const ctaLink=(id,label)=>`<a href="${link(id)}" class="primary">${icon('play',17)}${label}</a>`
function guide(){
 return `<div class="wrap shelf"><div class="eyebrow">Next.js 16 · Reference</div><h1>Field Guide</h1><p class="sub">Search all 28 missions, including upcoming chapters. Open a topic for the implementation, trade-offs and official references.</p>
 ${projectCard()}<div class="find">${icon('search',21)}<input type="search" placeholder="Search getInitialProps, React Query, SEO…" aria-label="Search field guide" id="search"></div>
 <div class="filters"><button class="chip on" data-filter="all">All topics</button><button class="chip" data-filter="2">Your migration</button><button class="chip" data-filter="stars">Bookmarks</button><button class="chip" data-filter="review">Practice again</button></div>
 <p id="count" aria-live="polite"></p><div id="results"></div>
 <div class="guideEnd">Based on the Next.js 16 App Router documentation, including 16.5 guidance. Check your installed minor before using newer APIs. The default examples assume Cache Components is off unless labeled. Code excerpts omit project-specific imports, helpers and types. Labs use modeled data and local checks. Timing and payload values are illustrative.</div></div>`
}
function fieldCard(m){
 return `<article class="field"><div class="apart"><button data-topic="${m.id}" aria-expanded="false"><div><div class="eyebrow">${pad(m.id+1)} · ${chapters[m.c][1]}</div><h3>${m.title}</h3></div>${icon('down',19)}</button>${starButton(m)}</div>
 <div class="fieldDetail" hidden></div></article>`
}
function filterGuide(){
 $$('.chip[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('on')))
 const term=$('#search').value.toLowerCase().trim(),cat=$('.chip.on').dataset.filter
 const arr=missions.filter(m=>(cat==='all'||(cat==='stars'?S.stars.includes(m.uid):cat==='review'?S.attempts[m.uid]>0:m.c===+cat))&&[m.title,chapters[m.c][0],m.insight,m.story,m.read,m.experiment,m.code,...m.concepts].join(' ').toLowerCase().includes(term))
 $('#count').textContent=arr.length+' '+(arr.length===1?'topic':'topics')
 $('#results').innerHTML=arr.map(fieldCard).join('')||`<div class="empty">${term?'No matches. Try another term.':cat==='stars'?'Bookmark a topic to keep it here.':'Topics you retry at a checkpoint will appear here.'}</div>`
}
const prompts=[
 ['Decision and alternative','What would you pilot and why? What is the credible alternative?','Pilot one brand family against optimized Pages. Keep the single endpoint. Defer checkout until the user experience and origin cost justify a larger rollout.'],
 ['Architecture and trade-offs','Where do configuration, state, price and cache ownership live?','Validate a single response in a request-scoped server loader. Render known blocks on the server and pass small props to keyed controls. Remove page query hydration and shared product context. The API still gates product visibility.'],
 ['Performance and search evidence','Which measurements and release gates protect shoppers and crawlers?','Compare p75 mobile LCP and INP, cart conversion, calls per view and HTML plus RSC bytes. Require parity on redirects, canonicals, status, offers, schema and limited-client previews. Confirm baselines with analytics and search.'],
 ['Ownership and rollback','Who decides, what halts the ramp and how do you reverse the change?','Delivery lead holds the pilot for a regression and rolls back immediately on price, cart or indexing errors. Restore the previous deployment, purge affected variants and recheck active carts and old tabs.']
]
const criteria=[
 'I compared a credible alternative and named a customer outcome that would change my decision.',
 'I explained what waits for location, which data can be shared and what the cart must verify.',
 'I distinguished measurements from assumptions and specified a performance or search release gate.',
 'I named a decision owner, a stop condition and a way to verify rollback.'
]
function recordForm(){
 return `<div class="record"><label>Recommendation<select data-record="mode">${['','Pilot one route family','Hold for more evidence','Expand a proven pilot','Design a new storefront'].map(v=>`<option value="${v}" ${S.record.mode===v?'selected':''}>${v||'Choose a position'}</option>`).join('')}</select></label>
 ${prompts.map(([title,hint],i)=>`<div><label for="brief${i}">${title}</label><span>${hint}</span><textarea maxlength="8000" data-record="${i}" rows="4" id="brief${i}">${esc(S.record[i])}</textarea><button class="plain" data-sample="${i}">${icon('pen',15)}Insert example</button><label class="reviewCriterion"><input type="checkbox" data-review="${i}" ${S.record.reviewed?.[i]?'checked':''}> ${criteria[i]}</label></div>`).join('')}
 <p class="muted">Self-review only. The workshop checks for distinct drafts, unchanged examples and your confirmations. Ask a peer to challenge your reasoning. Saved in this browser.</p></div>`
}
function notebook(which){
 const brief=which==='brief'
 return `<div class="wrap shelf"><div class="eyebrow">${done()} / ${total} missions complete</div><h1>Notebook</h1>
 <div class="tabs"><a ${brief?'':'aria-current="page"'} class="${brief?'':'on'}" href="#notebook">Mission notes</a><a ${brief?'aria-current="page"':''} class="${brief?'on':''}" href="#notebook/brief">Migration brief</a></div>
 ${brief?`<div class="apart wraprow"><h2>Architecture review</h2><button class="secondary" data-act="brief">Export brief (.md)</button></div><p class="sub">Draft a decision record for your leads. Completed mission takeaways are attached to the export. Your private mission notes stay separate.</p>${recordForm()}`:`<div class="apart wraprow"><h2>Mission notes</h2><button class="secondary" data-act="notes">Export notes (.md)</button></div><p class="sub">Edit notes from a mission or here. Notes and progress stay in this browser. Use your profile to move a backup to another device.</p>`}
 <div class="saved">${missions.filter(m=>brief?complete(m):available(m)||S.notes[m.uid]).map(m=>`<article class="field"><div class="apart"><a href="${link(m.id)}"><div class="eyebrow">Mission ${pad(m.id+1)}</div><h3>${m.title}</h3></a>${brief?'':`<button class="secondary" data-note="${m.id}">${icon('pen',16)}${S.notes[m.uid]?'Edit':'Add'}</button>`}</div><p>${brief?m.insight:esc(S.notes[m.uid])||'No notes yet.'}</p></article>`).join('')}</div></div>`
}
function markdown(brief){
 let intro=brief?`# Storefront architecture review\n\n## ${S.record.mode||'Decision pending'}\n\n${prompts.map(([title],i)=>'### '+title+'\n\n'+(S.record[i]||'To be decided.')).join('\n\n')}\n\n## Workshop takeaways\n\nThese are design considerations, not measured results.`:'# App Router Odyssey · Mission notes'
 return intro+'\n\n'+missions.filter(m=>brief?complete(m):S.notes[m.uid]).map(m=>'### '+pad(m.id+1)+' · '+m.title+'\n\n'+(brief?m.insight:S.notes[m.uid])+'\n\n'+m.refs.map(id=>'['+D[id][0]+']('+objLink(id)+')').join(' · ')).join('\n\n')+'\n'
}
function download(text,name,type='text/markdown'){
 const url=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a')
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
function dialog(title,content){
 const d=$('#modal')
 d.innerHTML=`<div class="apart"><h2 id="modalTitle">${esc(title)}</h2><button class="plain" data-act="close" aria-label="Close">${icon('close',24)}</button></div>${content}`
 d.setAttribute('aria-labelledby','modalTitle')
 if(!d.open)d.showModal()
}
function profile(){
 dialog('Your progress',`<div class="profileInfo group"><img src="assets/avatar.svg" width="64" height="64" alt=""><div><div class="eyebrow">${done()*100} XP · ${pct()}% complete</div><h3>${rank()}</h3></div></div>
 <div class="apart">${meter()}${done()} / ${total} missions</div>
 <div class="badges">${chapters.map((c,i)=>`<div class="group ${collected(i)===chapter(i).length?'unlocked':''}">${icon(collected(i)===chapter(i).length?'trophy':'lock',16)}${c[3]}</div>`).join('')}</div>
 <label class="apart">Animated effects<input type="checkbox" id="motion" ${S.motion?'checked':''}></label>
 <label class="apart">Workshop sounds<input type="checkbox" id="audio" ${S.sound?'checked':''}></label>
 <p>Progress and notes are saved in this browser. Transfer them to another device with a backup.</p>
 <div class="group wraprow"><button class="secondary" data-act="backup">Export progress</button><button class="secondary" data-act="restore">Import backup</button>${recoveryData?'<button class="secondary" data-act="recovery">Export recovery data</button>':''}<input type="file" accept=".json" hidden id="file"></div>`)
}
function note(i){
 dialog(missions[i].title,`<label class="eyebrow" for="note">Mission note</label><textarea id="note" data-id="${i}" rows="9" maxlength="20000" placeholder="What would you change on your team’s route?">${esc(S.notes[uid(i)])}</textarea><div class="apart"><span class="muted" id="noteStatus" role="status">${persistent?'Autosaved in this browser':storageMessage}</span><button class="primary" data-act="close">Done</button></div>`)
 $('#note').focus()
}


function changeSound(){
 S.sound=!S.sound;chime('yes');storeState();header()
}
const validateBackup=t=>Progress.importBackup(t,missionIds)
let importing
document.addEventListener('click',async e=>{
 const b=e.target.closest('a,button')
 if(!b)return
 const d=b.dataset
 if(b.classList.contains('skip')){e.preventDefault();$('#content').focus();return}
 if(d.chapter!=null){
 const show=b.getAttribute('aria-expanded')==='false'
 b.setAttribute('aria-expanded',show)
 $('#chapter'+d.chapter).hidden=!show
 }else if(d.locked!=null){
 e.preventDefault();let m=missions[+d.locked]
 dialog('Mission locked',`<p>Complete <b>${missions[m.id-1].title}</b> to unlock this mission. You can preview the concepts and code in the Field Guide.</p><div class="group wraprow"><a class="primary" href="${resume()}">${S.started?'Resume':'Start'} journey</a><a class="secondary" href="#guide/${m.id+1}">Preview topic</a></div>`)
 }else if(d.gated){e.preventDefault();toast('Complete the lab to unlock this checkpoint.')}
 else if(d.note!=null)note(+d.note)
 else if(d.copy!=null){
 try{await navigator.clipboard.writeText(missions[+d.copy].code);toast('Code copied')}catch{dialog('Copy code',`<textarea readonly rows="10">${esc(missions[+d.copy].code)}</textarea>`);$('#modal textarea').select()}
 }else if(d.star!=null){
 const id=+d.star,on=!S.stars.includes(uid(id))
 S.stars=on?[...S.stars,uid(id)]:S.stars.filter(v=>v!==uid(id))
 b.setAttribute('aria-pressed',on);storeState();toast(on?'Bookmarked in the Field Guide':'Bookmark removed')
 if(view==='guide'&&$('.chip.on').dataset.filter==='stars')filterGuide()
 }else if(d.filter!=null){
 $$('.chip[data-filter]').forEach(x=>x.classList.toggle('on',x===b))
 if(d.filter==='2'||location.hash==='#guide/migration')history.replaceState(null,'',d.filter==='2'?'#guide/migration':'#guide')
 filterGuide()
 }else if(d.topic!=null)openTopic(b)
 else if(d.answer!=null){
 const field=b.closest('[data-question]')
 if(field.disabled||b.getAttribute('aria-pressed')==='true')return
 field.querySelectorAll('[data-answer]').forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.remove('fail')})
 field.querySelector('.rationale').replaceChildren()
 const ready=$$('[data-question]').every(f=>f.querySelector('[aria-pressed=true]')&&!f.querySelector('.fail'))
 $('#result').textContent=ready?'Ready to check both decisions.':'Choose an answer for the remaining decision.'
 $('#check').disabled=!ready
 }else if(d.pick!=null){
 $$('[data-pick="'+d.pick+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 S.labs[uid(mi)].v[+d.pick]=+d.opt;updateLab()
 }else if(d.sample!=null){
 const f=$('#brief'+d.sample)
 if(f.value.trim()&&!confirm('Replace this response with the workshop example?'))return
 f.value=prompts[+d.sample][2];f.dispatchEvent(new Event('input',{bubbles:true}));f.focus()
 }else if(d.act){
 switch(d.act){
 case 'sound':changeSound();break
 case 'profile':profile();break
 case 'close':$('#modal').close();break
 case 'notes':if(!Object.values(S.notes).some(Boolean)){toast('Add your first note before exporting.');break}download(markdown(false),'routecraft-notes.md');break
 case 'brief':download(markdown(true),'migration-brief.md');break
 case 'recovery':if(recoveryData)download(recoveryData,'routecraft-recovery.json','application/json');break
 case 'backup':download(JSON.stringify(Progress.backup(S)),'routecraft-progress.json','application/json');break
 case 'restore':$('#file').click();break
 case 'import':if(importing){S=importing;importing=null;storeState();focusChapter=Math.floor(current()/4);location.hash='journey';render();toast('Progress restored')}break
 case 'check':checkAnswer();break
 case 'run':runLab();break
 case 'hint':runLab(true);break
 case 'resetLab':S.labs[uid(mi)]={v:[],passed:!!S.labs[uid(mi)].passed};initLab(missions[mi]);break
 }
 }
 if(b.hash&&location.hash===b.hash&&$('#modal').open)$('#modal').close()
 if(b.classList.contains('primary')&&b.tagName==='A')chime('yes')
})
function openTopic(b){
 const m=missions[+b.dataset.topic],f=b.closest('.field').querySelector('.fieldDetail')
 const open=f.hidden;b.setAttribute('aria-expanded',open);f.hidden=!open
 if(open)f.innerHTML=`<div class="story">${words(m.story)}</div>${concepts(m)}${snippet(m)}<p>${words(m.read)}</p>${verify(m)}${refs(m)}${available(m)?ctaLink(m.id,'Open mission'):'<p class="muted">Complete earlier missions on the course map to play this lab.</p>'}`
}
document.addEventListener('input',e=>{
 const f=e.target,d=f.dataset
 if(f.id==='search'){filterGuide();return}
 if(f.id==='note')S.notes[uid(f.dataset.id)]=f.value
 else if(d.record!=null||d.review!=null){
   const review=S.record.reviewed||=[false,false,false,false]
   if(d.review!=null)review[d.review]=f.checked
   else{
     S.record[d.record]=f.value
     for(const box of $$('[data-review]')){
       if(d.record==='mode'||box.dataset.review===d.record)review[box.dataset.review]=box.checked=false
     }
   }
   const lab=S.labs['architecture-review']
   if(lab)lab.passed=false
   if($('#lab')){
     $('#pass').replaceChildren()
     const link=$('.stages a:nth-child(4)')
     if(!complete(missions[mi])){link.href='#';link.dataset.gated='true';link.innerHTML=icon('lock',17)+stages[3]}
     updateLab()
   }
 }
 else if(d.patch!=null){S.labs[uid(mi)].v[d.patch]=f.value;updateLab()}
 else return
 storeState()
})
document.addEventListener('change',async e=>{
 const f=e.target,d=f.dataset
 if(f.id==='motion'){S.motion=f.checked;storeState();header()}
 if(f.id==='audio')changeSound()
 if(d.select!=null){S.labs[uid(mi)].v[d.select]=+f.value;updateLab()}
 if(f.id==='projectEvidence'&&f.files.length){
 try{
  const file=f.files[0]
  if(file.size>100000)throw Error('Evidence files must be under 100 KB.')
  const evidence=MigrationSequence.evidence(JSON.parse(await file.text()),uid(mi))
  S.labs[uid(mi)]||={v:[]}
  S.labs[uid(mi)].evidence=evidence
  $('#evidenceState').innerHTML=projectEvidenceSummary(evidence)
  runLab()
 }catch(error){labFeedback(false,error.message||'Choose successful workspace evidence for this mission.')}
 return
 }
 if(f.id==='file'&&f.files.length){
 try{
 const file=f.files[0];if(file.size>3000000)throw Error()
 importing=validateBackup(JSON.parse(await file.text()))
 dialog('Replace saved progress?',`<p>This backup contains ${missions.filter(m=>importing.completed.includes(m.uid)).length} completed missions. Importing will replace your current progress, notes, brief and capstone in this browser.</p><div class="group"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-act="import">Import backup</button></div>`)
 }catch{dialog('Invalid backup','<p>Select a Routecraft JSON backup exported from your profile.</p><button class="secondary" data-act="profile">Return to profile</button>')}
 }
})
$('#modal').addEventListener('close',()=>{
 if(view==='notebook'&&$('#note')){const y=scrollY;render();window.scrollTo(0,y)}
})
window.addEventListener('hashchange',render)
render()
