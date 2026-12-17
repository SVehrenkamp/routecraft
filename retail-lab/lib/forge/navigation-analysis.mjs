import { parse } from '@babel/parser'
import { limit } from './exercise.mjs'
import { starter } from './navigation-exercise.mjs'

function check(ok,node,message){
 if(!ok)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}
const is=(node,name)=>node?.type==='Identifier'&&node.name===name

// Remove only the three editable parts before comparing the fixed scaffold.
// Parsing an edit returns switches and source locations, never runnable code.
function inspect(source){
 const {program}=parse(source,{sourceType:'module',plugins:['typescript','jsx'],attachComment:false})
 const tools=program.body[2]?.declaration
 const body=tools?.body?.body
 const store=body?.[1],price=body?.[2],picker=body?.[3]?.argument?.openingElement
 check(store?.type==='FunctionDeclaration'&&price?.type==='FunctionDeclaration'&&picker?.name.name==='Picker',
  tools||program,'Keep both async handlers and return the Picker from Tools.')
 const key=picker.attributes.find(attr=>attr.name?.name==='key')
 if(key){
  check(key.value?.type==='JSXExpressionContainer'&&is(key.value.expression,'sku'),key,
   'Use key={sku} to scope selection to a product, or omit key to share one picker.')
  picker.attributes=picker.attributes.filter(attr=>attr!==key)
 }
 function steps(fn,first,param){
  const [write,...rest]=fn.body.body
  function awaited(statement,name,arg){
   const expr=statement?.expression
   const call=expr?.argument
   return expr?.type==='AwaitExpression'&&call?.type==='CallExpression'&&is(call.callee,name)&&
    call.arguments.length===1&&is(call.arguments[0],arg)
  }
  check(awaited(write,first,param),write||fn,'Start with await '+first+'('+param+').')
  let expire=false,refresh=false
  for(const statement of rest){
   const call=statement.expression
   if(first==='publishPrice'&&awaited(statement,'expireProduct','sku')){
    check(!refresh&&!expire,statement,'Expire the SKU tag once, after publishing and before refreshing.')
    expire=true
   }else{
    check(!refresh&&call?.type==='CallExpression'&&!call.arguments.length&&call.callee.type==='MemberExpression'&&
     !call.callee.computed&&is(call.callee.object,'router')&&is(call.callee.property,'refresh'),statement,
     first==='writeStore'?'After the store write, use router.refresh() or stop here.':
      'After publishing, optionally await expireProduct(sku), then optionally call router.refresh().')
    refresh=true
   }
  }
  fn.body.body=[]
  return {expire,refresh,line:write.loc.start.line}
 }
 const storeSteps=steps(store,'writeStore','store')
 const priceSteps=steps(price,'publishPrice','sku')
 const shape=JSON.stringify(program,(key,value)=>['loc','start','end','extra'].includes(key)?undefined:value)
 return {shape,plan:{keyed:!!key,storeRefresh:storeSteps.refresh,expire:priceSteps.expire,priceRefresh:priceSteps.refresh,
  lines:[(key||picker).loc.start.line,storeSteps.line,priceSteps.line]}}
}

const template=inspect(starter).shape
export function analyzeNavigation(source){
 if(typeof source!=='string'||source.length>limit)return {error:'Keep the draft within '+limit+' characters.',line:1}
 try{
  const {shape,plan}=inspect(source)
  check(shape===template,null,'Keep the client imports, Tools signature and picker props. Edit the key and handler bodies.')
  return {plan}
 }catch(error){
  return {error:error.message||'Unsupported edit. Check the helper contract.',line:error.loc?.line||1}
 }
}
