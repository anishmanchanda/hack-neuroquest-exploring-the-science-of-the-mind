// Bostock, Sears & Sherratt (1981), doi:10.1113/jphysiol.1981.sp013666.
// Only the direction in a majority of fibres is documented here. Do not
// substitute a simulated magnitude or a drug-specific dose for a measurement.
import { readFileSync, writeFileSync } from 'node:fs'
import { blockTemp, DEFAULTS } from '../src/fibre.js'
const results = new URL('../results/', import.meta.url)
const { kv1 } = JSON.parse(readFileSync(new URL('checks.json', results)))
const study = JSON.parse(readFileSync(new URL('study.json', results)))
const round = t => +t.toFixed(3)
const observed = 'Block temperature rose in most demyelinated rat fibres.'
const majority = (positive, total) => ({positive, total, agreesWithDirection: positive > total/2})
const grids = [{split:DEFAULTS.split, dt:DEFAULTS.dt}, {split:12, dt:DEFAULTS.dt/2}].map(grid => {
  const cases = kv1.map(({myelin, bare}) => {
    const opts = {myelin, bare, ...grid}
    const a = blockTemp(opts), b = blockTemp({...opts, kv1:0})
    if (a.where !== 'inside' || b.where !== 'inside') throw Error('Ambiguous block temperature')
    return {myelin, bare, baseline:round(a.t), blocked:round(b.t), shift:round(b.t-a.t)}
  })
  return { ...grid, cases, ...majority(cases.filter(c => c.shift > .02).length, cases.length) }
})
const byLength = study.summary.map(({bare}, i) => {
  const matched = study.rows.map(r => r.cases[i]).filter(c => c.myelin !== null)
  const deltas = matched.filter(c => c.base.where === 'inside' && c.kv1.where === 'inside')
    .map(c => round(c.kv1.gain - c.base.gain))
  return { bare, excluded:study.draws-deltas.length, ...majority(deltas.filter(x => x > .02).length, deltas.length) }
})
const report = {observed, criterion:'More than half rise by more than the 0.02 °C search tolerance', grids, byLength}
writeFileSync(new URL('blockade.json', results), JSON.stringify(report,null,2)+'\n')
console.log(report)
