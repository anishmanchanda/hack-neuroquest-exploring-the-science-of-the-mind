export const examples = {
  'On the edge': { myelin: .0249, bare: 10 },
  Healthy: { myelin: 1, bare: 0 },
  'Thin myelin': { myelin: .0166, bare: 0 },
  'Uncovered ends': { myelin: .168, bare: 30 }
}

export const repairs = {
  layers: ['Restore all layers', 'Put all the myelin layers back.'],
  double: ['Double the layers', 'Double what remains, up to full thickness.'],
  cover: ['Cover the ends', 'Wrap the exposed membrane again.'],
  kv1: ['Block Kv1', 'Close every Kv1 potassium channel, the most any such drug could do.'],
  sodium: ['Add sodium channels', 'Give each node 25% more sodium channels.']
}

export function repair(o, key) {
  const changes = {
    layers: { myelin: 1 }, double: { myelin: Math.min(1, o.myelin * 2) },
    cover: { bare: 0 }, kv1: { kv1: 0 }, sodium: { naNode: (o.naNode ?? 1) * 1.25 }
  }
  return { ...o, ...changes[key] }
}

export const degrees = t => t.toFixed(1) + ' °C'
export function threshold(b) {
  if (!b) return 'Calculating…'
  if (b.where === 'unstarted') return 'No clear block'
  return (b.where === 'inside' ? '' : b.where + ' ') + degrees(b.t)
}

export function sentence(t, state, b) {
  const action = { passed: 'gets through', lost: 'is lost', unstarted: 'does not reach the damage' }
  const first = 'At ' + degrees(t) + ' the signal ' + action[state] + '. '
  if (!b) return first + 'Finding the block temperature…'
  const temp = degrees(b.t)
  return first + ({
    inside: 'This fibre loses it above ' + temp + '.',
    above: 'The damage does not stop it at any temperature up to ' + temp + '.',
    below: 'It is already lost at ' + temp + '.',
    unstarted: 'At ' + temp + ' the signal fails before the damage.'
  })[b.where]
}

export function gain(base, next) {
  if (!base || !next) return 'Calculating…'
  if (base.where === 'above') return 'Not needed'
  if (base.where === 'below') return { inside: 'Loses it above ' + degrees(next.t), above: 'No longer blocked', below: 'Still blocked' }[next.where] ?? 'Unknown'
  if (base.where !== 'inside' || next.where === 'unstarted') return 'Unknown'
  const lower = next.where === 'above'
  const delta = next.t - base.t
  const value = lower ? Math.floor(delta * 10) / 10 : Math.round(delta * 10) / 10
  return (lower ? 'at least ' : next.where === 'below' ? 'at most ' : '') +
    (value >= 0 ? '+' : '') + degrees(value)
}

export const verdict = share => share >= .9 ? 'holds' : share <= .1 ? 'against' : 'uncertain'
export const missing = 'The study results are not available yet.'

export async function loadStudy(read) {
  try {
    const res = await read('./results/study.json')
    if (res.ok) {
      const result = await res.json()
      if (result.summary?.length) return result
    }
  } catch {
    // The study may still be writing its output.
  }
  return null
}
