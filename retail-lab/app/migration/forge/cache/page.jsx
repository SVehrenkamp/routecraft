import { cacheCatalog } from '../../../../lib/migration/cache-fixture.mjs'
import { markets } from '../../../../lib/migration/cache-policy.mjs'
import { analyzeCache } from '../../../../lib/forge/cache-analysis.mjs'
import { starter } from '../../../../lib/forge/cache-exercise.mjs'
import CacheLab from './cache-lab'
import '../forge.css'
import './cache.css'

export const metadata={title:'The Forge · Fix the cache leak',robots:{index:false}}

function publicProducts(sku){
 const catalog=cacheCatalog(sku)
 const lab='0'.repeat(32)
 catalog('start',{lab,market:'north'})
 return Object.fromEntries(markets.map(market=>{
  const {name,price}=catalog('public',{lab,market}).product
  return [market,{name,price}]
 }))
}

export default function CachePage(){
 const products={atlas:publicProducts('atlas'),alpine:publicProducts('alpine')}
 return <CacheLab products={products} initial={analyzeCache(starter).plan}/>
}
