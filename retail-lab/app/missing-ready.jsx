'use client'
import { useEffect,useState } from 'react'

// A 404 has no size control to exercise. Give the inspector a client-commit signal.
export default function MissingReady(){
 const [ready,setReady]=useState(false)
 useEffect(()=>{if(window.parent!==window)setReady(true)},[])
 return ready?<span hidden data-missing-ready="true"/>:null
}
