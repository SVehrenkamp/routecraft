import { options,baseline,target,variants } from '../migration/imports.mjs'
import { limit } from './exercise.mjs'

export const queryKey='routecraft.forge.query.v1'
export const steps=[
 {id:baseline,label:'Starter',hint:'The server prefetches Atlas. PageQuery hydrates a browser cache and forces one snapshot request on mount.'},
 {id:'registry-context',label:'Server load',hint:"Replace prefetch with const model = await load('atlas'). Pass model to Entry. In entry.tsx accept { model } and remove PageQuery, its import and the render callback."},
 {id:'registry',label:'Direct props',hint:'Remove ProductProvider and ContextBuy. Import BuyPanel and give it sku={model.sku} and sizes={model.sizes} in the purchase slot.'},
 {id:target,label:'Picker only',hint:'Move Registry and its purchase slot into the server page. Drop the Entry import. BuyPanel already owns size state and declares its own client boundary.'}
]
export const objectives=['Retire query hydration','Remove ProductContext','Render blocks on the server']

export function validDraft(value){
 return ['page','entry'].every(file=>typeof value?.[file]==='string'&&value[file].length<=limit)
}

// Short import aliases represent the same components as the eight /boundary fixtures.
export function queryFiles(id){
 if(!variants.includes(id))throw Error('Unknown exercise variant')
 const {registry,query,context}=options(id)
 const usesEntry=registry||query
 const input=query?'state':'model'
 const props=context?'ContextBuy':'BuyPanel sku={model.sku} sizes={model.sizes}'
 const picker='<'+props+' />'
 const imports=context?"import { ProductProvider, ContextBuy } from './context'":"import BuyPanel from './buy-panel'"
 const blocks="import Registry from './registry'"
 const pageImports=[
  query?"import { prefetch } from './prefetch'":"import { load } from './load'",
  usesEntry?"import Entry from './entry'":imports,
  !registry&&blocks
 ]
 const read=query?'const '+(registry?'{ state }':'{ model, state }')+' = await prefetch()':"const model = await load('atlas')"
 const slot=usesEntry?'<Entry '+input+'={'+input+'} />':context?
  '<ProductProvider model={model}>\n          <ContextBuy />\n        </ProductProvider>':picker
 const render=registry?slot:'(\n    <Registry\n      model={model}\n      purchase={\n        '+slot+'\n      }\n    />\n  )'
 const page=pageImports.filter(Boolean).join('\n')+'\n\nexport default async function Page() {\n  '+read+'\n  return '+render+'\n}'
 if(!usesEntry)return {page,entry:'// Entry is disconnected. The page now imports\n// the purchase controls directly.'}
 const entryImports=[query&&"import PageQuery from './query'",registry&&blocks,imports]
 let tree=registry?['<Registry','  model={model}','  purchase={'+picker+'}','/>']:[picker]
 if(context)tree=['<ProductProvider model={model}>',...tree.map(line=>'  '+line),'</ProductProvider>']
 if(query)tree=['<PageQuery state={state}>','  {model => (',...tree.map(line=>'    '+line),'  )}','</PageQuery>']
 const entry="'use client'\n"+entryImports.filter(Boolean).join('\n')+'\n\nexport default function Entry({ '+input+' }) {\n  return (\n'+tree.map(line=>'    '+line).join('\n')+'\n  )\n}'
 return {page,entry}
}

export function explainQuery({query,registry,context}){
 if(query)return registry?
  'The query observer refreshes Atlas on mount. Replace both the server prefetch and the client observer to remove that request.':
  'Only the purchase slot refreshes. Its model can drift from the server-rendered price. Remove the observer to share one snapshot.'
 if(context)return 'The mount refresh is gone. ProductContext still sends a full model to a control that only needs SKU and sizes.'
 if(registry)return 'BuyPanel receives narrow props, but its parent still imports the registry and product copy into the browser.'
 return 'Only BuyPanel needs client code. The server owns the snapshot. Plan an explicit refresh after store changes and revalidate price and inventory at cart time.'
}
