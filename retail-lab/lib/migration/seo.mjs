// Both renderers opt in to the same extra server dependency only for the metadata exercise.
export const metadataDelay=700
export const waitForMetadata=()=>new Promise(resolve=>setTimeout(resolve,metadataDelay))

export const cases={
 metadata:'Atlas · slow metadata',
 delivery:'Atlas · slow delivery',
 missing:'Missing product · 404',
 product:'Atlas · standard product'
}
export const profiles={
 browser:{label:'Browser',ua:'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36'},
 google:{label:'Googlebot',ua:'Googlebot/2.1 (+http://www.google.com/bot.html)'},
 twitter:{label:'Twitterbot · HTML preview',ua:'Twitterbot/1.0'}
}

export function fixturePath(router,scenario){
 if(!['pages','app'].includes(router)||!Object.hasOwn(cases,scenario))throw Error('Unknown inspection target')
 const pages=router==='pages'
 if(scenario==='delivery'){
  const query=new URLSearchParams({contract:'independent',scenario:'slow',run:crypto.randomUUID()})
  if(pages)query.set('timeline','1')
  return (pages?'/legacy/atlas':'/migration/reference/atlas')+'?'+query
 }
 return (pages?'/legacy/':'/p/')+(scenario==='missing'?'missing':'atlas')+(scenario==='metadata'?'?seo=slow':'')
}

// Record decoded byte counts at the loopback reader, independent of the inspector's JSON transport.
export async function readDocument(response,start,now=()=>performance.now()){
 let bytes=0
 const reads=[],decoder=new TextDecoder('utf-8',{fatal:true})
 for await(const chunk of response.body){
  if(!chunk.byteLength)continue
  bytes+=chunk.byteLength
  if(bytes>2*1024*1024||reads.length>=512)throw Error('Inspection limit exceeded')
  reads.push({at:Math.round(now()-start),bytes:chunk.byteLength,text:decoder.decode(chunk,{stream:true})})
 }
 if(!reads.length)throw Error('Empty document')
 reads.at(-1).text+=decoder.decode()
 return reads
}
