'use client'
import { useEffect,useState } from 'react'
import { useRouter } from 'next/navigation'
import { useVisit } from '../layout'

export default function Check(){
 const marker=useVisit(),router=useRouter()
 const [result,setResult]=useState(null)
 const [canReturn,setCanReturn]=useState(false)
 useEffect(()=>{
  setCanReturn(Boolean(marker.current))
  const controller=new AbortController()
  fetch('/migration/cache/shelf',{cache:'no-store',signal:controller.signal}).then(response=>{
   if(!response.ok)throw Error()
   setResult({cache:response.headers.get('x-nextjs-cache'),control:response.headers.get('cache-control')})
  }).catch(()=>{if(!controller.signal.aborted)setResult({})})
  return ()=>controller.abort()
 },[marker])
 return <>
  <div className="ci-banner">
   <div><h2>Full Route Cache</h2>
    <p>The production build prerenders this page. A separate document request checks the response headers.</p>
    <code>x-nextjs-cache: {result?result.cache||'not reported':'…'}<br/>cache-control: {result?result.control||'not reported':'…'}</code>
   </div>
  </div>
  <p>Go back to the dynamic inspector. Compare its render marker with the one you left. Will the browser restore that render or receive a new one?</p>
  {canReturn?<button className="gold-button" onClick={()=>router.back()}>Back to inspector</button>:<a href="/migration/cache">Start a cache run</a>}
 </>
}
