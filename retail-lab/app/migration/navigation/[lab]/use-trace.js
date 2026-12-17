'use client'
import { useEffect,useRef,useState,useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useJourney } from './journey'
import { basePath,compareVisit,products } from '../../../../lib/migration/navigation.mjs'

function readLog(key){
 try{
  const list=JSON.parse(sessionStorage.getItem(key))
  if(Array.isArray(list)&&list.length<=30&&list.every(row=>
   row&&row.change&&products.includes(row.sku)&&typeof row.action==='string'&&Number.isInteger(row.number)&&
   typeof row.layout==='string'&&typeof row.picker==='string'&&
   [...Object.values(row.change),row.size,row.saved,row.render,row.origin,row.revision,row.request]
    .every(value=>typeof value==='string'||typeof value==='boolean'||Number.isFinite(value))))return list
 }catch{}
 return []
}

function neighbors(path){
 const api=window.navigation
 if(!api?.currentEntry)return {}
 const index=api.currentEntry.index
 const local=offset=>{
  const entry=api.entries()[index+offset]
  return entry?.url&&products.some(sku=>entry.url===location.origin+path+'/'+sku)
 }
 return {index,back:local(-1),forward:local(1)}
}

function actionName(last,layout,view,index,traversal){
 if(!last)return 'Open'
 if(last.layout!==layout)return performance.getEntriesByType('navigation')[0]?.type==='reload'?'Reload':'Document'
 if(traversal){
  if(index==null||last.index==null||last.index===index)return 'History'
  return index<last.index?'Back':'Forward'
 }
 if(last.sku===view.sku)return 'Refresh'
 return 'Product link'
}

function routeRequest(state,path){
 const since=state.sampledAt
 state.sampledAt=performance.now()
 if(since==null)return 'Document'
 const requests=performance.getEntriesByType('resource').filter(entry=>{
  if(entry.startTime<since||entry.initiatorType!=='fetch')return false
  const url=new URL(entry.name)
  return url.origin===location.origin&&url.searchParams.has('_rsc')&&products.some(sku=>url.pathname===path+'/'+sku)
 })
 return requests.length?requests.length+' RSC':'None observed'
}

export function usePicker(){
 const [size,setSize]=useState('')
 const picker=useRef(null)
 return {size,setSize,picker}
}

export function useTrace(lab,view,{size,setSize,picker},{path=basePath(lab),ready=true}={}){
 const {saved,setSaved,journal}=useJourney()
 const key='routecraft.navigation.'+lab
 const router=useRouter()
 const [rows,setRows]=useState([])
 const [error,setError]=useState('')
 const [waiting,setWaiting]=useState(true)
 const [pending,transition]=useTransition()
 const request=useRef(null)
 const last=rows.at(-1)
 const busy=pending||waiting
 function record(stats,action,selection=size,list=saved){
  const state=journal.current,previous=state.rows.at(-1)
  const {index,back,forward}=neighbors(path)
  const row={sku:view.sku,revision:view.revision,render:view.render,store:view.store,cache:view.cache,
   layout:state.id,picker:picker.current,size:selection,saved:list.join(', '),
   index,back,forward,number:(previous?.number||0)+1,request:routeRequest(state,path),
   action:action||actionName(previous,state.id,view,index,state.traversal===location.pathname),
   total:stats.total,renders:stats.renders,locations:stats.locations,origin:stats.origin??stats.revision,cookie:stats.cookie}
  state.traversal=null
  const next=[...state.rows.slice(-29),{...row,change:compareVisit(previous,row)}]
  state.rows=next
  setRows(next)
  try{sessionStorage.setItem(key,JSON.stringify(next))}catch{}
 }
 async function inspect(action,command){
  request.current?.abort()
  const controller=new AbortController()
  request.current=controller
  setWaiting(true)
  setError('')
  try{
   const address=path+'/control'
   const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(7000)])
   const res=command?await fetch(address,{method:'POST',signal,headers:{'content-type':'application/json'},
    body:JSON.stringify({...command,sku:view.sku})}):await fetch(address+'?sku='+view.sku,{cache:'no-store',signal})
   const stats=await res.json()
   if(!res.ok)throw Error(stats.error)
   if(!controller.signal.aborted){
    record(stats,action)
    return true
   }
  }catch(err){
   if(!controller.signal.aborted)setError(err.message||'Diagnostics unavailable')
  }finally{if(!controller.signal.aborted)setWaiting(false)}
 }
 useEffect(()=>{
  if(!ready)return
  journal.current.id??=crypto.randomUUID()
  journal.current.rows??=readLog(key)
  picker.current??=crypto.randomUUID()
  const previous=journal.current.rows.at(-1)
  const reset=previous?.layout===journal.current.id&&previous.render===view.render&&previous.picker!==picker.current
  inspect(reset?'Picker reset':undefined)
  return ()=>request.current?.abort()
 },[lab,view.render,ready])
 useEffect(()=>{
  function restored(event){
   if(!event.persisted)return
   const rows=readLog(key)
   if(rows.length)journal.current.rows=rows
   inspect('Browser restore')
  }
  window.addEventListener('pageshow',restored)
  return ()=>window.removeEventListener('pageshow',restored)
 })
 function refresh(){transition(()=>router.refresh())}
 function save(){
  const list=saved.includes(view.sku)?saved.filter(id=>id!==view.sku):[...saved,view.sku]
  setSaved(list)
  record(last,'Compare list',size,list)
 }
 function choose(value){
  setSize(value)
  record(last,'Pick size',value)
 }
 return {last,rows,error,busy,saved,save,size,choose,inspect,refresh,
  back:()=>router.back(),forward:()=>router.forward()}
}
