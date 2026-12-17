'use client'
import { createContext,useContext,useEffect,useRef,useState } from 'react'

// Compare and the instrumentation survive SKU changes.
const Journey=createContext(null)
export const useJourney=()=>useContext(Journey)
export default function SharedLayout({children}){
 const [saved,setSaved]=useState([])
 const journal=useRef({id:null,rows:null})
 useEffect(()=>{
  function traverse(){journal.current.traversal=location.pathname}
  window.addEventListener('popstate',traverse)
  return ()=>window.removeEventListener('popstate',traverse)
 },[])
 return <Journey.Provider value={{saved,setSaved,journal}}>{children}</Journey.Provider>
}
