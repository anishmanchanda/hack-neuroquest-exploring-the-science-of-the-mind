import test from 'node:test'
import assert from 'node:assert/strict'
import { examples } from '../src/text.js'
import { outcome, blockTemp, blockSearch, speed } from '../src/fibre.js'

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

test('search stops at the first loss, even if the signal comes back when hotter', () => {
  const find = f => { const s = blockSearch(20,60,.01); let q = s.next(); while (!q.done) q = s.next(f(q.value)); return q.value }
  const gap = find(t => t > 38.3 && t < 44 ? 'lost' : 'passed')
  assert.ok(gap.where === 'inside' && Math.abs(gap.t-38.3) < .01)
  assert.deepEqual(find(() => 'passed'), {t:60,where:'above'})
  assert.equal(find(() => 'lost').where, 'below')
  assert.equal(find(t => t > 50 ? 'unstarted' : 'passed').where, 'above')
})
test('speed grows with fibre size and stays near the reference', () => {
  // m/s at 36 °C, from another implementation of the same model (see DISCLOSURES.md); results/checks.json has all nine sizes
  for (const [fibre,ref] of [[5.7,23],[10,50.5],[16,84.3]]) {
    const v = speed({fibre,temp:36,split:1})
    assert.ok(Math.abs(v/ref-1) < .1, fibre+' um: '+v)
  }
})
