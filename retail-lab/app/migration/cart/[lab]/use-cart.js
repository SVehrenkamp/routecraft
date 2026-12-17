import { useRef,useState,useTransition } from 'react'
import { transact } from './actions'

export const money=cents=>'$'+(cents/100).toFixed(2)
export const branch=id=>id==='store-north'?'North':'West'
export const units=n=>n===1?'1 unit':n+' units'
export const key=()=>crypto.randomUUID().replaceAll('-','')

export function useCart(lab,initial,offer=initial.current){
 const [data,setData]=useState(initial)
 const [shown,setShown]=useState(offer)
 const [quantity,setQuantity]=useState(1)
 const [last,setLast]=useState(null)
 const [notice,setNotice]=useState('')
 const [uncertain,setUncertain]=useState(null)
 const [pending,startTransition]=useTransition()
 const sending=useRef(false)
 const {current}=data
 function send(command,refresh=false){
  if(sending.current)return
  sending.current=true
  startTransition(async()=>{
   try{
    const result=await transact(lab,command)
    if(result.error){
     setNotice(result.error)
     if(result.uncertain&&command.action==='add')setUncertain(command)
     return
    }
    setUncertain(null)
    setData(result)
    if(refresh)setShown(result.current)
    if(result.receipt){
     setLast({command,receipt:result.receipt,replay:result.replay})
     setNotice(result.replay?'Replayed · no new write':result.receipt.issues.length?'Add blocked · review the failed checks':'Added to cart · '+units(command.quantity))
    }else if(refresh)setNotice('Offer refreshed. Review it before adding.')
    else setNotice('The shopper still sees offer v'+shown.revision+'.')
   }catch{
    if(command.action==='add')setUncertain(command)
    setNotice('Connection interrupted. Check the service and try again.')
   }finally{sending.current=false}
  })
 }
 const change=action=>value=>send({action,value,revision:current.revision})
 const busy=pending||!!uncertain
 return {data,shown,quantity,setQuantity,last,notice,uncertain,pending,busy,send,change}
}
