import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { flip, general, paired, curves, crossover } from '../src/crossover.js'

const root = new URL('../',import.meta.url)
const read = f => readFileSync(new URL(f,root),'utf8')
const json = f => JSON.parse(read('results/'+f+'.json'))

test('every local link and anchor on the page leads somewhere, with relative paths for static hosting', () => {
  const html = read('index.html')
  const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1])
  const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]))
  for (const link of links) {
    if (/^(https:|data:)/.test(link)) continue
    if (link[0]==='#') assert.ok(ids.has(link.slice(1)),link)
    else { assert.notEqual(link[0],'/'); assert.ok(existsSync(new URL(link,root)),link) }
  }
  for (const m of read('src/app.js').matchAll(/\$\('#([\w-]+)'\)/g)) assert.ok(ids.has(m[1]),m[1])
})

test('the flip on the cards is the saved result of claim C', () => {
  const study = json('study')
  flip(study).forEach((f,i) => {
    const s = study.summary[i]
    assert.equal(f.n,s.reachable)
    assert.ok(Math.abs(f.layers-s.claims.C_layersBeatCover) < .001)
    assert.ok(f.layers+f.cover <= 1)
  })
})

test('small samples get no verdict, and a flip needs both ends in order', () => {
  const at = (layers,cover) => ({myelin:.1,base:{where:'inside',gain:0},layers:{where:'inside',gain:layers},cover:{where:'inside',gain:cover}})
  const make = (n,...pairs) => general({settings:{x:{lengths:pairs.map((_,i)=>i)}},rows:Array.from({length:n},()=>({cases:{x:pairs.map(p=>at(...p))}}))}).x
  assert.equal(make(20,[2,1],[1,2]).switches,true)
  assert.equal(make(20,[1,2],[2,1]).switches,false)
  assert.equal(make(19,[2,1],[1,2]).switches,false)
  assert.equal(make(19,[2,1]).cells[0].verdict,'too few')
})

test('README and submission tables match the saved study', () => {
  const {summary} = json('study'), pct = k => summary.map(s => Math.round(100*s.claims[k])+'%').join(' | ')
  const median = k => summary.map(s => (k==='cover' && s.gains[k].atLeast > s.reachable/2 ? 'at least ' : '')+s.gains[k].median.toFixed(1)+' °C').join(' | ')
  const lines = [pct('C_layersBeatCover'),pct('B_coverBeatsKv1'),pct('A_doubleBeatsKv1'),pct('D_kv1AtLeast1'),
    ...['layers','double','cover','sodium','kv1'].map(median),summary.map(s=>s.reachable).join(' | ')]
  for (const file of ['README.md','SUBMISSION.md']) for (const line of lines) assert.ok(read(file).includes('| '+line+' |'),file+': '+line)
})

test('README quotes the follow-ups as saved', () => {
  const text = read('README.md'), extra = json('extension'), other = general(json('general'))
  assert.ok(text.includes('between '+crossover(curves(extra)).join(' and ')+' µm'))
  for (const k of [null,...Object.keys(extra.variants)]) { const p = paired(extra.rows,k); assert.ok(text.includes(p.flips+'/'+p.n),k+' '+p.flips+'/'+p.n) }
  for (const [k,{cells}] of Object.entries(other)) {
    const row = cells.map(c => c.bare+' µm: '+(c.verdict==='too few' ? 'too few' : Math.round(100*c.share)+'%')+' ('+c.n+')').join(', ')
    assert.ok(text.includes(row),k+': '+row)
  }
})

test('the thickness table is the saved result, and the flip needs almost no myelin', () => {
  const {cells,draws} = json('thickness')
  assert.equal(draws,100)
  for (const left of [.02,.05,.1,.2,.4]) {
    const row = cells.filter(c => c.left===left), line = '| '+Math.round(100*left)+'% | '+row.map(c => `Layers ${c.layers}, ends ${c.cover}`).join(' | ')+' |'
    for (const file of ['README.md','SUBMISSION.md']) assert.ok(read(file).includes(line),file+': '+line)
    assert.equal(row[0].layers>row[0].cover && row[2].cover>row[2].layers, left===.02)
    if (left>=.1) assert.ok(row.every(c => c.layers===0 && c.cover>=80) && row[0].lostAt42<=7)
  }
})

test('the like-for-like speed gap is quoted as saved', () => {
  const like = json('sodium').find(r => r.constant===20.4 && r.split===6)
  for (const file of ['README.md','SUBMISSION.md','src/app.js']) assert.ok(read(file).includes('up to '+(-like.low).toFixed(1)+'%'),file)
})
