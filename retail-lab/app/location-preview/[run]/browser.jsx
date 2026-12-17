'use client'
import { useEffect, useState } from 'react'
import { Outcome, Pending } from './delivery'

export default function BrowserDelivery({run}){
  const [result,setResult]=useState()
  useEffect(()=>{
    const controller=new AbortController()
    // Defer dispatch so a development Strict Mode effect cleanup cancels the first attempt.
    const timer=setTimeout(async()=>{
      try{
        const response=await fetch('/location-preview/'+run+'/delivery',{method:'POST',signal:controller.signal})
        if(!response.ok)throw Error()
        setResult(await response.json())
      }catch{if(!controller.signal.aborted)setResult({status:'error'})}
    },0)
    return ()=>{clearTimeout(timer);controller.abort()}
  },[run])
  if(result?.status==='error')return <div data-observe="error">Session changed. Rerun the lab.</div>
  return result?<Outcome result={result}/>:<Pending/>
}
