import { parse } from '@babel/parser'
import { limit } from './exercise.mjs'

function check(ok,node,message){
 if(!ok)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}
const is=(node,name)=>node?.type==='Identifier'&&node.name===name
const field=(node,object,key)=>node?.type==='MemberExpression'&&!node.computed&&is(node.object,object)&&is(node.property,key)
const call=(node,name,count)=>node?.type==='CallExpression'&&is(node.callee,name)&&node.arguments.length===count
const line=node=>node.loc.start.line

function binding(node,name){
 const decl=node?.declarations?.[0]
 check(node?.kind==='const'&&node.declarations.length===1&&is(decl.id,name),node,'Keep the const '+name+' assignment in Page.')
 return decl.init
}

function props(node,component,names,imports){
 const tag=node?.openingElement
 check(tag?.selfClosing&&tag.name.name===component,node,'Use a self-closing <'+component+' /> here.')
 check(imports.has(component),node,'Import '+component+' from ./store.')
 const values=new Map()
 for(const attr of tag.attributes){
  const name=attr.name?.name
  check(names.includes(name)&&!values.has(name)&&attr.value?.type==='JSXExpressionContainer',attr,
   'Use explicit '+component+' props once each · '+names.join(', '))
  values.set(name,attr.value.expression)
 }
 check(names.every(name=>values.has(name)),node,'Include all '+component+' props · '+names.join(', '))
 return Object.fromEntries(values)
}

function registryPlan(node,imports){
 if(node?.openingElement?.name.name==='ClientRegistry'){
  const {model,slots}=props(node,'ClientRegistry',['model','slots'],imports)
  check(is(model,'model')&&is(slots,'slots'),node,'Pass model and slots unchanged to ClientRegistry.')
  return {registry:'client',wide:true,pickerLine:line(node)}
 }
 const fn=node?.arguments?.[0]
 check(node?.type==='CallExpression'&&node.callee?.type==='MemberExpression'&&!node.callee.computed&&
  is(node.callee.property,'map')&&field(node.callee.object,'model','blocks')&&node.arguments.length===1&&
  fn?.type==='ArrowFunctionExpression'&&!fn.async&&fn.params.length===1&&is(fn.params[0],'block'),node,
  'Preserve CMS order with model.blocks.map(block => …). Keep one page read outside the loop.')
 let item=fn.body
 if(item.type==='BlockStatement'){
  check(!item.directives.length&&item.body.length===1&&item.body[0].type==='ReturnStatement',item,'Return one Block per entry. Do all data loading in Page.')
  item=item.body[0].argument
 }
 const {key,block,model,slots,picker}=props(item,'Block',['key','block','model','slots','picker'],imports)
 check(field(key,'block','id'),key,'Use key={block.id} so identity follows a block when the CMS reorders it.')
 check(is(block,'block')&&is(model,'model')&&is(slots,'slots'),item,'Pass block, model and slots through unchanged.')
 const wide=picker.openingElement?.attributes.some(attr=>attr.name?.name==='model')
 const input=props(picker,'BuyPanel',wide?['model']:['sku','sizes'],imports)
 check(wide?is(input.model,'model'):field(input.sku,'model','sku')&&field(input.sizes,'model','sizes'),
  picker,'Use sku={model.sku} and sizes={model.sizes} on BuyPanel.')
 return {registry:'server',wide,pickerLine:line(picker)}
}

function inspect(program){
 const [source,entry,extra]=program.body
 check(!program.directives.length,program.directives[0],'Keep Page on the server. BuyPanel already declares its client boundary.')
 check(source?.type==='ImportDeclaration'&&source.source.value==='./store'&&source.importKind!=='type'&&!source.attributes?.length,
  source,'Use the named fixture imports from ./store.')
 const imports=new Set()
 for(const spec of source.specifiers){
  const name=spec.local.name
  check(spec.type==='ImportSpecifier'&&spec.importKind!=='type'&&is(spec.imported,name)&&
   ['loadPage','resolveStore','makeSlots','Block','ClientRegistry','BuyPanel'].includes(name),spec,'Keep the fixture helper names from ./store.')
  imports.add(name)
 }
 check(['loadPage','resolveStore','makeSlots'].every(name=>imports.has(name)),source,'Import loadPage, resolveStore and makeSlots.')
 const page=entry?.declaration
 check(!extra&&entry?.type==='ExportDefaultDeclaration'&&page?.type==='FunctionDeclaration'&&is(page.id,'Page')&&
  page.async&&!page.generator&&!page.params.length&&!page.body.directives.length,extra||entry,'Keep one default async function Page() after the import.')
 const [start,read,prepare,output,other]=page.body.body
 check(call(binding(start,'store'),'resolveStore',0),start,'Start resolveStore() once. Keep its promise for both slots.')
 const load=binding(read,'model')
 check(load?.type==='AwaitExpression'&&call(load.argument,'loadPage',1)&&load.argument.arguments[0].type==='StringLiteral'&&
  load.argument.arguments[0].value==='atlas',read,"Use one await loadPage('atlas') to validate the page API response.")
 const slots=binding(prepare,'slots')
 check(call(slots,'makeSlots',2)&&is(slots.arguments[0],'model'),prepare,'Build both location slots with makeSlots(model, store).')
 const store=slots.arguments[1]
 const wait=store.type==='AwaitExpression'?'page':'slots'
 check(is(wait==='page'?store.argument:store,'store'),store,'Use store or await store. Share the original lookup across both slots.')
 check(output?.type==='ReturnStatement'&&output.argument&&!other,other||output,'Return the configured layout after one page read. Avoid per-block requests.')
 const {registry,wide,pickerLine}=registryPlan(output.argument,imports)
 return {registry,wide,wait,lines:[line(output),pickerLine,line(store)]}
}

// Only a small plan and line numbers leave the parser. Drafts never reach Next.
export function analyzeConfig(source){
 if(typeof source!=='string'||source.length>limit)return {error:'Keep the draft within '+limit+' characters.',line:1}
 try{
  const {program}=parse(source,{sourceType:'module',plugins:['jsx','typescript'],attachComment:false})
  return {plan:inspect(program)}
 }catch(error){
  return {error:error.loc?error.message:'Unsupported edit. Check the fixture contract.',line:error.loc?.line||1}
 }
}
