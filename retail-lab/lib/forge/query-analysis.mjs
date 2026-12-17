import { parse } from '@babel/parser'
import { variant } from '../migration/imports.mjs'
import { validDraft } from './query-exercise.mjs'

const api={
 load:'load',prefetch:'prefetch',Entry:'entry',Registry:'registry',PageQuery:'query',
 ProductProvider:'context',ContextBuy:'context',BuyPanel:'buy-panel'
}
const named=new Set(['load','prefetch','ProductProvider','ContextBuy'])
function check(condition,node,message){
 if(!condition)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}
const line=node=>node.loc.start.line
const identifier=(node,name)=>node?.type==='Identifier'&&node.name===name
function local(node){
 check(node?.type==='Identifier'&&!Object.hasOwn(api,node.name),node,'Use a local name that does not shadow a fixture import.')
 return node.name
}

function moduleBody(code,client){
 const {body,directives}=parse(code,{sourceType:'module',plugins:['jsx','typescript'],attachComment:false}).program
 check(client?directives.length===1&&directives[0].value.value==='use client':!directives.length,directives[0]||body[0],
  client?"Keep 'use client' at the top of entry.tsx.":'Keep page.tsx on the server. Only entry.tsx needs a client directive.')
 const exp=body.at(-1),fn=exp?.declaration
 check(exp?.type==='ExportDefaultDeclaration'&&fn?.type==='FunctionDeclaration'&&!fn.generator&&fn.async===!client&&fn.params.length===(client?1:0),
  exp,client?'Export a default Entry function with destructured props.':'Export a default async Page function with no arguments.')
 const imports=new Map()
 for(const node of body.slice(0,-1)){
  check(node.type==='ImportDeclaration'&&node.specifiers.length&&node.importKind==='value'&&!node.attributes?.length,node,'Use fixture imports and a single default function.')
  for(const spec of node.specifiers){
   const name=spec.local.name
   check(Object.hasOwn(api,name)&&node.source.value==='./'+api[name]&&spec.importKind!=='type'&&
    (named.has(name)?spec.imported?.name===name:spec.type==='ImportDefaultSpecifier'),spec,'Use the fixture import names and paths shown in the examples.')
   imports.set(name,spec)
  }
 }
 const statements=fn.body.body
 check(!fn.body.directives.length&&statements.length===(client?1:2)&&statements.at(-1)?.type==='ReturnStatement',fn.body,
  client?'Return the purchase UI directly from Entry.':'Use one const read followed by a JSX return.')
 function use(name,node){
  check(imports.has(name),node,'Import '+name+' from ./'+api[name]+'.')
  imports.delete(name)
 }
 function finish(){
  const [unused]=imports
  if(unused)check(false,unused[1],'Remove the unused '+unused[0]+' import to match a compiled route.')
 }
 return {use,finish,read:statements[0],prop:fn.params[0],root:statements.at(-1).argument}
}

function fields(pattern,expected,message){
 check(pattern?.type==='ObjectPattern'&&pattern.properties.length===expected.length,pattern,message)
 const names={}
 for(const prop of pattern.properties){
  check(prop.type==='ObjectProperty'&&!prop.computed&&expected.includes(prop.key.name)&&prop.value.type==='Identifier',prop,message)
  names[prop.key.name]=local(prop.value)
 }
 return names
}

function props(mod,node,name,keys,wrap=false){
 const tag=node?.openingElement
 check(tag?.name.name===name,node,'Expected <'+name+'> here. Follow the matching fixture structure.')
 mod.use(name,node)
 const values={}
 for(const attr of tag.attributes){
  const key=attr.name?.name
  check(keys.includes(key)&&!Object.hasOwn(values,key)&&attr.value?.type==='JSXExpressionContainer',attr,'Use only '+name+' props from the exercise contract.')
  values[key]=attr.value.expression
 }
 check(Object.keys(values).length===keys.length,node,'Pass '+keys.join(' and ')+' to '+name+'.')
 const children=node.children.filter(item=>!(item.type==='JSXText'&&!item.value.trim())&&
  !(item.type==='JSXExpressionContainer'&&item.expression.type==='JSXEmptyExpression'))
 check(children.length===(wrap?1:0),node,wrap?name+' needs one child.':'Use the '+name+' props without children.')
 return {...values,child:children[0]}
}

function registrySlot(mod,node,model){
 const values=props(mod,node,'Registry',['model','purchase'])
 check(identifier(values.model,model),node,'Give Registry the loaded page model.')
 return values.purchase
}

function purchase(mod,node,model,registry){
 const context=node?.openingElement?.name.name==='ProductProvider'
 if(context){
  const provider=props(mod,node,'ProductProvider',['model'],true)
  check(identifier(provider.model,model),node,'ProductProvider needs the same page model.')
  node=provider.child
 }
 if(registry)node=registrySlot(mod,node,model)
 if(context)props(mod,node,'ContextBuy',[])
 else{
  const values=props(mod,node,'BuyPanel',['sku','sizes'])
  for(const key of ['sku','sizes']){
   const member=values[key]
   check(member.type==='MemberExpression'&&!member.computed&&identifier(member.object,model)&&identifier(member.property,key),
    member,'Pass '+key+'={'+model+'.'+key+'} to BuyPanel.')
  }
 }
 return context
}

export function analyzeQuery(files){
 let file='page'
 try{
  check(validDraft(files),null,'Use two TSX files of up to 6,000 characters each.')
  const page=moduleBody(files.page,false)
  const {read,root}=page
  const decl=read.declarations?.[0],call=decl?.init?.argument
  check(read.kind==='const'&&read.declarations.length===1&&decl.init?.type==='AwaitExpression'&&call?.type==='CallExpression',
   read,"Use one await prefetch() or await load('atlas') read.")
  const query=identifier(call.callee,'prefetch')
  const registry=root?.openingElement?.name.name==='Entry'
  let model,state
  if(query){
   page.use('prefetch',call)
   check(!call.arguments.length,call,'prefetch() takes no arguments.')
   const names=fields(decl.id,registry?['state']:['model','state'],registry?'Read { state } from prefetch().':'Read { model, state } for a server registry with a query slot.')
   model=names.model
   state=names.state
  }else{
   check(identifier(call.callee,'load')&&call.arguments.length===1&&call.arguments[0].type==='StringLiteral'&&call.arguments[0].value==='atlas'&&decl.id.type==='Identifier',
    read,"Read the page once with const model = await load('atlas').")
   page.use('load',call)
   model=local(decl.id)
  }
  const usesEntry=registry||query
  const slot=registry?root:registrySlot(page,root,model)
  let context
  const locations=[{file,line:line(read)},{file,line:line(slot)},{file,line:line(root)}]
  if(usesEntry){
   const key=query?'state':'model'
   const input=props(page,slot,'Entry',[key])[key]
   check(identifier(input,query?state:model),input,'Pass the '+key+' read by the page into Entry.')
   page.finish()
   file='entry'
   const entry=moduleBody(files.entry,true)
   const name=fields(entry.prop,[key],'The page passes '+key+'. Accept { '+key+' } in Entry and '+(query?'hydrate PageQuery.':'remove PageQuery and its callback.'))[key]
   let tree=entry.root
   if(query){
    const provider=props(entry,tree,'PageQuery',['state'],true)
    const fn=provider.child.expression
    check(identifier(provider.state,name)&&fn?.type==='ArrowFunctionExpression'&&!fn.async&&fn.params.length===1&&fn.params[0].type==='Identifier',
     tree,'Pass the dehydrated state to PageQuery and return JSX from its model callback.')
    model=local(fn.params[0])
    tree=fn.body
   }else model=name
   context=purchase(entry,tree,model,registry)
   locations[1]={file,line:line(tree)}
   entry.finish()
  }else{
   context=purchase(page,slot,model,false)
   page.finish()
  }
  const flags={query,registry,context}
  return {plan:{...flags,id:variant(flags),usesEntry,locations,checks:[!query,!context,!registry]}}
 }catch(error){
  return {file,line:error.loc?.line||1,error:error instanceof RangeError?'Simplify nesting in this file.':error.message.slice(0,190)}
 }
}
