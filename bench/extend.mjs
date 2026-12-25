// Exploratory follow-up. Keep the original three-length study unchanged.
import { isMainThread, Worker, parentPort, workerData } from 'node:worker_threads'
import { readFileSync, writeFileSync } from 'node:fs'
import { one, draw } from './study.mjs'
import { DEFAULTS } from '../src/fibre.js'

const draws = 40
const lengths = [5, 8, 10, 12, 15, 20, 25, 30]
const variants = {
  thin: { fibre: 2, pulse: 1 },
  sodium: { naBare: .03 },
  consecutive: { damagedCount: 2 },
  seal: { sealResistance: 100 },
  shield: { bareKv1Scale: 0 },
  both: { sealResistance: 100, bareKv1Scale: 0 }
}
const study = JSON.parse(readFileSync(new URL('../results/study.json', import.meta.url)))
function simulate(i) {
  const original = study.rows[i]
  if (original.i !== i || JSON.stringify(original.p) !== JSON.stringify(draw(i))) throw Error('Draw mismatch')
  const extra = one(i, lengths.filter(b => !study.summary.some(s => s.bare === b)))
  const cases = [...original.cases, ...extra.cases].sort((a,b) => a.bare - b.bare)
  const tests = {}
  for (const [name, changes] of Object.entries(variants)) tests[name] = one(i, [5, 30], changes, false).cases
  return { i, cases, tests }
}
if (isMainThread) {
  const rows = []
  const workers = +(process.env.WORKERS || 4)
  await Promise.all(Array.from({length:workers}, (_, start) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), {workerData:{start,workers}})
    worker.on('message', row => {
      rows.push(row)
      console.log(rows.length, 'of', draws)
    })
    worker.on('error', reject)
    worker.on('exit', code => code ? reject(Error('Worker failed')) : resolve())
  })))
  if (rows.length !== draws) throw Error('Missing draws')
  rows.sort((a,b) => a.i - b.i)
  const result = { draws, seed:study.seed, target:study.target, dt:DEFAULTS.dt, split:DEFAULTS.split, lengths, variants, rows }
  writeFileSync(new URL('../results/extension.json',import.meta.url), JSON.stringify(result)+'\n')
} else {
  for (let i = workerData.start; i < draws; i += workerData.workers) parentPort.postMessage(simulate(i))
}
