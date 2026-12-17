import { notFound } from 'next/navigation'
import { validLab } from '../../../../../../lib/migration/cache-policy.mjs'
import { products } from '../../../../../../lib/migration/navigation.mjs'
import { renderProduct } from '../../../../../../lib/migration/navigation-server'
import Storefront from '../storefront'

export default async function Page({params}){
 const {lab,sku}=await params
 if(!validLab(lab)||!products.includes(sku))notFound()
 const view=await renderProduct(lab,sku)
 if(!view)return <section><h2>Navigation run expired</h2><a href="/migration/forge/navigation">Start a new run</a></section>
 return <Storefront key={sku} lab={lab} view={view}/>
}
