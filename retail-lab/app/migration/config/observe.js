import { order } from '../../../lib/migration/composition.mjs'

// Observe one real navigation. Ignore React's hidden staging containers until
// a completed boundary actually replaces its fallback in the document.
export function observe(frame,run,report){
 const controller=new AbortController()
 const marks={},pending={}
 let stopped=false
 const start=performance.now()
 const interval=setInterval(sample,16)
 function fail(){
  clearInterval(interval)
  if(!stopped)report({error:'Could not capture the preview. Check both local servers and render again.'})
 }
 function sample(){
  try{
   if(performance.now()-start>20000)return fail()
   const doc=frame.contentDocument
   if(!doc||new URL(doc.URL).searchParams.get('run')!==run)return
   const root=doc.querySelector('.cp')
   if(!root)return
   frame.style.height=Math.ceil(root.getBoundingClientRect().height)+'px'
   const now=Math.round(frame.contentWindow.performance.now())
   let changed=false
   for(const node of root.querySelectorAll('[data-part],[data-pending]')){
    if(node.closest('[hidden]'))continue
    const key=node.dataset.part||node.dataset.pending
    const group=node.dataset.part?marks:pending
    if(group[key]===undefined){group[key]=now;changed=true}
   }
   const rejected=root.dataset.rejected
   if(changed)report({marks:{...marks},pending:{...pending}})
   if(!rejected&&!order.every(id=>marks[id]!=null))return
   clearInterval(interval)
   finish(rejected).catch(fail)
  }catch{fail()}
 }
 async function finish(rejected){
  const response=await fetch('/api/migration/trace/'+run,{cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(5000)])})
  if(!response.ok)throw Error()
  const {events}=await response.json()
  if(!events?.length)throw Error()
  if(!stopped)report({marks,pending,rejected,events})
 }
 return ()=>{stopped=true;clearInterval(interval);controller.abort()}
}

// Change presentation only. Keep the real iframe, picker state and network trace.
export function showMoment(frame,{marks,pending},focus,position){
 const doc=frame.contentDocument
 if(!doc?.querySelector('.cp'))return
 const sheet=new frame.contentWindow.CSSStyleSheet()
 const rules=[]
 if(order.includes(focus))rules.push('[data-part="'+focus+'"]{box-shadow:inset 0 0 0 2px #efc57a}')
 if(position!==null){
  for(const id of order){
   if(marks[id]<=position)continue
   const selector='[data-part="'+id+'"]'
   if(pending[id]<=position){
    rules.push(selector+' b{display:none}',selector+'::after{content:"Checking store…";color:#cec6d6}')
   }else rules.push(selector+'{display:none!important}')
  }
  if(order.every(id=>marks[id]>position)&&!Object.values(pending).some(at=>at<=position))
   rules.push('.cp::before{content:"Waiting for configured content…";display:block;padding:18px}')
 }
 sheet.replaceSync(rules.join('\n'))
 doc.adoptedStyleSheets=[...doc.adoptedStyleSheets,sheet]
 return ()=>{doc.adoptedStyleSheets=doc.adoptedStyleSheets.filter(item=>item!==sheet)}
}
