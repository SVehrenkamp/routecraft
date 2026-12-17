import { parse } from '@babel/parser'
import { limit } from './exercise.mjs'
import { fields,starter } from './cart-exercise.mjs'

function check(ok,node,message){
 if(!ok)throw Object.assign(new Error(message),{loc:node?.loc?.start})
}

function operand(node){
 if(node.type==='Identifier'&&node.name==='inCart')return 'inCart'
 if(node.type==='MemberExpression'&&!node.computed&&node.object.type==='Identifier'&&node.property.type==='Identifier')
  return node.object.name+'.'+node.property.name
 if(node.type==='BinaryExpression'&&node.operator==='+'){
  const pair=[operand(node.left),operand(node.right)].sort()
  if(pair.join(',')==='inCart,intent.quantity')return 'total'
 }
 check(false,node,'Use a named field or inCart + intent.quantity.')
}

const allowed={
 price:['shown.cents','current.cents'],
 store:['shown.store','current.store'],
 stock:['shown.stock','current.stock','inCart','intent.quantity','total']
}
function comparison(node,field){
 if(node.type==='BooleanLiteral')return node.value
 const operators=field==='store'?['===','!==']:['===','!==','<=','>=','<','>']
 check(node.type==='BinaryExpression'&&operators.includes(node.operator),node,
  'Use true, false or a comparison with '+operators.join(' or ')+'.')
 const left=operand(node.left),right=operand(node.right)
 check([left,right].every(value=>allowed[field].includes(value)),node,
  'For '+field+' use '+allowed[field].filter(value=>value!=='total').join(', ')+'.')
 return {left,op:node.operator,right}
}

// Only the returned checks are editable. Compare the rest of the syntax tree
// with the fixture, ignoring formatting, comments and source positions.
function extract(source){
 const {program}=parse(source,{sourceType:'module',plugins:['typescript'],attachComment:false})
 const directive=program.directives[0]
 check(directive?.value.value==='use server',directive||program,"Keep 'use server' at the top of actions.ts.")
 const page=program.body[1]?.declaration
 const call=page?.body?.body?.[1]?.argument
 const object=call?.arguments?.[1]?.body
 check(object?.type==='ObjectExpression',call||page||program,'Return the three checks inside commitCart. Keep parseIntent and the callback intact.')
 const props=object.properties
 object.properties=[]
 const shape=JSON.stringify(program,(key,value)=>['loc','start','end','extra'].includes(key)?undefined:value)
 return {shape,props,object}
}
const template=extract(starter).shape

export function analyzeCart(source){
 if(typeof source!=='string'||source.length>limit)return {error:'Keep actions.ts within '+limit+' characters.',line:1}
 try{
  const {shape,props,object}=extract(source)
  check(shape===template,object,'Keep the Server Action scaffold. Edit only the price, store and stock checks.')
  const rules={},lines={}
  for(const prop of props){
   const name=prop.key?.name
   check(prop.type==='ObjectProperty'&&!prop.computed&&fields.includes(name)&&!Object.hasOwn(rules,name),prop,
    'Use each named check once. Spreads and extra fields are unsupported.')
   rules[name]=comparison(prop.value,name)
   lines[name]=prop.loc.start.line
  }
  check(fields.every(field=>Object.hasOwn(rules,field)),object,'Include price, store and stock. Use true to skip a check.')
  return {plan:{rules,lines:fields.map(field=>lines[field])}}
 }catch(error){
  return {error:error.loc?error.message:'Unsupported edit. Check the fixture contract.',line:error.loc?.line||1}
 }
}
