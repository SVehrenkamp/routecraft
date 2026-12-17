import test from 'node:test'
import assert from 'node:assert/strict'
import { workshopRuntime } from './workshop-runtime.mjs'

test('all 28 case studies require both decisions and explain every alternative', () => {
  const run = workshopRuntime()
  const bank = JSON.parse(run('JSON.stringify(Checkpoints)'))
  const ids = JSON.parse(run('JSON.stringify(missionIds)'))
  assert.deepEqual(Object.keys(bank).sort(), [...ids].sort())
  const prompts = new Set(), feedback = new Set()
  const positions = [0, 0, 0]
  let longest = 0, shortest = 0
  for (const id of ids) {
    const { situation, questions } = bank[id]
    assert.ok(situation.trim(), id)
    assert.equal(questions.length, 2)
    for (const { prompt, choices, answer } of questions) {
      assert.ok(prompt.endsWith('?'), prompt)
      prompts.add(prompt)
      assert.equal(choices.length, 3)
      assert.equal(new Set(choices.map(([label]) => label)).size, 3)
      for (const [label, why] of choices) {
        assert.ok(label.trim() && why.trim(), prompt)
        feedback.add(why)
      }
      positions[answer]++
      const sizes = choices.map(([label]) => label.length)
      if (sizes.every((n, i) => i === answer || n < sizes[answer])) longest++
      if (sizes.every((n, i) => i === answer || n > sizes[answer])) shortest++
    }
    const grade = run('picks => gradeDecisions(Checkpoints[' + JSON.stringify(id) + '].questions, picks)')
    const key = questions.map(q => q.answer)
    assert.equal(grade([key[0]]).every(Boolean), false)
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      assert.deepEqual([...grade([a, b])], [a === key[0], b === key[1]], id)
    }
  }
  assert.equal(prompts.size, 56)
  assert.equal(feedback.size, 168)
  // Guard against a layout or length shortcut becoming a winning strategy.
  assert.ok(positions.every(n => n >= 14 && n <= 23), positions)
  assert.ok(longest < 28 && shortest < 28, JSON.stringify({ longest, shortest }))
})
