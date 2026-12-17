export const products=['atlas','alpine']
export const stores=['store-north','store-west']
export const storeCookie='rc_navigation_store'
export const navTag=(lab,sku)=>'nav:'+lab+':'+sku
export const basePath=(lab,forge=false)=>(forge?'/migration/forge/navigation/':'/migration/navigation/')+lab
export const storeName=id=>id==='store-north'?'North':id==='store-west'?'West':'Unavailable'

export function compareVisit(previous,current){
 const change=key=>current[key]-(previous?.[key]??0)
 const renders=change('renders'),reads=change('total'),locations=change('locations')
 const sameView=previous?.render===current.render
 const fresh=current.render===current.renders&&renders===1
 const restored=!!previous&&!sameView&&current.render<=previous.renders
 const outcome=sameView?'Same view':restored?'Restored view':fresh?'Server render':'View changed'
 const cache=sameView||restored?'No new lookup shown':current.cache
 return {renders,reads,locations,outcome,cache,
  layout:previous?(previous.layout===current.layout?'Kept':'New'):'Mounted',
  picker:previous?(previous.picker===current.picker?'Kept':'New'):'Mounted',
  staleStore:current.store!==current.cookie,stalePrice:current.revision!==current.origin}
}
