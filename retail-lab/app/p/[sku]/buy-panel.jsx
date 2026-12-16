'use client'
import { useState } from 'react'
export default function BuyPanel({sku,sizes}){
  const [size, setSize] = useState('')
  return <div>
    <label>Size <select value={size} onChange={e=>setSize(e.target.value)}>
      <option value="">Choose</option>
      {sizes.map(s=><option key={s}>{s}</option>)}
    </select></label>
    <p aria-live="polite">{size ? 'Selection · '+sku+' / '+size : 'Select an available size.'}</p>
  </div>
}

