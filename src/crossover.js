// Summaries of simulated gains. Keep censored values at their observed lower bounds.
export const series = {
  layers: ['Restore all layers', '#09665d'],
  cover: ['Cover the ends', '#bc461c'],
  double: ['Double the layers', '#3868b1'],
  sodium: ['Add sodium channels', '#875691'],
  kv1: ['Block Kv1', '#907011']
}
const valid = c => c.myelin != null && c.base.where === 'inside' && Math.abs(c.base.gain) <= .1
const measured = result => ['inside','above'].includes(result.where)

export function curves({lengths, rows}) {
  return lengths.map((bare, i) => {
    const matches = rows.map(r => r.cases[i]).filter(c => valid(c) && Object.keys(series).every(k => measured(c[k])))
    const stats = {bare, count:matches.length}
    for (const k of Object.keys(series)) {
      const values = matches.map(c => c[k].gain).sort((a,b) => a-b)
      const q = p => values[Math.floor(p*values.length)]
      stats[k] = { low:q(.25), median:q(.5), high:q(.75), bounded:matches.filter(c => c[k].where === 'above').length }
    }
    return stats
  })
}

export function crossover(points) {
  const leads = p => p.layers.median > p.cover.median
  const i = points.findIndex((p,i) => i && leads(points[i-1]) && !leads(p))
  return i < 0 ? null : [points[i-1].bare, points[i].bare]
}

// A pair must be matched at both lengths. Require a strict win at each end.
// A repair that hit a ceiling can win only if its lower bound already wins.
export function paired(rows, variant) {
  const beats = (a,b) => b.where === 'inside' && a.gain > b.gain
  let n = 0, short = 0, long = 0, flips = 0
  for (const row of rows) {
    const cases = variant ? row.tests[variant] : row.cases
    const a = cases[0], b = cases.at(-1)
    if (![a,b].every(c => valid(c) && measured(c.layers) && measured(c.cover))) continue
    n++
    const first = beats(a.layers,a.cover), last = beats(b.cover,b.layers)
    if (first) short++
    if (last) long++
    if (first && last) flips++
  }
  return {n,short,long,flips}
}

const wins = (a, b) => a.gain > b.gain && !(a.where === 'above' && b.where === 'above')
// Share of matched sets won by each of the two repairs at each length of the main study.
export function flip({ summary, rows }) {
  return summary.map(({ bare }, i) => {
    const cases = rows.map(r => r.cases[i]).filter(c => c.myelin !== null)
    const share = f => cases.filter(f).length / cases.length
    return { bare, n: cases.length, layers: share(c => wins(c.layers, c.cover)), cover: share(c => wins(c.cover, c.layers)) }
  })
}

// Other fibres (results/general.json): how often restoring layers beat covering the ends, by length.
export function general({ settings, rows }) {
  return Object.fromEntries(Object.entries(settings).map(([name, { lengths }]) => {
    const cells = lengths.map((bare, i) => {
      const cases = rows.map(r => r.cases[name][i]).filter(c => valid(c) && measured(c.layers) && measured(c.cover))
      const share = cases.length ? cases.filter(c => wins(c.layers, c.cover)).length / cases.length : null
      const verdict = cases.length < 20 ? 'too few' : share >= .9 ? 'holds' : share <= .1 ? 'against' : 'uncertain'
      return { bare, n: cases.length, share, verdict }
    })
    const from = cells.findIndex(c => c.verdict === 'holds')
    return [name, { cells, switches: from >= 0 && cells.slice(from).some(c => c.verdict === 'against') }]
  }))
}

export function plot(canvas, points, selected, focus, scale = 1) {
  const w = canvas.clientWidth, h = canvas.clientHeight
  canvas.width = w*scale
  canvas.height = h*scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale,scale)
  const x = p => 32 + (w-48)*(p.bare-points[0].bare)/(points.at(-1).bare-points[0].bare)
  const max = Math.ceil(Math.max(...points.flatMap(p => Object.keys(series).map(k => p[k].high)))/5)*5
  const y = gain => h-34 - gain*(h-52)/max
  ctx.font = '13px system-ui'
  ctx.fillStyle = '#496364'
  ctx.textAlign = 'right'
  for (let v=0; v<=max; v+=5) {
    ctx.fillText(v,23,y(v)+4)
    ctx.fillStyle = '#d3ded9'
    ctx.fillRect(32,y(v),w-48,1)
    ctx.fillStyle = '#496364'
  }
  ctx.textAlign = 'center'
  for (const p of points) ctx.fillText(p.bare,x(p),h-10)
  const [a,b] = crossover(points) || []
  if (a) {
    const start = x({bare:a}), end = x({bare:b})
    ctx.fillStyle = '#b5c4ba45'
    ctx.fillRect(start,y(max),end-start,y(0)-y(max))
  }
  if (points[selected]) {
    ctx.fillStyle = '#153d4080'
    ctx.fillRect(x(points[selected]),y(max),1.5,y(0)-y(max))
  }
  for (const key of Object.keys(series).reverse()) {
    const color = series[key][1]
    ctx.fillStyle = ctx.strokeStyle = color
    ctx.globalAlpha = focus ? (focus===key ? .24 : .015) : .1
    ctx.beginPath()
    for (const p of points) ctx.lineTo(x(p), y(p[key].high))
    for (const p of [...points].reverse()) ctx.lineTo(x(p), y(p[key].low))
    ctx.fill()
    ctx.globalAlpha = focus && key!==focus ? .22 : 1
    ctx.beginPath()
    for (const p of points) ctx.lineTo(x(p), y(p[key].median))
    ctx.lineWidth = key==='layers' || key==='cover' ? 3 : 2
    ctx.stroke()
    for (const p of points) {
      ctx.beginPath()
      ctx.arc(x(p), y(p[key].median), p===points[selected] ? 5 : 3, 0, 2*Math.PI)
      ctx.fill()
    }
  }
  return points.map(x)
}

// Post hoc check against selection effects. Keep a draw only if both ends of
// the specified scan matched. The myelin fraction was re-solved at each end.
export function endpoints({settings,rows}) {
  return Object.entries(settings).map(([name,{lengths}]) => {
    const sample = paired(rows.map(r => ({cases:r.cases[name]})))
    return {name,from:lengths[0],to:lengths.at(-1),excluded:rows.length-sample.n,...sample}
  })
}

// The subsets for one and two stretches need not contain the same draws.
export function sharedCentral({rows}) {
  let n = 0, single = 0, double = 0
  for (const {cases} of rows) {
    const one = paired([{cases:cases.central}])
    const two = paired([{cases:cases.centralTwo}])
    if (one.n && two.n) {
      n++
      single += one.flips
      double += two.flips
    }
  }
  return {n,single,double}
}
