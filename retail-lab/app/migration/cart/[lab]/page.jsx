import { sessionCart } from '../../../../lib/migration/cart-server'
import CartLab from './lab'
import './cart.css'

export const metadata={title:'Transaction consistency · The Crossing',robots:{index:false}}
export default async function Page({params}){
 const {lab}=await params
 const initial=await sessionCart(lab,{action:'read'})
 if(initial.error)return <section><h1>Cart unavailable</h1><p>{initial.error}</p><a href="/migration/cart">Start a new run</a></section>
 return <CartLab key={lab} lab={lab} initial={initial}/>
}
