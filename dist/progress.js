'use strict'

// Frozen migration map for the original export. Never reorder this list.
const Progress = (() => {
 const legacyIds = Object.freeze([
  'pages-to-app','segments-and-state','navigation-prefetch','quick-views',
  'html-rsc-hydration','client-boundary','data-access','server-writes',
  'retire-get-initial-props','configuration-registry','retire-react-query','retire-product-context',
  'page-data-methods','catalog-static-paths','stream-critical-path','failure-recovery',
  'cache-layers','cache-components','cache-invalidation','cdn-delivery',
  'metadata-canonicals','bot-rendering','product-variants','crawl-surface',
  'shopper-performance','migration-instrumentation','canary-rollback','architecture-review'
 ])
 const positions = ['Pilot one route family','Hold for more evidence','Expand a proven pilot','Design a new storefront']
 const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
 const validId = value => typeof value === 'string' && /^[a-z][a-z0-9-]{0,99}$/.test(value)
 const empty = () => ({completed:[],started:false,step:0,resumeId:null,stars:[],notes:{},sound:false,motion:true,answers:{},attempts:{},record:{},labs:{},summit:{}})

 function normalize(input, ids, legacy) {
  const state = empty()
  let recovered = false
  const bad = () => { recovered = true }
  const text = (value, max) => {
   if (typeof value !== 'string') { bad(); return null }
   if (value.length > max) bad()
   return value.slice(0, max)
  }
  const array = value => {
   if (value === undefined) return []
   if (!Array.isArray(value)) { bad(); return [] }
   if (value.length > 500) bad()
   return value.slice(0, 500)
  }
  const idFor = value => legacy
   ? Number.isInteger(value) && value >= 0 ? legacyIds[value] : undefined
   : validId(value) ? value : undefined
  const idList = value => [...new Set(array(value).flatMap(value => {
   const id = idFor(value)
   if (!id) { bad(); return [] }
   return [id]
  }))]
  function map(value, project) {
   if (value === undefined) return {}
   if (!object(value)) { bad(); return {} }
   const entries = Object.entries(value)
   if (entries.length > 500) bad()
   return Object.fromEntries(entries.slice(0, 500).flatMap(([key, value]) => {
    const id = legacy ? /^(0|[1-9]\d*)$/.test(key) && idFor(Number(key)) : idFor(key)
    if (!id) { bad(); return [] }
    const clean = project(value,id)
    return clean === null ? [] : [[id, clean]]
   }))
  }
  const boolean = (value, fallback) => {
   if (value === undefined) return fallback
   if (typeof value !== 'boolean') { bad(); return fallback }
   return value
  }
  const integer = (value, min, max, fallback = 0) => {
   if (value === undefined) return fallback
   if (!Number.isInteger(value)) { bad(); return fallback }
   if (value < min || value > max) bad()
   return Math.max(min, Math.min(value, max))
  }
  let previousResume = input.resumeId
  if (legacy) {
   const count = integer(input.done, 0, legacyIds.length)
   state.completed = legacyIds.slice(0, count)
   previousResume = legacyIds[count]
  } else state.completed = idList(input.completed)
  state.started = boolean(input.started, false)
  state.sound = boolean(input.sound, false)
  state.motion = boolean(input.motion, true)
  state.stars = idList(input.stars)
  state.notes = map(input.notes, value => text(value, 20000))
  state.answers = map(input.answers, value => boolean(value, false))
  state.attempts = map(input.attempts, value => integer(value, 0, 100000))
  state.labs = map(input.labs, (value,id) => {
   if (!object(value) || !Array.isArray(value.v)) { bad(); return null }
   const selections = list => array(list).slice(0, 20).filter(value => Number.isInteger(value) && value >= 0 && value < 20)
   const lab = {
    passed:boolean(value.passed, false),
    v:array(value.v).slice(0, 20).map(value => typeof value === 'string' ? text(value, 2000) : Number.isInteger(value) && value >= 0 && value < 20 ? value : null),
    seen:selections(value.seen), visits:selections(value.visits)
   }
   if(value.evidence!==undefined){
    try{lab.evidence=MigrationSequence.evidence(value.evidence,id)}catch{bad()}
   }
   if(MigrationSequence.get(id))lab.passed=MigrationSequence.passed(id,lab.evidence)
   return lab
  })
  if (input.record !== undefined && !object(input.record)) bad()
  if (object(input.record)) {
   for (const key of ['0','1','2','3']) {
    if (input.record[key] !== undefined) {
     const value = text(input.record[key], 8000)
     if (value !== null) state.record[key] = value
    }
   }
   if (Array.isArray(input.record.reviewed)) {
    state.record.reviewed = [0,1,2,3].map(i => input.record.reviewed[i] === true)
   }
   if (positions.includes(input.record.mode)) state.record.mode = input.record.mode
   else if (input.record.mode) bad()
  }
  state.summit = Summit.restore(input.summit,bad)
  const next = ids.find(id => !state.completed.includes(id))
  state.resumeId = next || null
  state.step = previousResume === next ? integer(input.step, 0, 3) : 0
  return {state, recovered}
 }

 function decode(value, ids, strict = true) {
  if (!object(value) || !object(value.state)) throw Error('Invalid progress backup')
  if (value.format === 'routecraft-1') {
   if (!Number.isInteger(value.state.done) || value.state.done < 0 || value.state.done > legacyIds.length) throw Error('Invalid legacy completion count')
   return normalize(value.state, ids, true)
  }
  if (value.format !== 'routecraft-2' || value.state.schemaVersion !== 2 || (strict && !Array.isArray(value.state.completed))) throw Error('Unsupported progress format')
  return normalize(value.state, ids, false)
 }

 function load(raw, ids, {legacy = false} = {}) {
  if (raw === null) return {state:empty(), recovered:false}
  try {
   const value = JSON.parse(raw)
   if (legacy) {
    if (!object(value)) throw Error('Invalid saved state')
    return normalize(value, ids, true)
   }
   return decode(value, ids, false)
  } catch {
   return {state:empty(), recovered:true}
  }
 }
 const backup = state => ({format:'routecraft-2', state:{...state, schemaVersion:2}})
 return Object.freeze({empty, load, backup, importBackup:(value, ids) => decode(value, ids).state})
})()
