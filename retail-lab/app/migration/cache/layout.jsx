'use client'
import { createContext,useContext,useRef } from 'react'

// Only the render marker survives a client-side trip to the static control.
const Visit=createContext(null)
export const useVisit=()=>useContext(Visit)
export default function Layout({children}){
 const marker=useRef(null)
 return <Visit.Provider value={marker}>{children}</Visit.Provider>
}
