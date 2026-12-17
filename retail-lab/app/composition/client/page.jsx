import Registry from '../_parts/client-registry'
import Render from '../_parts/render'

export default function Page({searchParams}){
 return <Render searchParams={searchParams} Registry={Registry} owner="client"/>
}
