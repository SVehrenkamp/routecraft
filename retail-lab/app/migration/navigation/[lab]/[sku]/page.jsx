import { notFound } from 'next/navigation'
import { validLab } from '../../../../../lib/migration/cache-policy.mjs'
import { products } from '../../../../../lib/migration/navigation.mjs'
import { renderProduct } from '../../../../../lib/migration/navigation-server'
import Product from '../product'

export const metadata={title:'Navigation lifecycle · The Crossing',robots:{index:false}}
export default async function Page({params}){
 const {lab,sku}=await params
 if(!validLab(lab)||!products.includes(sku))notFound()
 const view=await renderProduct(lab,sku)
 if(!view)return <section><h1>Navigation run expired</h1><a href="/migration/navigation">Start another run</a></section>
 return <Product key={sku} lab={lab} view={view}/>
}
