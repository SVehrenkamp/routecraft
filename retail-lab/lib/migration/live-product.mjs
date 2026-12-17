// A separate real navigation keeps the inspected source inert. Never execute a capture via srcdoc.
export function inspectProduct(path,signal,capture,{missing=false,ready=()=>true}={}){
 return new Promise((resolve,reject)=>{
  const frame=document.createElement('iframe')
  frame.style.cssText='position:fixed;width:980px;height:720px;opacity:0;inset:0 auto auto 0;pointer-events:none;z-index:-1;border:none'
  frame.setAttribute('aria-hidden','true')
  frame.tabIndex=-1
  frame.inert=true
  const start=performance.now()
  let interval,changed=false
  const timeout=setTimeout(()=>finish(null,Error('Browser interaction timed out.')),20000)
  function finish(value,error){
   clearTimeout(timeout)
   clearInterval(interval)
   signal.removeEventListener('abort',cancel)
   frame.remove()
   if(error)reject(error)
   else resolve(value)
  }
  function cancel(){finish(null,signal.reason)}
  function observe(){
   try{check()}catch(error){finish(null,error)}
  }
  function check(){
   const doc=frame.contentDocument
   if(!doc||!ready(doc))return
   if(missing){
    if(!doc.querySelector('[data-missing-ready]'))return
   }else{
    const select=doc.querySelector('main select')
    if(!select)return
    const change=value=>{
     select.value=value
     select.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}))
    }
    if(!changed){
     change('S')
     if(!doc.body.textContent.includes('Selection · atlas / S'))return
     changed=true
     change('')
    }
    if(!doc.body.textContent.includes('Select an available size.'))return
    if(doc.querySelector('[data-fulfillment-status="pending"]'))return
   }
   finish(capture(doc,Math.round(performance.now()-start)))
  }
  if(signal.aborted)return cancel()
  signal.addEventListener('abort',cancel,{once:true})
  frame.addEventListener('load',()=>{interval=setInterval(observe,50)},{once:true})
  frame.src=path
  document.body.append(frame)
 })
}
