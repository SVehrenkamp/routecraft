export const blockNames={
 primary:'Product hero',details:'Description',purchase:'Size & price',shipping:'Delivery',perk:'Local offer'
}
export const order=Object.keys(blockNames)
export const choices={
 contract:['Page API',['independent','Location independent'],['coupled','Requires location']],
 wait:['Wait for location',['slots','Inside each slot'],['page','Before rendering']],
 registry:['Block registry',['server','Server · picker island'],['client','Client · server slots']],
 scenario:['Resolver',['slow','Slow · 1 second'],['fast','Fast · 40 ms'],['unavailable','Service outage'],['timeout','Timeout']],
 session:['Store hints',['sdd','West SDD · North preferred'],['preferred','North preferred only'],['empty','No store hints'],['cookies','Workbench cookies']],
 release:['CMS release',['current','Supported blocks'],['optional','New optional banner'],['missing','Missing buy block'],['duplicate','Duplicate block ID'],['schema','Unknown schema']]
}
export const defaults=Object.fromEntries(Object.entries(choices).map(([key,[,first]])=>[key,first[0]]))
export function validOrder(ids){
 return Array.isArray(ids)&&ids.length===order.length&&new Set(ids).size===order.length&&ids.every(id=>order.includes(id))
}

export function parseOptions(query){
 const ids=typeof query.order==='string'?query.order.split(','):[]
 if(!validOrder(ids))return null
 const options={order:ids}
 for(const [key,[,...values]] of Object.entries(choices)){
  if(!values.some(([value])=>value===query[key]))return null
  options[key]=query[key]
 }
 return options
}

export function moveBlock(list,id,step){
 const from=list.indexOf(id),to=from+step
 if(from<0||to<0||to>=list.length)return list
 const next=[...list]
 next.splice(from,1)
 next.splice(to,0,id)
 return next
}

// The local CMS owns the block list. It never supplies module paths or executable code.
export function composeDocument(page,layout){
 if(!validOrder(layout?.order)||!choices.release.slice(1).some(([id])=>id===layout.release))
  throw Error('Unsupported CMS settings')
 const catalog=[...page.blocks,{id:'shipping',kind:'delivery'},{id:'perk',kind:'local-offer'}]
 let blocks=layout.order.map(id=>catalog.find(block=>block.id===id))
 if(layout.release==='optional')blocks.splice(1,0,{id:'banner',kind:'campaign-v2'})
 if(layout.release==='missing')blocks=blocks.filter(block=>block.kind!=='buy')
 if(layout.release==='duplicate')blocks.push({id:'primary',kind:'copy',body:'Repeated ID'})
 return {...page,version:layout.release==='schema'?2:page.version,blocks}
}
