import { parse } from '@babel/parser'
import { limit } from './exercise.mjs'

function check(ok,node,message){
 if(!ok)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}
const is=(node,name)=>node?.type==='Identifier'&&node.name===name
const call=(node,name,count)=>node?.type==='CallExpression'&&is(node.callee,name)&&node.arguments.length===count
const awaited=node=>node?.type==='AwaitExpression'?node.argument:null
const privateFields=['visitor','store']

function dimension(node){
 if(node?.type==='Identifier'&&['sku','market',...privateFields].includes(node.name))return node.name
 if(node?.type==='MemberExpression'&&!node.computed&&is(node.property,'id')&&
  privateFields.some(field=>is(node.object,field)))return node.object.name+'.id'
 check(false,node,'Use sku, market, visitor, visitor.id, store or store.id in the key.')
}

function render(node,fields){
 const tag=node?.openingElement
 check(tag?.name.name==='Product'&&tag.selfClosing,node,'Return a self-closing Product with {...data} and the two request props.')
 const fresh=new Set()
 let spread=false
 for(const attr of tag.attributes){
  if(attr.type==='JSXSpreadAttribute'){
   check(!spread&&is(attr.argument,'data'),attr,'Spread the shared result once with {...data}.')
   spread=true
   for(const name of fields)fresh.delete(name)
  }else{
   const name=attr.name.name
   check(privateFields.includes(name)&&is(attr.value?.expression,name),attr,'Use visitor={visitor} and store={store} for request props.')
   fresh.add(name)
  }
 }
 check(spread&&privateFields.every(field=>fresh.has(field)||fields.includes(field)),node,
  'Product needs {...data}, visitor and store. Pass request fields directly when removing them from the shared value.')
 return [...fresh]
}

function analyzeProgram({body,directives}){
 const expected=new Map([['cookies','next/headers'],...['identify','resolveStore','shared','readPage','Product'].map(name=>[name,'./store'])])
 const exp=body.at(-1),fn=exp?.declaration
 check(!directives.length&&exp?.type==='ExportDefaultDeclaration'&&fn?.type==='FunctionDeclaration'&&fn.async&&!fn.generator&&fn.params.length===1,
  exp,'Keep this an async server component with the starter imports.')
 for(const item of body.slice(0,-1)){
  check(item.type==='ImportDeclaration'&&item.importKind==='value'&&item.specifiers.length&&!item.attributes?.length,item,'Use only the named fixture imports from the starter.')
  for(const spec of item.specifiers){
   const name=spec.local.name
   check(spec.importKind!=='type'&&is(spec.imported,name)&&expected.get(name)===item.source.value,spec,'Restore the named imports from next/headers and ./store.')
   expected.delete(name)
  }
 }
 check(!expected.size,fn,'Restore missing imports. '+[...expected.keys()].join(', '))
 const params=fn.params[0]
 check(params.type==='ObjectPattern'&&params.properties.length===2&&['sku','market'].every(name=>
  params.properties.some(p=>!p.computed&&is(p.key,name)&&is(p.value,name))),params,'Use the public inputs { sku, market }.')
 const variables=new Map()
 const statements=fn.body.body
 check(!fn.body.directives.length&&statements.at(-1)?.type==='ReturnStatement',fn.body,'End the component with a Product return.')
 for(const declaration of statements.slice(0,-1)){
  const binding=declaration.declarations?.[0],name=binding?.id.name
  check(declaration.kind==='const'&&declaration.declarations.length===1&&binding.init&&['visitor','store','key','data'].includes(name),
   declaration,'Use the four fixture constants visitor, store, key and data.')
  const init=binding.init
  if(name==='visitor')check(call(init,'identify',1)&&call(awaited(init.arguments[0]),'cookies',0),init,'Read identify(await cookies()) once outside the shared callback.')
  if(name==='store')check(variables.has('visitor')&&call(awaited(init),'resolveStore',1)&&is(init.argument.arguments[0],'visitor'),
   init,'Resolve the store for this request using await resolveStore(visitor).')
  if(name==='data')check(variables.has('key'),init,'Define the key before reading shared data.')
  variables.set(name,init)
 }
 check(variables.size===4,fn.body,'Keep visitor, store, key and data as separate constants.')
 const keyNode=variables.get('key')
 check(['ArrayExpression','NullLiteral'].includes(keyNode.type),keyNode,'Use an array for key, or null to bypass the cache.')
 const key=keyNode.type==='NullLiteral'?null:keyNode.elements.map(dimension)
 check(!key||new Set(key).size===key.length,keyNode,'Include each key dimension only once.')
 for(const part of key||[]){
  const value=variables.get(part.split('.')[0])
  check(!value||value.start<keyNode.start,keyNode,'Declare '+part+' before using it in a key.')
 }
 const shared=awaited(variables.get('data'))
 check(call(shared,'shared',2)&&is(shared.arguments[0],'key'),variables.get('data'),'Use await shared(key, async () => ({ … })).')
 const callback=shared.arguments[1]
 check(callback.type==='ArrowFunctionExpression'&&callback.async&&!callback.params.length,callback,'Use an async callback with no arguments.')
 const value=callback.body.type==='BlockStatement'&&callback.body.body.length===1&&callback.body.body[0].type==='ReturnStatement'?
  callback.body.body[0].argument:callback.body
 check(value?.type==='ObjectExpression',callback,'Return an object with product from the callback.')
 const fields=[]
 for(const prop of value.properties){
  const name=prop.key?.name
  check(prop.type==='ObjectProperty'&&!prop.computed&&!fields.includes(name),prop,'Use explicit, unique product, visitor or store fields.')
  if(name==='product'){
   const read=awaited(prop.value)
   check(call(read,'readPage',2)&&is(read.arguments[0],'sku')&&is(read.arguments[1],'market'),prop,
    'Read the public page with product: await readPage(sku, market).')
  }else{
   check(privateFields.includes(name)&&is(prop.value,name),prop,'Only product, visitor and store are supported. Keep cookie reads outside shared().')
   check(variables.get(name).start<shared.start,prop,'Resolve '+name+' before referencing it.')
  }
  fields.push(name)
 }
 check(fields.includes('product'),value,'Keep product in the public page read.')
 const fresh=render(statements.at(-1).argument,fields)
 return {key,fields,fresh,lines:[value.loc.start.line,keyNode.loc.start.line,shared.loc.start.line]}
}

// Only the policy and editor locations cross the worker boundary.
export function analyzeCache(source){
 try{
  check(typeof source==='string'&&source.length<=limit,null,'Keep the page under '+limit+' characters.')
  const ast=parse(source,{sourceType:'module',plugins:['jsx','typescript'],attachComment:false})
  return {plan:analyzeProgram(ast.program)}
 }catch(error){
  return {line:error.loc?.line||1,error:error instanceof RangeError?'Simplify nesting in this file.':error.message.slice(0,180)}
 }
}
