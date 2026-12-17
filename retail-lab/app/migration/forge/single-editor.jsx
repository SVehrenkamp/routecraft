import { useCallback,useEffect,useRef,useState } from 'react'
import { limit } from '../../../lib/forge/exercise.mjs'
import Editor from './editor'
import { useAnalysis } from './use-analysis'

export function useSingleDraft(initial,exercise,starter,storageKey,file='page.tsx'){
 const [draft,setDraft]=useState(null)
 const [status,setStatus]=useState(''),[note,setNote]=useState('')
 const [showStore,setStore]=useState(false)
 const [hint,setHint]=useState(0)
 const editor=useRef(null)
 const {result,pending,issue,change}=useAnalysis(initial,exercise)
 const paused=!!issue||pending
 useEffect(()=>{
  let value=starter
  try{
   const saved=localStorage.getItem(storageKey)
   if(saved!==null&&saved.length<=limit){value=saved;setStatus('Draft restored')}
  }catch{setStatus('Storage unavailable')}
  setDraft(value)
  if(value!==starter)change(value)
 },[change,storageKey,starter])
 const edit=useCallback(source=>{
  setNote('')
  try{localStorage.setItem(storageKey,source);setStatus('Saved locally')}
  catch{setStatus('Storage unavailable')}
  change(source)
 },[change,storageKey])
 const oversize=useCallback(()=>setNote('Edit too large. Limit '+limit+' characters.'),[])
 function replace(source){
  setStore(false)
  setHint(0)
  editor.current.replace(source)
  setNote('Replaced '+file+'. Undo in the editor to restore your draft.')
 }
 function jump(line){
  setStore(false)
  requestAnimationFrame(()=>editor.current?.jump(line))
 }
 return {result,paused,issue,pending,draft,editor,edit,oversize,note,status,showStore,setStore,hint,setHint,replace,jump,starter,file}
}

export function SingleEditor({workspace,contract,reason}){
 const {draft,editor,edit,oversize,note,status,showStore,setStore,replace,jump,starter,file,issue,pending}=workspace
 return (
   <div className="fg-source">
    <div className="fg-tabs">
     <button aria-pressed={!showStore} onClick={()=>setStore(false)}><i>TS</i> {file}</button>
     <button aria-pressed={showStore} onClick={()=>setStore(true)}>store.tsx</button>
     <button disabled={draft===null} onClick={()=>replace(starter)}>↺ Reset</button>
    </div>
    <div className="fg-code" hidden={showStore}>
     {draft===null?<pre>{starter}</pre>:<Editor file={file} initial={draft} ref={editor} change={edit} oversize={oversize} issue={issue}/>}
    </div>
    <div className="fg-code" hidden={!showStore}>
     {showStore&&<Editor initial={contract} readOnly/>}
    </div>
    <div className="fg-status"><span>{showStore?'Fixture · read only':pending?'Parsing…':issue?'Check '+file:'● Live analysis'}</span>
     <span>{status||(file.endsWith('.ts')?'TS':'TSX')+' · local draft'}</span>
    </div>
    {note&&<div className="fg-note" role="status">{note}</div>}
    {issue?<button className="fg-problem" onClick={()=>jump(issue.line)}>Line {issue.line} · {issue.error}</button>:
     <p className="fg-reason">{reason}</p>}
   </div>
 )
}
