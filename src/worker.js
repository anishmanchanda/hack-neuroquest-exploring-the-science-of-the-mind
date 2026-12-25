import { run, outcome, blockSearch, DEFAULTS } from './fibre.js'
import { repair } from './text.js'

let latest
const cache = new Map()
const wait = () => new Promise(resolve => setTimeout(resolve, 0))
function save(key, value) {
  if (cache.size >= 512) cache.delete(cache.keys().next().value)
  cache.set(key, value)
  return value
}

async function search(o, id) {
  const key = JSON.stringify(o)
  if (cache.has(key)) return cache.get(key)
  const steps = blockSearch()
  let step = steps.next()
  while (!step.done) {
    await wait()
    if (id !== latest) throw new Error('superseded')
    step = steps.next(outcome({ ...o, temp: step.value }))
  }
  return save(key, step.value)
}

self.onmessage = async ({ data: { id, base, active, temp, keys, signal } }) => {
  latest = id
  try {
    if (signal) await animate()
    for (const key of keys) {
      const block = await search(repair(base, key), id)
      if (latest !== id) return
      postMessage({ id, key, block })
    }
  } catch (error) {
    if (latest === id) postMessage({ id, error: error.message })
  }
  async function animate() {
    const opts = { ...repair(base, active), temp }
    const result = run(opts)
    const state = result.passed ? 'passed' : isNaN(result.arrive[8]) ? 'unstarted' : 'lost'
    await wait()
    if (latest !== id) return
    const stride = Math.ceil((result.t + .2) / DEFAULTS.dt / 150)
    const { frames, nodeAt, x } = run({ ...opts, tstop: stride * DEFAULTS.dt * 150 }, stride)
    postMessage({ id, frames, nodeAt, x, state })
  }
}
