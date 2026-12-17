import { sessionCart } from '../../../../../lib/migration/cart-server'
import { analyzeCart } from '../../../../../lib/forge/cart-analysis.mjs'
import { starter } from '../../../../../lib/forge/cart-exercise.mjs'
import CartExercise from './cart-exercise'
import '../../forge.css'
import './cart.css'

export const metadata={title:'The Forge · Protect the cart',robots:{index:false}}

export default async function Page({params}){
 const {lab}=await params
 const initial=await sessionCart(lab,{action:'read'})
 if(initial.error)return <section><h1>Cart unavailable</h1><p>{initial.error}</p>
  <a href="/migration/forge/cart">Start a new run</a></section>
 return <CartExercise key={lab} lab={lab} initial={initial} plan={analyzeCart(starter).plan}/>
}
