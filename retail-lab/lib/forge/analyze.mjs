import { parse } from '@babel/parser'
import { limit } from './exercise.mjs'

const modules=new Map([
 ['react',['Suspense']],
 ['./store',['Product','Delivery','DeliverySkeleton','resolveLocation','getPage']]
])

function requireShape(valid,node,message){
 if(!valid)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}

function buildPlan(program){
 const imports=new Set(),bindings=new Map(),ops=[],lines={}
 const entry=program.body.at(-1)
 const fn=entry?.declaration
 requireShape(entry?.type==='ExportDefaultDeclaration'&&fn?.type==='FunctionDeclaration'&&fn.async&&!fn.generator&&!fn.params.length,
  entry,'End the file with one default async page function without parameters.')
 requireShape(!program.directives.length&&!fn.body.directives.length,fn,'Keep this page a Server Component. Remove directives.')
 for(const node of program.body.slice(0,-1)){
  const names=modules.get(node.source?.value)
  requireShape(node.type==='ImportDeclaration'&&names&&node.importKind==='value'&&node.specifiers.length&&!node.attributes?.length,
   node,'Use the named imports from react and ./store shown in the starter.')
  for(const item of node.specifiers){
   const name=item.local.name
   requireShape(item.imported?.name===name&&names.includes(name)&&item.importKind!=='type',item,'Keep the fixture imports and their original names.')
   imports.add(name)
  }
 }
 const imported=(name,node)=>requireShape(imports.has(name),node,'Import '+name+' from '+(name==='Suspense'?'react.':'./store.'))
 const wait=(keys,node)=>{
  ops.push({wait:keys})
  if(keys.includes('store'))lines.wait=node.loc.start.line
 }
 function expression(node){
  if(node?.type==='AwaitExpression'){
   const value=expression(node.argument)
   if(value.promise)wait([value.key],node)
   return {key:value.key,promise:false}
  }
  if(node?.type==='Identifier'&&bindings.has(node.name))return bindings.get(node.name)
  const name=node?.callee?.name
  requireShape(node?.type==='CallExpression'&&node.callee.type==='Identifier'&&!node.arguments.length&&
   ['getPage','resolveLocation'].includes(name),node,'Use getPage(), resolveLocation() or a previously declared value. Other expressions are outside this exercise.')
  imported(name,node)
  const key=name==='getPage'?'page':'store'
  requireShape(!lines[key],node,'Read '+name+' only once. Reuse its result.')
  lines[key]=node.loc.start.line
  ops.push({read:key})
  return {key,promise:true}
 }
 function bind(id,value){
  requireShape(id?.type==='Identifier'&&!imports.has(id.name)&&id.name!=='Promise',id,'Use a local name that does not shadow the fixture API or Promise.')
  bindings.set(id.name,value)
 }
 const statements=fn.body.body
 for(const statement of statements.slice(0,-1)){
  requireShape(statement.type==='VariableDeclaration'&&statement.kind==='const',statement,'Use const declarations followed by a single JSX return.')
  for(const {id,init} of statement.declarations){
   requireShape(init,id,'Initialize each const.')
   if(id.type!=='ArrayPattern'){bind(id,expression(init));continue}
   const call=init.argument,items=call?.arguments?.[0]?.elements
   requireShape(init.type==='AwaitExpression'&&call?.type==='CallExpression'&&call.callee.type==='MemberExpression'&&
    call.callee.object.name==='Promise'&&!call.callee.computed&&call.callee.property.name==='all'&&call.arguments.length===1&&
    items?.length===2&&id.elements.length===2&&items.every(Boolean),init,'For a join, use const [page, store] = await Promise.all([getPage(), resolveLocation()]).')
   const values=items.map(expression)
   wait(values.filter(v=>v.promise).map(v=>v.key),init)
   id.elements.forEach((name,i)=>bind(name,{key:values[i].key,promise:false}))
  }
 }
 const ret=statements.at(-1)
 requireShape(ret?.type==='ReturnStatement'&&ret.argument,ret||fn,'Return Product and Delivery together in JSX.')
 const children=node=>node.children.filter(n=>!(n.type==='JSXText'&&!n.value.trim())&&
  !(n.type==='JSXExpressionContainer'&&n.expression.type==='JSXEmptyExpression'))
 function visit(node,inside=false){
  if(node.type==='JSXFragment'){
   for(const child of children(node))visit(child,inside)
   return
  }
  const tag=node.openingElement,name=tag?.name.name
  requireShape(node.type==='JSXElement'&&['Suspense','Delivery','Product'].includes(name),node,
   'Use fragments, Product, Delivery and one optional Suspense boundary. See store.tsx for the props.')
  imported(name,node)
  requireShape(!lines[name],node,'Use one '+name+' in the tree.')
  lines[name]=node.loc.start.line
  const [attr]=tag.attributes
  const prop=attr?.value?.expression
  if(name==='Suspense'){
   requireShape(tag.attributes.length===1&&attr.name?.name==='fallback'&&prop?.type==='JSXElement'&&
    prop.openingElement.name.name==='DeliverySkeleton'&&!prop.openingElement.attributes.length&&!children(prop).length,
    node,'Use fallback={<DeliverySkeleton />} on Suspense.')
   imported('DeliverySkeleton',node)
   for(const child of children(node))visit(child,true)
   return
  }
  const product=name==='Product'
  const key=product?'page':'store',field=product?'model':'store'
  requireShape(tag.attributes.length===1&&attr.name?.name===field&&prop&&!children(node).length,node,
   'Pass one '+field+' prop to '+name+'.')
  const value=expression(prop)
  requireShape(value.key===key,prop,name+' needs the '+key+' result.')
  requireShape(!product||!value.promise,prop,'Await the page model before passing it to Product.')
  if(inside)lines['wrapped'+name]=true
 }
 visit(ret.argument)
 requireShape(lines.Product&&lines.Delivery,ret,'Keep both Product and Delivery in the returned tree.')
 requireShape(!lines.Suspense||lines.wrappedDelivery,ret,'Put Delivery inside Suspense so it can show its fallback.')
 return {ops,lines,waitsForStore:!!lines.wait,boundary:!lines.Suspense?'none':lines.wrappedProduct?'both':'delivery'}
}

// The source is data only. No transpilation, evaluation or module resolution.
export function analyze(source){
 if(typeof source!=='string'||source.length>limit)return {error:'Keep page.tsx under '+limit+' characters.',line:1}
 try{
  const file=parse(source,{sourceType:'module',plugins:['jsx','typescript'],attachComment:false})
  return {plan:buildPlan(file.program)}
 }catch(error){
  return {line:error.loc?.line||1,error:error instanceof RangeError?'Simplify the nesting in this snippet.':error.message.slice(0,200)}
 }
}
