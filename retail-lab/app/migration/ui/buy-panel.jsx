'use client'
import { useId,useState } from 'react'

export default function BuyPanel({sku,sizes}){
 const [size,setSize]=useState(''),id=useId()
 return <div className="buy-panel">
  <label htmlFor={id}>Size</label><select id={id} value={size} onChange={event=>setSize(event.target.value)}>
   <option value="">Choose a size</option>{sizes.map(value=><option key={value}>{value}</option>)}
  </select>
  <p role="status">{size?'Selection · '+sku+' / '+size:'Select an available size.'}</p>
  <small>Selection only. This fixture does not place orders.</small>
 </div>
}
