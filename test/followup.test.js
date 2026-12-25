import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { curves, crossover, paired, series, endpoints, sharedCentral } from '../src/crossover.js'
import { build, run, blockTemp } from '../src/fibre.js'

const load = file => JSON.parse(readFileSync(new URL('../results/'+file+'.json',import.meta.url)))
const original = load('study'), extra = load('extension')

test('import exposes the sampler without running the study or writing to results', () => {
  // Work in test/, which has no results directory, even on regression.
  const child = spawnSync(process.execPath, ['--preserve-symlinks','--preserve-symlinks-main',
    '--input-type=module','-e', "import {draw} from '../bench/study.mjs'; console.log(JSON.stringify(draw(0)))", 'importer','1'],
    {cwd:new URL('.',import.meta.url),timeout:5000,encoding:'utf8'})
  assert.equal(child.status,0,child.stderr)
  assert.deepEqual(JSON.parse(child.stdout),original.rows[0].p)
})

test('follow-up uses the same original cases and shows all five distributions', () => {
  assert.equal(extra.rows.length,40)
  assert.equal(extra.seed,original.seed)
  assert.equal(extra.target,original.target)
  assert.deepEqual(extra.lengths,[5,8,10,12,15,20,25,30])
  for (const row of extra.rows) {
    assert.deepEqual(row.cases.map(c=>c.bare),extra.lengths)
    for (const c of original.rows[row.i].cases) assert.deepEqual(row.cases.find(v=>v.bare===c.bare),c)
  }
  const points = curves(extra)
  assert.deepEqual(crossover(points),[10,12])
  assert.equal(Object.keys(series).length,5)
  for (const p of points) for (const key of Object.keys(series)) {
    const {low,median,high,bounded} = p[key]
    assert.ok(low<=median && median<=high && bounded<=p.count)
  }
})

test('switch counts require a match and a strict win at both lengths', () => {
  const expected = {original:[29,29],thin:[9,14],sodium:[31,38],consecutive:[2,2],seal:[32,33],shield:[32,33],both:[34,35]}
  for (const [name,result] of Object.entries(expected)) {
    const {flips,n} = paired(extra.rows,name==='original' ? null : name)
    assert.deepEqual([flips,n],result,name)
  }
  const row = structuredClone(extra.rows.find(r=>paired([r]).flips))
  row.cases[0].cover.where='above'
  assert.equal(paired([row]).flips,0)
  row.cases[0].myelin=null
  assert.equal(paired([row]).n,0)
})

test('structural changes affect the simulated fibre independently', () => {
  const opts = {myelin:.02,bare:10,temp:37}
  const {thin, sodium, consecutive, seal, shield, both} = extra.variants
  const damaged = build({...opts,...consecutive}).c.filter(q=>q.bare)
  assert.deepEqual([...new Set(damaged.map(q=>q.inter))],[10,11])
  assert.ok(Math.abs(build({...opts,...thin}).length-4001)<1e-8)
  const peak = change=>run({...opts,...change}).peak[11]
  assert.equal(new Set([{},sodium,seal,shield,both].map(peak)).size,5)
  assert.equal(peak({bare:0}),peak({...both,bare:0}))
})

test('blockade direction uses individual baselines, reports exclusions and repeats on the finer grid', () => {
  const {grids,byLength} = load('blockade')
  for (const [i,entry] of byLength.entries()) {
    const cases = original.rows.map(r=>r.cases[i]).filter(c=>c.myelin!==null)
    assert.equal(entry.positive,cases.filter(c=>c.kv1.gain-c.base.gain>.02).length)
    assert.equal(entry.total,cases.length)
    assert.equal(entry.excluded,original.draws-cases.length)
    assert.equal(entry.agreesWithDirection,entry.positive>entry.total/2)
  }
  assert.deepEqual(grids.map(g=>g.split),[6,12])
  for (const grid of grids) for (const c of grid.cases) {
    assert.ok(c.shift>.02 && Math.abs(c.blocked-c.baseline-c.shift)<.002)
  }
  const differences = load('checks').accuracy.map(c=>+(c.published-c.used).toFixed(2))
  assert.deepEqual([Math.min(...differences),Math.max(...differences)],[2.19,4.46])
})

test('paired analyses keep the same draws, with exclusions for every unmatched endpoint', () => {
  const data = load('general')
  assert.deepEqual(paired(original.rows), {n:204,short:202,long:201,flips:201})
  assert.deepEqual(endpoints(data).map(x=>[x.name,x.from,x.to,x.n,x.excluded,x.flips]),[
    ['limbTwo',2,20,19,41,19],
    ['central',2,30,24,36,12],
    ['centralTwo',2,30,40,20,40]
  ])
  assert.deepEqual(sharedCentral(data),{n:7,single:0,double:7})
  assert.equal(new Set(data.rows.map(r=>r.i)).size,data.draws)
  for (const r of data.rows) for (const [name,{lengths}] of Object.entries(data.settings)) {
    assert.deepEqual(r.cases[name].map(c=>c.bare),lengths)
  }
})

test('one and two damaged stretches in the thin geometry reproduce a saved matched draw', () => {
  const study = load('general')
  const row = study.rows.find(r=>['central','centralTwo'].every(key=>r.cases[key].at(-1).myelin!=null))
  for (const [name,count] of [['central',1],['centralTwo',2]]) {
    const c = row.cases[name].at(-1)
    const change = study.settings[name].change
    const opts = {...original.rows[row.i].p,...change,bare:c.bare,myelin:c.myelin}
    const model = build(opts)
    assert.equal(model.p.fibre,'central')
    const hit = model.c.filter(x=>x.bare)
    assert.deepEqual([...new Set(hit.map(x=>x.inter))],count===1 ? [10] : [10,11])
    assert.ok(Math.abs(hit.reduce((total,x)=>total+x.L,0)-count*2*c.bare)<1e-8)
    for (const [key,repair] of Object.entries({base:{},cover:{bare:0},layers:{myelin:1}})) {
      const b = blockTemp({...opts,...repair},30,60,.02)
      assert.equal(b.where,c[key].where)
      assert.equal(+(b.t-study.target).toFixed(3),c[key].gain)
    }
  }
})
