import { inspectProduct } from './live-product.mjs'
import { variants,options } from './imports.mjs'

export function scriptMetrics(resources,origin){
 const scripts=[]
 let requests=0
 for(const item of resources){
  const url=new URL(item.name)
  if(url.origin!==origin)continue
  if(url.pathname==='/boundary/snapshot')requests++
  if(!url.pathname.startsWith('/_next/static/')||!url.pathname.endsWith('.js'))continue
  scripts.push({path:url.pathname,decodedBodySize:item.decodedBodySize,
   encodedBodySize:item.encodedBodySize,transferSize:item.transferSize})
 }
 if(!scripts.length||scripts.some(file=>!file.decodedBodySize))throw Error('Script timing data is incomplete. Try a new capture in Chromium.')
 const sum=key=>scripts.reduce((total,row)=>total+row[key],0)
 return {scripts,requests,decoded:sum('decodedBodySize'),encoded:sum('encodedBodySize'),transfer:sum('transferSize')}
}

export function measureVariant(id,signal){
 if(!variants.includes(id))throw Error('Unknown fixture')
 const ready=doc=>{
  if(!options(id).query)return true
  const status=doc.querySelector('[data-query]')?.dataset.query
  if(status==='error')throw Error('The browser product refresh failed.')
  return status==='done'
 }
 return inspectProduct('/boundary/'+id,signal,doc=>{
  const win=doc.defaultView
  const resources=win.performance.getEntriesByType('resource')
  const metrics=scriptMetrics(resources,win.location.origin)
  const html=win.performance.getEntriesByType('navigation')[0]?.decodedBodySize
  const rsc=Array.from(doc.scripts).filter(s=>!s.src&&s.textContent.includes('self.__next_f'))
    .reduce((n,s)=>n+new TextEncoder().encode(s.textContent).length,0)
  return {...metrics,html,rsc}
 },{ready})
}
