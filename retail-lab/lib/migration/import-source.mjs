import { readFile } from 'node:fs/promises'
import { posix } from 'node:path'
import { variants } from './imports.mjs'

// Deliberately scoped to the lab's static, single-line imports. No arbitrary source paths.
const parts='app/boundary/_parts/'
const files={
 load:'lib/load.js',contract:'lib/page-contract.mjs',picker:'app/migration/ui/buy-panel.jsx',
 registry:parts+'registry.jsx',readout:parts+'readout.jsx',context:parts+'context.jsx',
 observer:parts+'query.jsx',prefetch:parts+'prefetch.js',
 tanstack:'@tanstack/react-query'
}

export function traceGraph(id,sources){
 if(!variants.includes(id))throw Error('Unknown import experiment')
 const paths={...files,page:'app/boundary/'+id+'/page.jsx',
  entry:parts+(id==='registry'?'registry-client':id)+'.jsx'}
 const nodes={}
 function visit(key,client,stack=[]){
  if(stack.includes(key))throw Error('Cyclic fixture imports: '+[...stack,key].join(' → '))
  const path=paths[key],source=sources[path]
  if(key!=='tanstack'&&typeof source!=='string')throw Error('Missing module '+path)
  const lines=source?.trim().split('\n')||[]
  const directive=/^['"]use client['"];?$/.test(lines[0])
  if(client&&lines.some(line=>/^import ['"]server-only/.test(line)))throw Error('Client path reached '+path)
  const realm=client||directive?'client':'server'
  const node=nodes[key]??={path,imports:[],realm,directive,entry:false}
  if(directive&&!client)node.entry=true
  if(node.realm!==realm)node.realm='both'
  for(const line of lines){
   if(!/^import\b/.test(line))continue
   const specifier=line.match(/^import (?:.+ from )?['"]([^'"]+)['"];?$/)?.[1]
   if(!specifier)throw Error('Expected a single-line import in '+path)
   if(['react','server-only'].includes(specifier))continue
   const resolved=specifier.startsWith('.')?posix.join(posix.dirname(path),specifier):specifier
   const next=Object.keys(paths).find(name=>[resolved,resolved+'.js',resolved+'.jsx'].includes(paths[name]))
   if(!next)throw Error('Unmapped lab import '+specifier+' in '+path)
   if(!node.imports.includes(next))node.imports.push(next)
   visit(next,realm==='client',[...stack,key])
  }
 }
 visit('page',false)
 return nodes
}

export async function sourceGraphs(){
 const paths=new Set(Object.values(files).filter(path=>path!==files.tanstack))
 for(const id of variants){
  paths.add('app/boundary/'+id+'/page.jsx')
  if(id!=='picker'&&id!=='picker-context')paths.add(parts+(id==='registry'?'registry-client':id)+'.jsx')
 }
 const sources=Object.fromEntries(await Promise.all([...paths].map(async path=>[path,await readFile(path,'utf8')])))
 const graphs=Object.fromEntries(variants.map(id=>[id,traceGraph(id,sources)]))
 // Show only the imports of shared infrastructure modules in the teaching UI.
 for(const path of [files.load,files.contract])sources[path]=sources[path].split('\n').filter(line=>/^import /.test(line)).join('\n')
 return {graphs,sources}
}
