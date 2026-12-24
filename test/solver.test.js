import test from 'node:test'
import assert from 'node:assert/strict'
import { examples } from '../src/text.js'
import { outcome, blockTemp } from '../src/fibre.js'

const edge = examples['On the edge']
test('healthy and edge signals', () => {
  for (const temp of [20,37,42]) assert.equal(outcome({...examples.Healthy,temp}), 'passed')
  assert.equal(outcome({...edge,temp:37}), 'passed')
  assert.equal(outcome({...edge,temp:37.8}), 'lost')
})
function block(opts) {
  const b = blockTemp(opts, 30, 45, .005)
  assert.equal(b.where, 'inside')
  return b.t
}
test('calibrated examples, layer loss and Kv1', () => {
  for (const [name,bare] of [['On the edge',10],['Thin myelin',0],['Uncovered ends',30]]) {
    const o = examples[name]
    assert.equal(o.bare,bare)
    const t = block(o)
    assert.ok(o === edge ? t >= 37.3 && t <= 37.5 : t >= 37 && t <= 38.5)
    const change = block({...o,kv1:0}) - t
    assert.ok(bare ? change > 0 : Math.abs(change) < .05)
    if (o === edge) assert.ok(block({...o,myelin:o.myelin*.9}) < t)
  }
})
