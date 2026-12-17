'use client'
import { useEffect,useRef } from 'react'
import BuyPanel from '../../app/migration/ui/buy-panel'

export default function Picker({sku,sizes}){
 const marker=useRef(null)
 useEffect(()=>{marker.current.dataset.mounted='true'},[])
 return <div ref={marker}><BuyPanel sku={sku} sizes={sizes}/></div>
}
