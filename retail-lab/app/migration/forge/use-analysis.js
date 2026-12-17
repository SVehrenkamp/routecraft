import { useCallback,useEffect,useRef,useState } from 'react'

export function useAnalysis(initial,exercise='waterfall'){
 const [result,setResult]=useState({plan:initial,id:0})
 const [pending,setPending]=useState(false)
 const [issue,setIssue]=useState(null)
 const worker=useRef(null),request=useRef(0),delay=useRef(),timeout=useRef()
 const change=useCallback(source=>{
  const id=++request.current
  clearTimeout(delay.current)
  clearTimeout(timeout.current)
  setIssue(null)
  setPending(true)
  delay.current=setTimeout(()=>{
   function fail(){
    clearTimeout(timeout.current)
    worker.current?.terminate()
    worker.current=null
    setPending(false)
    setIssue({line:1,error:'Analysis stopped. Edit to retry or reset the snippet.'})
   }
   try{
    worker.current??=new Worker(new URL('./analyzer.worker.js',import.meta.url),{type:'module'})
    worker.current.onerror=fail
    worker.current.onmessage=({data})=>{
     if(data.id!==request.current)return
     clearTimeout(timeout.current)
     setPending(false)
     if(data.error)setIssue(data)
     else setResult(data)
    }
    timeout.current=setTimeout(fail,4000)
    worker.current.postMessage({id,source,exercise})
   }catch{fail()}
  },180)
 },[exercise])
 useEffect(()=>()=>{clearTimeout(delay.current);clearTimeout(timeout.current);worker.current?.terminate();worker.current=null},[])
 return {result,pending,issue,change}
}
