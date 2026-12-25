export const examples = {
  'On the edge': { myelin: .0245, bare: 10 },
  'Barely pulled back': { myelin: .0211, bare: 5 },
  'Pulled back a lot': { myelin: .118, bare: 30 },
  'Thin myelin': { myelin: .016, bare: 0 },
  Healthy: { myelin: 1, bare: 0 }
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

export function speedSummary({settings, worstSpeedGapPercent, accuracy}, solver) {
  if (settings.dt !== solver.dt || settings.split !== solver.split)
    return 'The saved checks use different solver settings. Recompute them before quoting a speed gap.'
  const gap = worstSpeedGapPercent.used
  const change = Math.max(...accuracy.map(a => Math.abs(a.used-a['split12,dt/2'])))
  return 'Against another implementation [14], signals travel at most '+gap.toFixed(1)+
    '% slower across the tested diameters. This '+(gap<=10 ? 'meets' : 'misses')+
    ' the 10% mark at the study settings ('+settings.dt+' ms time step, '+settings.split+
    ' subdivisions). The earlier time step missed it. Finer settings move block temperatures by up to '+
    change.toFixed(1)+' °C.'
}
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
