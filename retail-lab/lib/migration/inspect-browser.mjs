import { fixturePath } from './seo.mjs'
import { inspectProduct } from './live-product.mjs'

// Use real elements only. Escaped component props and __NEXT_DATA__ can contain the same strings.
export function signals(doc){
 const rows={}
 function collect(key,selector,value=node=>node.textContent.trim()){
  rows[key]=Array.from(doc.querySelectorAll(selector),node=>({
   value:value(node),position:doc.head.contains(node)?'head':node.closest('[hidden]')?'hidden':'body',
   markup:node.outerHTML.slice(0,600)
  }))
 }
 collect('title','title')
 collect('canonical','link[rel~="canonical"]',node=>node.getAttribute('href'))
 collect('robots','meta[name="robots" i]',node=>node.content)
 collect('heading','h1')
 collect('price','main strong')
 collect('delivery','[data-fulfillment-status]',node=>node.dataset.fulfillmentStatus)
 collect('size','main select',node=>Array.from(node.options).map(option=>option.value).filter(Boolean).join(' · '))
 collect('message','main > p:first-child',node=>node.firstChild?.textContent.trim())
 return rows
}

export function parseCapture(capture){
 const parser=new DOMParser()
 let html=''
 const steps=capture.reads.map(({at,bytes,text})=>{
  html+=text
  const doc=parser.parseFromString(html,'text/html')
  const rows=signals(doc)
  // Parsing a prefix auto-closes open text nodes. Don't report an incomplete title or heading.
  for(const [key,tag] of [['heading','h1'],['title','title'],['size','select'],['price','strong'],['message','p']]){
   if(!html.includes('</'+tag+'>'))rows[key]=[]
  }
  return {at,bytes,rows}
 })
 const doc=parser.parseFromString(html,'text/html')
 const scripts=[...doc.scripts].filter(s=>s.id==='__NEXT_DATA__'||s.textContent.includes('self.__next_f'))
 const payload=scripts.map(s=>s.textContent).join('')
 return {...capture,steps,payload:{
  kind:scripts.length?(scripts.some(s=>s.id==='__NEXT_DATA__')?'__NEXT_DATA__':'RSC scripts'):'No framework data detected',
  bytes:new TextEncoder().encode(payload).length,
  matches:['Atlas Jacket','Product not found','extra public data'].filter(term=>payload.includes(term))
 }}
}

export function browserSnapshot(router,scenario,signal){
 const missing=scenario==='missing'
 return inspectProduct(fixturePath(router,scenario),signal,(doc,at)=>({
  rows:signals(doc),documentTitle:doc.title,at,
  proof:missing?'Missing view committed':'Size changed to S and reset'
 }),{missing})
}

export async function inspectPair(scenario,profile,signal){
 return Promise.all(['pages','app'].map(async router=>{
  const query=new URLSearchParams({router,scenario,profile})
  const [capture,dom]=await Promise.all([
   fetch('/api/migration/inspect?'+query,{signal,cache:'no-store'}).then(async response=>{
    const data=await response.json()
    if(!response.ok)throw Error(data.error)
    return parseCapture(data)
   }),
   browserSnapshot(router,scenario,signal).catch(error=>({error:error.message}))
  ])
  return {...capture,dom}
 }))
}
