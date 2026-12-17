import 'server-only'
import Registry from '../_parts/registry'
import Render from '../_parts/render'
import ModelPicker from './model-picker'

function WideRegistry({model,slots}){
 return <Registry model={model} slots={slots} picker={<ModelPicker key={model.sku} model={model}/>}/>
}

export default function Page({searchParams}){
 return <Render searchParams={searchParams} Registry={WideRegistry} owner="server"/>
}
