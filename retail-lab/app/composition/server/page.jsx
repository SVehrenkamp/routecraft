import 'server-only'
import Registry from '../_parts/registry'
import Render from '../_parts/render'

export default function Page({searchParams}){
 return <Render searchParams={searchParams} Registry={Registry} owner="server"/>
}
