import test from 'node:test'
import assert from 'node:assert/strict'
import { workshopRuntime } from './workshop-runtime.mjs'

const receipt = () => ({
 format:'routecraft-migration-evidence-1',suiteVersion:1,implementation:'workspace',
 missionId:'retire-get-initial-props',completedAt:'2026-12-16T12:00:00.000Z',sourceDigest:'a'.repeat(64),
 checks:['cookie-policy','visitor-authority','request-reuse'].map(id=>({id,passed:true}))
})

test('a successful workspace run unlocks the executable request-context lab',()=>{
 const run=workshopRuntime()
 const result=run(`solveLab(missions[8],{v:[],evidence:${JSON.stringify(receipt())}})`)
 assert.equal(result.ok,true)
})

for(const [name,change] of [
 ['reference run',value=>value.implementation='reference'],
 ['different mission',value=>value.missionId='configuration-registry'],
 ['failed check',value=>value.checks[0].passed=false],
 ['missing check',value=>value.checks.pop()],
 ['duplicate check',value=>value.checks[1].id=value.checks[0].id],
 ['old suite',value=>value.suiteVersion=0],
 ['missing source snapshot',value=>delete value.sourceDigest]
])test('executable lab rejects evidence from a '+name,()=>{
 const value=receipt();change(value)
 const run=workshopRuntime()
 assert.equal(run(`solveLab(missions[8],{v:[],passed:true,evidence:${JSON.stringify(value)}}).ok`),false)
})

test('a legacy preflight pass cannot bypass a newly attempted executable lab',()=>{
 const run=workshopRuntime(JSON.stringify({done:8,labs:{8:{v:[0,0,0],passed:true}}}))
 assert.equal(run('labComplete(missions[8])'),false)
})

test('verified evidence survives a backup round trip without retaining extra imported data',()=>{
 const value={...receipt(),rawVisitorId:'discard-this'}
 const run=workshopRuntime()
 run(`S.labs['retire-get-initial-props']={v:[],passed:true,evidence:${JSON.stringify(value)}};S=validateBackup(Progress.backup(S))`)
 assert.equal(run('labComplete(missions[8])'),true)
 assert.equal(run("'rawVisitorId' in S.labs['retire-get-initial-props'].evidence"),false)
 assert.equal(run("S.labs['retire-get-initial-props'].evidence.sourceDigest"),'a'.repeat(64))
})
