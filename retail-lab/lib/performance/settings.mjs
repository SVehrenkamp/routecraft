import { LOCATION_DELAY_MS } from '../migration/policy.mjs'

export const networks={
 local:{name:'Loopback',latency:0,down:0,up:0},
 broadband:{name:'Broadband',latency:20,down:30,up:10},
 mobile:{name:'4G profile',latency:90,down:4,up:1.5},
 edge:{name:'Constrained',latency:220,down:1,up:0.5}
}
export const delays={fast:40,medium:400,slow:LOCATION_DELAY_MS}
export const catalogDelay={cold:140,warm:5}
export const controls={
 network:['Network',Object.fromEntries(Object.entries(networks).map(([id,p])=>[id,p.name]))],
 scenario:['Location resolution',Object.fromEntries(Object.entries(delays).map(([id,ms])=>[id,ms.toLocaleString('en-US')+' ms']))],
 contract:['Page API',{independent:'Independent of store',coupled:'Requires location'}],
 catalog:['Public catalog',{cold:'Cold cache',warm:'Warm cache'}],
 assets:['Browser assets',{cold:'Fresh context',warm:'Repeat visit'}],
 repeats:['Paired samples',{1:'1 · Quick check',3:'3 · Median',5:'5 · Median'}]
}
export const defaults={network:'mobile',scenario:'slow',contract:'independent',catalog:'cold',assets:'cold',repeats:'1'}
export function validPair(input){
 return !!input&&typeof input==='object'&&Object.keys(input).every(k=>k==='first'||Object.hasOwn(controls,k))&&['pages','app'].includes(input.first)&&
  Object.keys(controls).every(key=>typeof input[key]==='string'&&Object.hasOwn(controls[key][1],input[key]))
}
export const metrics=[
 ['ttfb','First byte','ms'],['product','Product DOM','ms'],['fcp','First contentful paint','ms'],
 ['lcp','LCP candidate','ms'],['picker','Picker mounted','ms'],['delivery','Delivery DOM','ms'],
 ['html','Document body','bytes'],['js','JS bodies','bytes'],['transfer','JS transfer','bytes'],
 ['reads','Catalog origin reads','count'],['locationCalls','Location calls','count']
]
export function median(values){
 if(!values.length||!values.every(Number.isFinite))return null
 const sorted=[...values].sort((a,b)=>a-b)
 const middle=Math.floor(sorted.length/2)
 return (sorted[middle]+sorted[sorted.length-1-middle])/2
}
export function summarize(pairs){
 return metrics.map(([key,label,unit])=>{
  const pages=median(pairs.map(pair=>pair.pages[key]))
  const app=median(pairs.map(pair=>pair.app[key]))
  return {key,label,unit,pages,app,delta:app==null||pages==null?null:app-pages}
 })
}
