'use client'
import { createContext, useContext } from 'react'
import BuyPanel from '../../migration/ui/buy-panel'

const ProductContext=createContext(null)

export function ProductProvider({model,children}){
 return <ProductContext.Provider value={model}>{children}</ProductContext.Provider>
}

export function ContextBuy(){
 const {sku,sizes}=useContext(ProductContext)
 return <BuyPanel sku={sku} sizes={sizes}/>
}
