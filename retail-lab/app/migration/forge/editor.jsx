'use client'
import { useEffect,useRef,useImperativeHandle } from 'react'
import { basicSetup } from 'codemirror'
import { isolateHistory } from '@codemirror/commands'
import { EditorState } from '@codemirror/state'
import { EditorView } from '@codemirror/view'
import { javascript } from '@codemirror/lang-javascript'
import { oneDark } from '@codemirror/theme-one-dark'
import { setDiagnostics } from '@codemirror/lint'
import { limit } from '../../../lib/forge/exercise.mjs'

export default function Editor({ref,initial,file='page.tsx',readOnly=false,change,oversize,issue}){
 const host=useRef(null),view=useRef(null)
 useEffect(()=>{
  const editor=new EditorView({
   parent:host.current,doc:initial,
   extensions:[
    basicSetup,oneDark,javascript({jsx:true,typescript:true}),EditorView.lineWrapping,
    EditorView.contentAttributes.of({'aria-label':readOnly?'store.tsx fixture contract':file+' code editor',spellcheck:'false'}),
    EditorState.readOnly.of(readOnly),EditorView.editable.of(!readOnly),
    EditorState.changeFilter.of(transaction=>{
     if(transaction.newDoc.length<=limit)return true
     queueMicrotask(oversize)
     return false
    }),
    EditorView.updateListener.of(update=>{
     if(update.docChanged)change(update.state.doc.toString())
    })
   ]
  })
  view.current=editor
  return ()=>editor.destroy()
 },[initial,file,readOnly,change,oversize])
 useImperativeHandle(ref,()=>({
  replace(source,focus=true){
   const editor=view.current
   editor.dispatch({annotations:isolateHistory.of('full'),changes:{from:0,to:editor.state.doc.length,insert:source},selection:{anchor:0},scrollIntoView:true})
   if(focus)editor.focus()
  },
  jump(number){
   const editor=view.current
   const line=editor.state.doc.line(Math.min(number,editor.state.doc.lines))
   editor.dispatch({selection:{anchor:line.from,head:line.to},scrollIntoView:true})
   editor.focus()
  }
 }))
 useEffect(()=>{
  const editor=view.current
  const doc=editor.state.doc
  const line=doc.line(Math.min(issue?.line||1,doc.lines))
  editor.dispatch(setDiagnostics(editor.state,issue?[{from:line.from,to:line.to,severity:'error',message:issue.error}]:[]))
 },[issue,initial])
 return <div className="fg-editor" ref={host}/>
}
