'use strict'
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const words=s=>esc(s).replace(/~(.+?)~/g,'<code>$1</code>')
const pad=n=>String(n).padStart(2,'0')
const key='routecraft.odyssey.v1'
let persistent=true
const empty=()=>({done:0,started:false,step:0,stars:[],notes:{},sound:false,motion:true,answers:{},attempts:{},record:{},labs:{}})
let S=empty()
try{S={...S,...JSON.parse(localStorage.getItem(key)||'{}')}}catch{persistent=false}
const total=missions.length
const current=()=>Math.min(S.done,total-1)
const chapter=i=>missions.slice(i*4,i*4+4)
const collected=i=>Math.min(4,Math.max(0,S.done-4*i))
const storeState=()=>{try{localStorage.setItem(key,JSON.stringify(S))}catch{persistent=false}}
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
const resume=()=>S.done===total?'#notebook/brief':link(current(),S.step)
const rank=()=>S.done<4?'Explorer':chapters[Math.floor(S.done/4)-1][3]
const pct=()=>Math.round(S.done/total*100)
function header(){
 document.body.classList.toggle('calm',!S.motion)
 $('#header').innerHTML=`<div class="top wrap"><a href="#journey" class="brand"><img width="36" height="36" alt="" src="assets/logo.svg">Routecraft</a>
 <nav aria-label="Main">${[['map','Journey','journey'],['guide','Field Guide','guide'],['book','Notebook','notebook']].map(([glyph,label,url])=>`<a href="#${url}" ${view===url||url==='journey'&&view==='mission'?'aria-current="page"':''}>${icon(glyph,19)}${label}</a>`).join('')}</nav>
 <div class="utilities"><button class="xp" data-act="profile" aria-label="${S.done*100} XP, open progress">${icon('bolt',22)}${S.done*100} XP</button><span></span><button class="audio plain" aria-label="Workshop sounds" title="Turn sounds ${S.sound?'off':'on'}" aria-pressed="${S.sound}" data-act="sound">${icon(S.sound?'sound':'mute',21)}</button><button class="profile" data-act="profile" aria-label="Profile and settings"><img width="38" height="38" src="assets/avatar.svg" alt=""></button></div></div>`
}
const picture=c=>sceneFor([0,1,6,2,3,4,5][c])
const sceneFor=i=>i===6?'<div class="scene lastScene"></div>':`<div class="scene" style="--x:${i%2*100}%;--y:${Math.floor(i/2)*50}%" aria-hidden="true"></div>`
const meter=()=>`<div class="meter" role="progressbar" aria-label="Missions complete" aria-valuemin="0" aria-valuemax="28" aria-valuenow="${S.done}">${Array.from({length:28},(_,i)=>`<b class="${i<S.done?'full':''}"></b>`).join('')}</div>`
const stats=[['layers','7 chapters'],['swords','28 missions'],['clock','~7 hours']]
function home(){
 return `<section class="hero"><div class="backdrop"></div>${motes()}<div class="wrap intro">
 <div class="eyebrow kicker"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="currentColor"/><path d="M7 17V7l11 14M16 7v8" stroke="#181528" stroke-width="2"/></svg>Next.js 16 <span></span> Workshop</div>
 ${titleArt()}
 <p>Master the Next.js App Router by migrating a high-traffic retail storefront, one mission at a time.</p>
 <div class="stats">${stats.map(([g,label])=>`<span>${icon(g,18)}${label}</span>`).join('')}</div>
 <a href="${resume()}" class="primary start">${icon(S.done===28?'trophy':'play',21)}${S.done===28?'View migration brief':S.started?'Resume journey':'Start journey'}</a>
 </div></section>
 <section class="wrap journey" id="course"><div class="courseHead"><h2>${icon('sign',30)}Course map</h2>
 <div class="courseCount"><span><b>${S.done}</b> / 28 missions</span>${meter()}<strong>${pct()}%</strong></div></div>
 <div class="chapters">${chapters.map((c,i)=>chapterCard(c,i)).join('')}</div>
 </section><footer class="wrap"><span>Routecraft · Next.js 16</span><button data-act="profile" class="plain">Progress &amp; settings</button></footer>`
}
function chapterCard(c,i){
 let count=collected(i),active=(i===Math.floor(S.done/4)),closed=S.done<i*4,list=chapter(i)
 return `<article class="chapter ${active?'active':closed?'locked':'cleared'}">
 <button class="chapterTop" data-chapter="${i}" aria-controls="chapter${i}" aria-expanded="${focusChapter===i}">
 ${picture(i)}
 <div class="chapterText"><div class="eyebrow">Chapter ${pad(i+1)}<span class="sep">/</span><span class="area">${c[1]}</span></div>
 <h3>${c[0]}</h3>
 <div class="smallStats"><span>${icon('swords',16)}4 missions</span><span>${icon('clock',16)}${list.reduce((a,m)=>a+m.min,0)} min</span><span>${icon('bolt',16)}400 XP</span></div>
 </div><div class="chState">${active?`<span class="flag"><i></i>${count||S.started?'In progress':'Start here'}</span>`:closed?icon('lock',19):icon('check',23)}</div>
 <span class="chev">${icon('down',20)}</span></button>
 <div class="chapterList" id="chapter${i}" ${focusChapter!==i?'hidden':''}>${list.map(m=>missionRow(m)).join('')}</div></article>`
}
function missionRow(m,compact=false){
 const available=m.id<=S.done,now=m.id===S.done,past=m.id<S.done
 return `<a class="missionrow ${now?'now':''} ${available?'':'later'} ${compact&&mi===m.id?'selected':''}" href="${available?link(m.id,now?S.step:0):'#'}" ${available?'':'data-locked="'+m.id+'"'}><span class="node">${past?icon('check',16):now?icon('play',14):icon('lock',14)}</span><span class="rowTitle">${m.title}</span>${compact?'':`<small>${m.min} min</small><small class="rowxp">${icon('bolt',15)}100 XP</small>`}</a>`
}
function render(){
 const parts=location.hash.slice(1).split('/')
 if(parts[0]==='content'){$('#content').focus();return}
 if($('#modal').open)$('#modal').close()
 view=['mission','guide','notebook'].includes(parts[0])?parts[0]:'journey'
 mi=Number(parts[1])-1;step=Number(parts[2]||0)
 if(view==='mission'){
 if(!Number.isInteger(mi)||mi<0||mi>=total||mi>S.done){location.replace('#journey');return}
 if(!Number.isInteger(step)||step<0||step>4)step=0
 if(step===4&&mi>=S.done)step=3
 if(step===3&&mi>=S.done&&!S.labs[mi]?.passed)step=2
 if(location.hash!==link(mi,step))history.replaceState(null,'',link(mi,step))
 S.started=true;if(mi===S.done)S.step=step
 focusChapter=Math.floor(current()/4)
 storeState()
 }
 header()
 $('#content').innerHTML=(persistent?'':'<div class="notice">Storage is unavailable. Export your progress from the profile before closing the tab.</div>')+(view==='journey'?home():view==='mission'?mission(missions[mi]):view==='guide'?guide():notebook(parts[1]))
 if(view==='mission'&&step===2)initLab(missions[mi])
 if(view==='guide'){
 if(parts[1]==='migration'){
 $$('.chip[data-filter]').forEach(b=>b.classList.toggle('on',b.dataset.filter==='2'))
 }
 filterGuide()
 }
 document.title=(view==='mission'?missions[mi].title:view==='guide'?'Field Guide':view==='notebook'?'Notebook':'App Router Odyssey')+' · Routecraft'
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
function snippet(m){return `<div class="snippet"><div class="apart"><span>${icon('code',18)}${esc(m.file)}</span><button class="plain" data-copy="${m.id}">${icon('copy',16)}Copy</button></div><pre tabindex="0"><code>${formatCode(m.code)}</code></pre></div>`}
function concepts(m){return `<div class="concepts">${m.concepts.map(s=>{let [title,p]=s.split('|');return `<section><h3>${title}</h3><p>${words(p)}</p></section>`}).join('')}</div>`}
function starButton(m){return `<button data-star="${m.id}" class="plain pin" aria-label="Bookmark ${esc(m.title)}" title="Bookmark mission" aria-pressed="${S.stars.includes(m.id)}">${icon('pin',19)}</button>`}
const verify=m=>`<div class="tip"><h3>${icon('lab')}Try it in your repo</h3><p>${words(m.experiment)}</p></div>`
const cta=(n,label)=>`<a href="${link(mi,n)}" class="primary">${label}</a>`
function mission(m){
 const c=m.c
 return `<div class="wrap workspace"><aside><a href="#journey" class="plain maplink">${icon('map',18)} Course map</a>
 <div class="asideBox">${picture(c)}<div class="asideInner">
 <div class="eyebrow">Chapter ${pad(c+1)} · ${chapters[c][1]}</div><h3>${chapters[c][0]}</h3>
 ${chapter(c).map(x=>missionRow(x,true)).join('')}
 </div></div>
 <div class="asideLinks"><button class="plain" data-note="${mi}">${icon('pen',18)} ${S.notes[mi]?'Edit':'Add'} mission note</button><a href="#notebook/brief" class="plain">${icon('book',18)} Migration brief</a></div>
 </aside>
 <article class="lesson"><div class="apart"><div class="eyebrow">Mission ${pad(mi+1)} / ${total} <span class="sep">·</span> ${m.min} min</div><div class="group"><button class="plain" data-note="${mi}" title="Mission note" aria-label="Mission note">${icon('pen',19)}</button>${starButton(m)}</div></div>
 <h1>${m.title}</h1>
 <div class="stages">${stages.map((s,i)=>{const disabled=i===3&&!S.labs[mi]?.passed&&mi>=S.done;return `<a ${disabled?'data-gated="true" href="#"':'href="'+link(mi,i)+'"'} class="${i===step?'here':i<step?'was':''}">${icon(disabled?'lock':['guide','code','lab','trophy'][i],17)}${s}</a>`}).join('')}</div>
 <div class="pageIn">${step===0?`<div class="story">${words(m.story)}</div>${[0,8,10].includes(mi)?compareTrace():''}${concepts(m)}<div class="actions">${cta(1,'Explore the code')}</div>`:
 step===1?`${snippet(m)}<p>${words(m.read)}</p>${verify(m)}${mi===0||m.c===2?projectCard():''}<h3 class="refsTitle">Further reading</h3>${refs(m)}<div class="actions"><a href="${link(mi)}" class="plain">Briefing</a>${cta(2,'Enter lab')}</div>`:
 step===2?`<div class="labIntro"><h2>${m.lab.title}</h2><p>${words(m.lab.goal)}</p></div><div id="lab"></div>`:
 step===3?checkpoint(m):reward(m)}</div>
 </article></div>`
}
function order(id){return [[2,0,1],[1,2,0],[0,2,1],[2,1,0],[0,1,2],[1,0,2]][(id*5+Math.floor(id/4))%6]}
function checkpoint(m){
 return `<div class="test"><h2>${words(m.q[0])}</h2><div class="choices">${order(mi).map((n,i)=>`<button data-answer="${n}" aria-pressed="false"><b>${'ABC'[i]}</b><span>${words(m.q[n+1][0])}</span></button>`).join('')}</div><div id="result" role="status"></div><div class="actions"><a class="plain" href="${link(mi,2)}">Review lab</a><button class="primary" id="check" data-act="check" disabled>Check answer</button></div></div>`
}
function checkAnswer(){
 const el=$('[data-answer][aria-pressed=true]');if(!el)return
 const a=+el.dataset.answer,ok=a===0
 el.classList.add(ok?'pass':'fail')
 const result=$('#result')
 result.innerHTML=`<div class="feedback ${ok?'good':'bad'}"><b>${ok?'Correct.':'Try again.'}</b> ${words(missions[mi].q[a+1][1])}</div>`
 $('#check').disabled=true
 if(ok){
 if(mi===S.done){S.done++;S.step=0;S.answers[mi]=true;focusChapter=Math.floor(current()/4);header()}
 $$('[data-answer]').forEach(x=>x.disabled=true)
 $('#check').outerHTML=cta(4,'Mission debrief')
 chime('win')
 }else{S.attempts[mi]=(S.attempts[mi]||0)+1;chime('no')}
 storeState();result.scrollIntoView({block:'nearest'})
}
function reward(m){
 const final=m.id===total-1,end=m.id%4===3
 return `<div class="reward">${motes()}<div class="medal">${icon(end?'trophy':'check',40)}</div><div class="eyebrow">${end?'Chapter complete':'Mission complete'} · 100 XP</div><h2>${final?'Route Architect':end?chapters[m.c][3]+' unlocked':m.title}</h2>
 <p>${m.insight}</p><div class="group">${final?'<a class="primary" href="#notebook/brief">Open migration brief</a>':ctaLink(m.id+1,end?'Start next chapter':'Next mission')}<button class="secondary" data-note="${m.id}">${icon('pen',17)}Notebook</button></div></div>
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
 const term=$('#search').value.toLowerCase().trim(),cat=$('.chip.on').dataset.filter
 const arr=missions.filter(m=>(cat==='all'||(cat==='stars'?S.stars.includes(m.id):cat==='review'?S.attempts[m.id]>0:m.c===+cat))&&[m.title,chapters[m.c][0],m.insight,m.story,m.read,m.experiment,m.code,...m.concepts].join(' ').toLowerCase().includes(term))
 $('#count').textContent=arr.length+' '+(arr.length===1?'topic':'topics')
 $('#results').innerHTML=arr.map(fieldCard).join('')||`<div class="empty">${term?'No matches. Try another term.':cat==='stars'?'Bookmark a topic to keep it here.':'Topics you retry at a checkpoint will appear here.'}</div>`
}
const prompts=[
 ['Decision and alternative','What would you pilot and why? What is the credible alternative?','Pilot one brand family against optimized Pages. Keep the single endpoint. Defer checkout until the user experience and origin cost justify a larger rollout.'],
 ['Architecture and trade-offs','Where do configuration, state, price and cache ownership live?','Validate a single response in a request-scoped server loader. Render known blocks on the server and pass small props to keyed controls. Remove page query hydration and shared product context. The API still gates product visibility.'],
 ['Performance and search evidence','Which measurements and release gates protect shoppers and crawlers?','Compare p75 mobile LCP and INP, cart conversion, calls per view and HTML plus RSC bytes. Require parity on redirects, canonicals, status, offers, schema and limited-client previews. Confirm baselines with analytics and search.'],
 ['Ownership and rollback','Who decides, what halts the ramp and how do you reverse the change?','Delivery lead holds the pilot for a regression and rolls back immediately on price, cart or indexing errors. Restore the previous deployment, purge affected variants and recheck active carts and old tabs.']
]
function recordForm(){
 return `<div class="record"><label>Recommendation<select data-record="mode">${['','Pilot one route family','Hold for more evidence','Expand a proven pilot','Design a new storefront'].map(v=>`<option value="${v}" ${S.record.mode===v?'selected':''}>${v||'Choose a position'}</option>`).join('')}</select></label>
 ${prompts.map(([title,hint],i)=>`<div><label for="brief${i}">${title}</label><span>${hint}</span><textarea maxlength="8000" data-record="${i}" rows="4" id="brief${i}">${esc(S.record[i])}</textarea><button class="plain" data-sample="${i}">${icon('pen',15)}Insert example</button></div>`).join('')}
 <p class="muted">Saved in this browser. Use illustrative data here and replace it with approved measurements before presenting.</p></div>`
}
function notebook(which){
 const brief=which==='brief'
 return `<div class="wrap shelf"><div class="eyebrow">${S.done} / ${total} missions complete</div><h1>Notebook</h1>
 <div class="tabs"><a class="${brief?'':'on'}" href="#notebook">Mission notes</a><a class="${brief?'on':''}" href="#notebook/brief">Migration brief</a></div>
 ${brief?`<div class="apart wraprow"><h2>Architecture review</h2><button class="secondary" data-act="brief">Export brief (.md)</button></div><p class="sub">Draft a decision record for your leads. Completed mission takeaways are attached to the export. Your private mission notes stay separate.</p>${recordForm()}`:`<div class="apart wraprow"><h2>Mission notes</h2><button class="secondary" data-act="notes">Export notes (.md)</button></div><p class="sub">Edit notes from a mission or here. Notes and progress stay in this browser. Use your profile to move a backup to another device.</p>`}
 <div class="saved">${missions.filter(m=>brief?m.id<S.done:m.id<=S.done||S.notes[m.id]).map(m=>`<article class="field"><div class="apart"><a href="${link(m.id)}"><div class="eyebrow">Mission ${pad(m.id+1)}</div><h3>${m.title}</h3></a>${brief?'':`<button class="secondary" data-note="${m.id}">${icon('pen',16)}${S.notes[m.id]?'Edit':'Add'}</button>`}</div><p>${brief?m.insight:esc(S.notes[m.id])||'No notes yet.'}</p></article>`).join('')}</div></div>`
}
function markdown(brief){
 let intro=brief?`# Storefront architecture review\n\n## ${S.record.mode||'Decision pending'}\n\n${prompts.map(([title],i)=>'### '+title+'\n\n'+(S.record[i]||'To be decided.')).join('\n\n')}\n\n## Workshop takeaways\n\nThese are design considerations, not measured results.`:'# App Router Odyssey · Mission notes'
 return intro+'\n\n'+missions.filter(m=>brief?m.id<S.done:S.notes[m.id]).map(m=>'### '+pad(m.id+1)+' · '+m.title+'\n\n'+(brief?m.insight:S.notes[m.id])+'\n\n'+m.refs.map(id=>'['+D[id][0]+']('+objLink(id)+')').join(' · ')).join('\n\n')+'\n'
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
 dialog('Your progress',`<div class="profileInfo group"><img src="assets/avatar.svg" width="64" height="64" alt=""><div><div class="eyebrow">${S.done*100} XP · ${pct()}% complete</div><h3>${rank()}</h3></div></div>
 <div class="apart">${meter()}${S.done} / ${total} missions</div>
 <div class="badges">${chapters.map((c,i)=>`<div class="group ${collected(i)===4?'unlocked':''}">${icon(collected(i)===4?'trophy':'lock',16)}${c[3]}</div>`).join('')}</div>
 <label class="apart">Animated effects<input type="checkbox" id="motion" ${S.motion?'checked':''}></label>
 <label class="apart">Workshop sounds<input type="checkbox" id="audio" ${S.sound?'checked':''}></label>
 <p>Progress and notes are saved in this browser. Transfer them to another device with a backup.</p>
 <div class="group wraprow"><button class="secondary" data-act="backup">Export progress</button><button class="secondary" data-act="restore">Import backup</button><input type="file" accept=".json" hidden id="file"></div>`)
}
function note(i){
 dialog(missions[i].title,`<label class="eyebrow" for="note">Mission note</label><textarea id="note" data-id="${i}" rows="9" maxlength="20000" placeholder="What would you change on your team’s route?">${esc(S.notes[i])}</textarea><div class="apart"><span class="muted">Autosaved in this browser</span><button class="primary" data-act="close">Done</button></div>`)
 $('#note').focus()
}


function changeSound(){
 S.sound=!S.sound;chime('yes');storeState();header()
}
function validateBackup(t){
 if(t?.format!=='routecraft-1')throw Error()
 const {done,started,step,stars,notes,record,labs,attempts}=t.state
 if(!Number.isInteger(done)||done<0||done>total||!Number.isInteger(step)||step<0||step>3||!Array.isArray(stars)||!notes||!record||!labs)throw Error()
 const state={...empty(),done,started:!!started,step,stars:[...new Set(stars.filter(v=>missions[v]&&Number.isInteger(v)))]}
 for(let i=0;i<total;i++){
 if(typeof notes[i]==='string')state.notes[i]=notes[i].slice(0,20000)
 if(Number.isInteger(attempts?.[i]))state.attempts[i]=attempts[i]
 const l=labs[i]
 if(l&&Array.isArray(l.v)){
 const clean=v=>Array.isArray(v)?v.filter(x=>Number.isInteger(x)&&x>=0&&x<10):[]
 state.labs[i]={passed:!!l.passed,seen:clean(l.seen),visits:clean(l.visits),v:l.v.slice(0,6).map(x=>typeof x==='string'?x.slice(0,100):Number.isInteger(x)?x:null)}
 }
 }
 for(let i of ['mode',0,1,2,3])if(typeof record[i]==='string')state.record[i]=record[i].slice(0,8000)
 return state
}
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
 const id=+d.star,on=!S.stars.includes(id)
 S.stars=on?[...S.stars,id]:S.stars.filter(v=>v!==id)
 b.setAttribute('aria-pressed',on);storeState();toast(on?'Bookmarked in the Field Guide':'Bookmark removed')
 if(view==='guide'&&$('.chip.on').dataset.filter==='stars')filterGuide()
 }else if(d.filter!=null){
 $$('.chip[data-filter]').forEach(x=>x.classList.toggle('on',x===b))
 if(d.filter==='2'||location.hash==='#guide/migration')history.replaceState(null,'',d.filter==='2'?'#guide/migration':'#guide')
 filterGuide()
 }else if(d.topic!=null)openTopic(b)
 else if(d.answer!=null){
 $$('[data-answer]').forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.remove('fail')})
 $('#result').innerHTML='';$('#check').disabled=false
 }else if(d.pick!=null){
 $$('[data-pick="'+d.pick+'"]').forEach(x=>x.setAttribute('aria-pressed',x===b))
 S.labs[mi].v[+d.pick]=+d.opt;updateLab()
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
 case 'backup':download(JSON.stringify({format:'routecraft-1',state:S}),'routecraft-progress.json','application/json');break
 case 'restore':$('#file').click();break
 case 'import':if(importing){S=importing;importing=null;storeState();focusChapter=Math.floor(current()/4);location.hash='journey';render();toast('Progress restored')}break
 case 'check':checkAnswer();break
 case 'run':runLab();break
 case 'hint':runLab(true);break
 case 'resetLab':S.labs[mi]={v:[],passed:!!S.labs[mi].passed};initLab(missions[mi]);break
 }
 }
 if(b.hash&&location.hash===b.hash&&$('#modal').open)$('#modal').close()
 if(b.classList.contains('primary')&&b.tagName==='A')chime('yes')
})
function openTopic(b){
 const m=missions[+b.dataset.topic],f=b.closest('.field').querySelector('.fieldDetail')
 const open=f.hidden;b.setAttribute('aria-expanded',open);f.hidden=!open
 if(open)f.innerHTML=`<div class="story">${words(m.story)}</div>${concepts(m)}${snippet(m)}<p>${words(m.read)}</p>${verify(m)}${refs(m)}${m.id<=S.done?ctaLink(m.id,'Open mission'):'<p class="muted">Complete earlier missions on the course map to play this lab.</p>'}`
}
document.addEventListener('input',e=>{
 const f=e.target,d=f.dataset
 if(f.id==='search'){filterGuide();return}
 if(f.id==='note')S.notes[f.dataset.id]=f.value
 else if(d.record!=null){S.record[d.record]=f.value;if($('#lab'))updateLab()}
 else if(d.patch!=null){S.labs[mi].v[d.patch]=f.value;updateLab()}
 else return
 storeState()
})
document.addEventListener('change',async e=>{
 const f=e.target,d=f.dataset
 if(f.id==='motion'){S.motion=f.checked;storeState();header()}
 if(f.id==='audio')changeSound()
 if(d.select!=null){S.labs[mi].v[d.select]=+f.value;updateLab()}
 if(f.id==='file'&&f.files.length){
 try{
 const file=f.files[0];if(file.size>3000000)throw Error()
 importing=validateBackup(JSON.parse(await file.text()))
 dialog('Replace saved progress?',`<p>This backup contains ${importing.done} completed missions. Importing will replace your current progress, notes and brief in this browser.</p><div class="group"><button class="secondary" data-act="close">Cancel</button><button class="primary" data-act="import">Import backup</button></div>`)
 }catch{dialog('Invalid backup','<p>Select a Routecraft JSON backup exported from your profile.</p><button class="secondary" data-act="profile">Return to profile</button>')}
 }
})
$('#modal').addEventListener('close',()=>{
 if(view==='notebook'&&$('#note')){const y=scrollY;render();window.scrollTo(0,y)}
})
window.addEventListener('hashchange',render)
render()
