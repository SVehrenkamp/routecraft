export const variants=['registry','picker'].flatMap(root=>
 ['-query-context','-query','-context',''].map(suffix=>root+suffix))
export const baseline=variants[0]
export const target='picker'

export function options(id){
 return {registry:id.startsWith('registry'),query:id.includes('-query'),context:id.endsWith('-context')}
}

export function variant({registry,query,context}){
 return (registry?'registry':'picker')+(query?'-query':'')+(context?'-context':'')
}

export function compareChunks(left,right){
 const byPath=rows=>new Map(rows.map(row=>[row.path,row]))
 const a=byPath(left),b=byPath(right)
 return [...new Set([...a.keys(),...b.keys()])].map(path=>({
  path,group:a.has(path)&&b.has(path)?'Shared':a.has(path)?'Baseline only':'Selected only',
  bytes:(a.get(path)||b.get(path)).decodedBodySize
 })).sort((x,y)=>y.bytes-x.bytes)
}
