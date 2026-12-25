// Does the switch hold in a central-sized fibre and with two damaged stretches? Rules: docs/STUDY.md.
import { isMainThread, Worker, parentPort, workerData } from 'node:worker_threads'
import { writeFileSync } from 'node:fs'
import { one } from './study.mjs'
import { DEFAULTS } from '../src/fibre.js'

const draws = 60
const central = { fibre: 'central', pulse: 1 }
const settings = {
  limbTwo: { change: { damagedCount: 2 }, lengths: [2, 5, 8, 10, 12, 15, 20] },
  central: { change: central, lengths: [2, 5, 10, 15, 20, 30] },
  centralTwo: { change: { ...central, damagedCount: 2 }, lengths: [2, 5, 10, 15, 20, 30] }
}
if (isMainThread) {
  const rows = [], W = +(process.env.WORKERS || 4)
  await Promise.all(Array.from({ length: W }, (_, start) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { start, W } })
    worker.on('message', row => rows.push(row))
    worker.on('error', reject)
    worker.on('exit', code => code ? reject(Error('Worker failed')) : resolve())
  })))
  if (rows.length !== draws) throw Error('Missing draws')
  rows.sort((a, b) => a.i - b.i)
  writeFileSync(new URL('../results/general.json', import.meta.url), JSON.stringify({ draws, target: 37.5, dt: DEFAULTS.dt, split: DEFAULTS.split, settings, rows }) + '\n')
} else for (let i = workerData.start; i < draws; i += workerData.W)
  parentPort.postMessage({ i, cases: Object.fromEntries(Object.entries(settings).map(([k, { change, lengths }]) => [k, one(i, lengths, change, false).cases])) })
