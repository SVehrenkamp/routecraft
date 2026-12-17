import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const src = ['migration','course','checkpoints','summit','progress','art','labs','walkthrough','app'].map(f=>readFileSync('dist/'+f+'.js','utf8').split("document.addEventListener('click'")[0]).join('\n')
const run = vm.createContext({console,assert,localStorage:{getItem(){return null}}})
vm.runInContext(src+`
assert.equal(missions.length,chapters.length*4)
assert.equal(total,28)
assert.equal(new Set(missionIds).size,total)
assert(!home().includes('undefined'))
assert.equal(missions.flatMap(m=>m.refs).filter(k=>!D[k]).length,0)
const paths={
  prefetch:[[0,0],[1,0],[2,1]],bundle:[[1,1]],build:[[1,1]],stream:[[0,0,0,0],[1,1,1,1]],
  registry:[[1,1,1]],query:[[0,1,1,1]],cache:[[0,1],[1,1],[2,1]],edge:[[2,1,0]],
  bot:[[0,0,0],[1,0,0],[0,1,1]],paint:[[1,1,1,1]],canary:[[1,2,3]]
}
for(const m of missions){
 mi=m.id
 assert.equal(done(),mi)
 assert.equal(m.c,Math.floor(mi/4))
 assert.equal(Checkpoints[m.uid].questions.length,2)
 assert.equal(m.concepts.length,4)
 for(const t of m.concepts)assert.equal(t.split('|').length,2)
 for(step=0;step<=4;step++){
 const html=mission(m)
 assert(!html.includes('undefined'),m.title)
 assert(html.length>900)
 }
 const l=m.lab,x={v:[]}
 assert(!solveLab(m,x).ok,m.title+' already passed')
 if(l.type==='project'){
 const stage=MigrationSequence.get(m.uid)
 x.evidence={format:'routecraft-migration-evidence-1',suiteVersion:1,implementation:'workspace',missionId:m.uid,completedAt:'2026-12-16T12:00:00.000Z',sourceDigest:'a'.repeat(64),checks:stage.checks.map(([id])=>({id,passed:true}))}
 }else if(l.type==='sim'){
 if(l.key==='review'){
   S.record.mode='Pilot one route family'
   S.record.reviewed=criteria.map(()=>true)
   prompts.forEach((p,i)=>S.record[i]=p[2])
   assert(!solveLab(m,x).ok,'unchanged examples')
   prompts.forEach((_,i)=>S.record[i]='One identical answer repeated in every field.')
   assert(!solveLab(m,x).ok,'duplicate drafts')
   Object.assign(S.record,[
    'Pilot one brand against Pages with its split gallery to measure the time to select a size.',
    'Keep delivery behind Suspense, cache public copy and verify price and store in the transaction.',
    'Baseline mobile p75 before canary. Require canonical parity on the crawl set.',
    'The release lead restores Pages on a price mismatch and verifies existing cart lines.'
   ])
   S.record.reviewed[0]=false
   assert(!solveLab(m,x).ok,'unreviewed draft')
   S.record.reviewed[0]=true
 }
 else for(const value of paths[l.key]){
   x.v=value
   const w=labOutput(l,x)
   assert(!w.includes('undefined')&&!w.includes('NaN'),m.title)
 }
 }else{
 x.v=l.rows.map(r=>l.type==='patch'?r[1]:0)
 if(l.type==='patch')assert.equal(l.source.split('___').length-1,l.rows.length)
 }
 assert(solveLab(m,x).ok,m.title+' not solved')
 S.labs[m.uid]={...x,passed:true};S.completed.push(m.uid)
}
assert.equal(rank(),'Route Architect')
assert(markdown(true).includes('Dismantle ProductContext'))
assert.equal(validateBackup(Progress.backup(S)).completed.length,total)
assert(!notebook('brief').includes('undefined'))
console.log('All 28 missions, 140 views, lab pass and fail paths, sources, decision record and backup passed.')
`,run)
