'use strict'

// Shared by the standalone grader, Next workbench and generated workshop script.
const MigrationSequence = (() => {
 const stages = [
  {number:9,minutes:25,uid:'retire-get-initial-props',title:'Own one request snapshot',
   files:['context.mjs','request-context.js'],
   goal:'Validate cookie hints, separate attribution from the demo account, and share one snapshot between metadata and the page.',
   checks:[['cookie-policy','Preferred and session store hints stay distinct'],['visitor-authority','Visitor attribution does not grant account identity'],['request-reuse','One context snapshot is created in a matching render']]},
  {number:10,minutes:25,uid:'configuration-registry',title:'Project the page contract',
   files:['model.mjs'],
   goal:'Preserve configuration order while rejecting invalid purchase paths and keeping private diagnostic fields on the server.',
   checks:[['contract-rejection','Invalid required facts fail validation'],['projection','Known block order and optional compatibility survive'],['public-transfer','Internal fields stay out of HTML and serialized props']]},
  {number:11,minutes:30,uid:'retire-react-query',title:'Retire the browser snapshot',
   files:['product-view.jsx'],
   goal:'Replace the query/context renderer with a server registry and a keyed local size control. Verify mount, focus and SKU navigation.',
   checks:[['no-browser-query','Mount and focus do not call the page observer endpoint'],['selection-reset','A product change resets transient size state']]},
  {number:12,minutes:30,uid:'retire-product-context',title:'Move the fulfillment wait',
   files:['experience.jsx'],
   goal:'Stream independently available product facts, expose the coupled API ceiling, and keep private fulfillment states out of a global product provider.',
   checks:[['independent-stream','Product markup arrives before slow fulfillment'],['coupled-gate','A coupled page API still waits for location'],['delivery-failure','Timeout and service failure preserve the product'],['session-isolation','Different request contexts do not share fulfillment']]}
 ]
 const get = uid => stages.find(stage => stage.uid === uid)
 function evidence(value, uid) {
  const stage=get(uid)
  if(!stage || !value || value.format!=='routecraft-migration-evidence-1' || value.suiteVersion!==1 || value.implementation!=='workspace' || value.missionId!==uid) throw Error('Choose successful workspace evidence for this mission and suite version.')
  if(typeof value.sourceDigest!=='string' || !/^[a-f0-9]{64}$/.test(value.sourceDigest) || typeof value.completedAt!=='string' || value.completedAt.length>40 || !Number.isFinite(Date.parse(value.completedAt))) throw Error('Evidence is missing its source snapshot or completion date.')
  if(!Array.isArray(value.checks) || value.checks.length!==stage.checks.length || new Set(value.checks.map(check=>check?.id)).size!==stage.checks.length || !stage.checks.every(([id])=>value.checks.some(check=>check?.id===id && check.passed===true))) throw Error('Every required behavioral check must pass before importing evidence.')
  return {format:value.format,suiteVersion:1,implementation:'workspace',missionId:uid,completedAt:value.completedAt,sourceDigest:value.sourceDigest,checks:stage.checks.map(([id])=>({id,passed:true}))}
 }
 function passed(uid,value){try{evidence(value,uid);return true}catch{return false}}
 return Object.freeze({stages,get,evidence,passed})
})()
if(typeof module!=='undefined')module.exports=MigrationSequence
