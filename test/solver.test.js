import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { examples, speedSummary } from '../src/text.js'
import { outcome, blockTemp, blockSearch, speed, DEFAULTS } from '../src/fibre.js'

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
  for (const [name,bare] of [['On the edge',10],['Thin myelin',0],['Barely pulled back',5],['Pulled back a lot',30]]) {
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
test('the settings behind every result meet the 10% speed mark, and the quoted gap is theirs', () => {
  const read = f => readFileSync(new URL('../'+f,import.meta.url),'utf8')
  const checks = JSON.parse(read('results/checks.json')), used = {dt:DEFAULTS.dt,split:DEFAULTS.split}
  assert.deepEqual(checks.settings,used)
  for (const file of ['study','extension','general']) {
    const {dt,split} = JSON.parse(read('results/'+file+'.json'))
    assert.deepEqual({dt,split},used,file)
  }
  // m/s at 36 °C, from another implementation of the same model (see DISCLOSURES.md)
  const gaps = checks.speeds.map(({fibre,other}) => Math.abs(speed({fibre,temp:36})/other-1)*100)
  assert.equal(gaps.length,9)
  const worst = Math.max(...gaps)
  assert.ok(worst < 10, 'worst gap '+worst)
  assert.ok(Math.abs(worst-checks.worstSpeedGapPercent.used) < .02)
  const quote = 'at most '+worst.toFixed(1)+'% slower'
  for (const file of ['README.md','SUBMISSION.md']) assert.ok(read(file).includes(quote),file+' must say "'+quote+'"')
  assert.ok(speedSummary(checks,DEFAULTS).includes(quote))
  assert.match(speedSummary(checks,{...DEFAULTS,dt:.005}), /different solver settings/)
  const oldGaps = checks.speeds.map(({fibre,other}) => (1-speed({fibre,temp:36,dt:.005})/other)*100)
  assert.ok(Math.min(...oldGaps)>10)
  assert.equal(Math.max(...oldGaps).toFixed(1),checks.worstSpeedGapPercent.used5us.toFixed(1))
})

test('external magnitudes compare live healthy-fibre speeds against the stated literature values', () => {
  const read = f => readFileSync(new URL('../'+f,import.meta.url),'utf8')
  const {external:{temperature:t,diameter:d},speeds} = JSON.parse(read('results/checks.json'))
  function compare(saved,model,ref) {
    assert.equal(saved.model,+model.toFixed(2))
    assert.equal(saved.reference,ref)
    assert.equal(saved.difference,+(model-ref).toFixed(2))
    assert.equal(saved.percent,+(100*(model/ref-1)).toFixed(2))
  }
  assert.deepEqual([t.low,t.high,t.fibre],[29,37,DEFAULTS.fibre])
  compare(t,(speed({temp:t.high})-speed({temp:t.low}))/(t.high-t.low),1.5)
  assert.equal(d.temp,37)
  assert.equal(d.factor,6)
  assert.deepEqual(d.cases.map(c=>c.fibre),speeds.map(c=>c.fibre))
  for (const entry of d.cases) {
    compare(entry,speed({fibre:entry.fibre,temp:d.temp}),+(entry.fibre*d.factor).toFixed(2))
  }
  for (const file of ['README.md','SUBMISSION.md']) {
    const text = read(file)
    for (const value of [t.model+' m/s',t.reference+' m/s',Math.abs(t.percent).toFixed(1)+'% lower'])
      assert.ok(text.includes(value),file+' must report '+value)
  }
})
