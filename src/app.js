import { sheath } from './sheath.js'
import { DEFAULTS } from './fibre.js'
import { speedSummary } from './text.js'
import { draw } from './draw.js'
import { examples, repair, repairs, sentence, threshold, degrees, gain, verdict, missing, loadStudy } from './text.js'

const $ = selector => document.querySelector(selector)
function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = cls
  parent.append(el)
  return el
}
// Three workers share the searches. The first also runs the signal on show.
const jobs = [['base'],['layers','cover'],['double','kv1','sodium']]
const workers = jobs.map(() => new Worker(new URL('./worker.js', import.meta.url), {type:'module'}))
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const time = $('#time'), play = $('#play'), temp = $('#temp'), layers = $('#layers'), bare = $('#bare')
const keys = Object.keys(repairs)
const rows = {}
let base, active = 'base', id = 0, data, blocks = {}, animation

function show(i) {
  time.value = i
  $('#clock').textContent = data.frames[i].t.toFixed(3) + ' ms'
  time.setAttribute('aria-valuetext', $('#clock').textContent)
  draw($('canvas'),data,i,repair(base,active))
}
function pause() {
  cancelAnimationFrame(animation)
  animation = null
  play.className = ''
  play.textContent = 'Play'
}
function start() {
  const first = time.value === time.max ? 0 : +time.value
  const from = performance.now()
  play.textContent = 'Pause'
  play.className = 'running'
  function tick(now) {
    const i = Math.min(+time.max, first + Math.max(0,Math.floor((now-from)/32)))
    if (i !== +time.value) show(i)
    if (i === +time.max) pause()
    else animation = requestAnimationFrame(tick)
  }
  tick(from)
}
play.onclick = () => animation ? pause() : start()
time.oninput = () => { pause(); show(+time.value) }
motion.onchange = () => {
  if (motion.matches && data) { pause(); show(+time.max) }
}
window.onresize = () => { if (data) show(+time.value) }

function update() {
  const block = blocks[active]
  $('#block').textContent = threshold(block)
  const position = t => 100*(t-temp.min)/(temp.max-temp.min) + '%'
  $('#scale').style.setProperty('--fill',position(+temp.value))
  const marks = [37,37.8,block?.where === 'inside' ? block.t : NaN]
  document.querySelectorAll('#scale i').forEach((el,i) => {
    el.hidden = !(marks[i]>=+temp.min && marks[i]<=+temp.max)
    el.style.left = position(marks[i])
  })
  const prefix = active === 'base' ? '' : repairs[active][0] + ' — '
  $('#result').textContent = prefix + (data ? sentence(+temp.value,data.state,block) : 'Simulating the signal…')
  $('#preview').hidden = active==='base'
  $('#preview span').textContent = $('#result').textContent
  const done = keys.filter(k=>blocks[k]).length
  $('#progress').textContent = done===keys.length ? '' : 'Calculating repairs… ' + done + ' of ' + keys.length
  const delta = k => blocks.base?.where==='inside' && ['inside','above'].includes(blocks[k]?.where)
    ? blocks[k].t-blocks.base.t : 0
  const max = Math.max(.1,...keys.map(delta))
  for (const key of keys) {
    const { value, bar, button } = rows[key]
    value.textContent = gain(blocks.base,blocks[key])
    bar.style.width = Math.max(0,delta(key)/max*100)+'%'
    button.setAttribute('aria-pressed',active===key)
    button.textContent = active===key ? 'Undo' : 'Try it'
    button.setAttribute('aria-label',button.textContent+' — '+repairs[key][0])
  }
}

function simulate() {
  pause()
  data = null
  play.disabled = time.disabled = true
  $('#clock').textContent = '… ms'
  $('#key').textContent = repair(base,active).bare ? 'Red line: voltage now. Dashed line: highest it reached. Between nodes 10 and 11 the red ends have no myelin.' : 'Red line: voltage now. Dashed line: highest it reached.'
  for (const button of document.querySelectorAll('[data-temp]'))
    button.setAttribute('aria-pressed', +temp.value===+button.dataset.temp)
  $('#reading').textContent = degrees(+temp.value)
  $('#percent').textContent = +(base.myelin*100).toFixed(2)+'%'
  $('#length').textContent = base.bare+' µm'
  layers.setAttribute('aria-valuetext',$('#percent').textContent)
  bare.setAttribute('aria-valuetext',$('#length').textContent)
  update()
  id++
  workers.forEach((w,i) => w.postMessage({id,base,active,temp:+temp.value,keys:jobs[i],signal:!i}))
}
for (const w of workers) w.onmessage = ({data: message}) => {
  if (message.id!==id) return
  if (message.error) { $('#result').textContent = message.error; return }
  if (message.frames) {
    data = message
    time.max = data.frames.length-1
    play.disabled = time.disabled = false
    show(motion.matches ? +time.max : 0)
    if (!motion.matches) start()
  } else blocks[message.key] = message.block
  update()
}

for (const key of keys) {
  const [name, description] = repairs[key]
  const tr = add($('tbody'),'tr')
  const td = add(tr,'td')
  add(td,'strong',name)
  add(td,'small',description)
  const cell = add(tr,'td')
  const button = add(add(tr,'td'),'button')
  button.onclick = () => { active = active===key ? 'base' : key; simulate() }
  rows[key] = {button,value:add(cell,'span'),bar:add(cell,'span','','bar')}
}
function damage(o) {
  base = o
  active = 'base'
  blocks = {}
  for (const button of $('#examples').children)
    button.setAttribute('aria-pressed',examples[button.textContent]===o)
  layers.value = 1000*(1-Math.log(o.myelin)/Math.log(.005))
  bare.value = o.bare
  simulate()
}
for (const [name,o] of Object.entries(examples)) add($('#examples'),'button',name).onclick = () => damage(o)
layers.oninput = () => damage({...base,myelin:.005**(1-layers.value/1000)})
bare.oninput = () => damage({...base,bare:+bare.value})
temp.oninput = simulate
for (const button of document.querySelectorAll('[data-temp]')) button.onclick = () => {
  temp.value = button.dataset.temp
  simulate()
}
$('#lesson').onclick = () => {
  temp.value = 37
  damage(examples['On the edge'])
}
damage(examples['On the edge'])

const claims = {
  A_doubleBeatsKv1:'Doubling the layers beats blocking Kv1.',
  B_coverBeatsKv1:'Covering the ends beats blocking Kv1.',
  C_layersBeatCover:'Restoring all layers beats covering the ends.',
  D_kv1AtLeast1:'Blocking Kv1 buys at least 1 °C.'
}
// The two ends of the main result, each with its own fibre to try.
function cards(result) {
  const all = flip(result), ends = [all[0],all.at(-1)]
  const titles = ['Small gap','Large gap']
  const names = ['Barely pulled back','Pulled back a lot']
  ends.forEach((c,i) => {
    const winner = c.layers>c.cover ? 'layers' : 'cover'
    const card = add($('#flip'),'div','','card')
    const title = add(card,'div','','row')
    add(title,'strong',titles[i])
    add(title,'span',c.bare+' µm exposed at each end')
    add(card,'div','','sketch').innerHTML = sheath(c.bare)
    const row = add(card,'div','','outcome')
    add(row,'b',Math.round(100*c[winner])+'%')
    const words = add(row,'div')
    add(words,'strong',winner==='layers' ? 'Restoring layers wins' : 'Covering ends wins')
    add(words,'small','Across '+c.n+' simulations, each thinned to fail at 37.5 °C')
    const button = add(card,'button','Try this fibre')
    button.setAttribute('aria-label','Try this fibre with '+c.bare+' µm exposed')
    button.onclick = () => {
      temp.value = 37
      damage(examples[names[i]])
      $('#warm').scrollIntoView({behavior:motion.matches ? 'auto' : 'smooth'})
    }
  })
}
function sure(result) {
  const cases = flip(result)
  const matched = paired(result.rows)
  $('#same').textContent = 'What if we keep only the same parameter sets at both extremes? The winner flipped in '+
    matched.flips+' of '+matched.n+' sets that matched both lengths within 0.1 °C of the target.'
  $('#sure').textContent = 'Restoring layers beat covering the ends in '+
    cases.map(c => Math.round(100*c.layers)+'% of '+c.n+' matched sets at '+c.bare+' µm').join(', ')+
    '. We call a comparison uncertain when neither repair wins in at least 90% of matches.'
  const mid = cases[1]
  $('#question').textContent = 'At '+mid.bare+' µm exposed, which repair wins at least 90% of the time?'
  const answer = mid.layers>=.9 ? 'Layers' : mid.cover>=.9 ? 'Ends' : 'Neither'
  for (const choice of ['Layers','Ends','Neither']) {
    const button = add($('#answers'),'button',choice)
    button.onclick = () => {
      for (const b of $('#answers').children) b.setAttribute('aria-pressed',b===button)
      $('#feedback').textContent = (answer===choice ? 'Correct. ' : 'Try again. ')+
        'Layers won in '+Math.round(100*mid.layers)+'%, covering in '+Math.round(100*mid.cover)+
        '% of '+mid.n+' matches. Ties or shared limits count for neither repair.'
    }
  }
}
function study({summary,draws,target}) {
  const root = $('#study')
  const select = add(add(root,'label','Uncovered at each end '),'select')
  for (const s of summary) add(select,'option',s.bare+' µm')
  const chart = add(root,'div')
  select.onchange = () => {
    chart.replaceChildren()
    const {reachable,gains,claims:shares} = summary[select.selectedIndex]
    add(chart,'p',reachable+' of '+draws+' sets could be matched to a fibre that loses its signal at '+degrees(target)+'. Bars show the middle 90% of gains, dots the median.')
    const low = Math.min(0,...keys.map(k=>gains[k].p5??0))
    const high = Math.max(.1,...keys.map(k=>gains[k].p95??0))
    const pct = n => 100*n/(high-low)+'%'
    for (const key of keys) {
      const {p5,median,p95,atLeast} = gains[key]
      const row = add(chart,'div','','range')
      add(row,'span',repairs[key][0])
      if (median==null) { add(row,'span','No estimate'); continue }
      const track = add(row,'span','','track')
      const bar = add(track,'b')
      bar.style.left = pct(p5-low)
      bar.style.width = pct(p95-p5)
      add(track,'em').style.left = pct(median-low)
      const label = add(row,'span',p5.toFixed(1)+' to '+degrees(p95))
      add(label,'small',' · median '+degrees(median))
      if (atLeast) add(label,'small',' · more than measured in '+atLeast+' of '+reachable)
    }
    add(chart,'p','Share of matching sets where each statement held')
    for (const [key,name] of Object.entries(claims)) {
      const row = add(chart,'div','','claim')
      add(row,'span',name)
      const s = shares[key]
      add(row,'strong',s==null ? 'Unknown' : +(100*s).toFixed(1)+'% · '+verdict(s))
    }
  }
  select.onchange()
}
loadStudy(fetch).then(result => {
  if (result) { cards(result); sure(result); study(result) }
  else $('#flip').textContent = $('#question').textContent = $('#sure').textContent = missing
})

import {series, curves, plot, crossover, paired, flip, general, endpoints, sharedCentral} from './crossover.js'

function comparison(result) {
  const points = curves(result)
  const canvas = $('#curves'), select = $('#inspect')
  const interval = crossover(points)
  $('#finding').textContent = (interval
    ? 'Restoring layers leads when little is uncovered. Covering the ends takes over between '+interval.join(' and ')+' µm. '
    : 'There is no clear switch in the median gains. ')+
    'Every fibre here starts out losing its signal near '+degrees(result.target)+'.'
  let focus, positions
  const buttons = {}
  for (const p of points) add(select,'option',p.bare+' µm')
  select.selectedIndex = points.findIndex(p => p.bare === 10)
  for (const [key,[name,color]] of Object.entries(series)) {
    const button = add($('#legend'),'button',name)
    button.style.setProperty('--color',color)
    button.onclick = () => { focus = focus===key ? null : key; render() }
    buttons[key] = {button, value:add(button,'strong'), spread:add(button,'small')}
  }
  function render() {
    const p = points[select.selectedIndex]
    positions = plot(canvas,points,select.selectedIndex,focus,devicePixelRatio)
    $('#matched').textContent = p.count+' of '+result.draws+' matched at '+p.bare+' µm'
    for (const [key,{button,value,spread}] of Object.entries(buttons)) {
      button.setAttribute('aria-pressed',key===focus)
      const {median,low,high,bounded} = p[key]
      value.textContent = degrees(median)+(bounded ? '*' : '')
      spread.textContent = low.toFixed(1)+' to '+degrees(high)+(bounded ? ' · '+bounded+' lower bounds' : '')
    }
  }
  select.onchange = render
  canvas.onpointerdown = canvas.onpointermove = e => {
    if (e.pointerType==='touch' && e.type==='pointermove') return
    const dist = i => Math.abs(positions[i]-e.offsetX)
    const idx = positions.reduce((best,x,i) => dist(i)<dist(best) ? i : best,0)
    if (idx!==select.selectedIndex) { select.selectedIndex = idx; render() }
  }
  window.addEventListener('resize',render)
  render()

  const names = {original:'Original', thin:'Thin fibre (2 µm)', sodium:'Sodium on bare membrane',
    consecutive:'Two damaged stretches', seal:'Added edge seal', shield:'No exposed Kv1', both:'Seal and no exposed Kv1'}
  const table = add($('#structure'),'table')
  const head = add(add(table,'thead'),'tr')
  for (const title of ['Structure','Pairs','Layers win at 5 µm','Cover wins at 30 µm','Switch']) add(head,'th',title)
  const body = add(table,'tbody')
  for (const [k,label] of Object.entries(names)) {
    const {n,short,long,flips} = paired(result.rows,k==='original' ? null : k)
    const row = add(body,'tr')
    for (const cell of [label,n,short,long,flips]) add(row,'td',cell)
  }
}
async function report(file) {
  const response = await fetch('./results/'+file+'.json')
  if (!response.ok) throw Error(file)
  return response.json()
}
report('extension').then(comparison).catch(() => {
  $('#finding').textContent = 'The follow-up results could not be loaded.'
  $('#structure').textContent = $('#finding').textContent
})
// Thickness and pull-back varied separately (bench/thickness.mjs). Bold needs a win in at least 90% of sets.
report('thickness').then(({cells,draws}) => {
  const table = add($('#thickness'),'table'), head = add(add(table,'thead'),'tr'), body = add(table,'tbody')
  const lengths = [...new Set(cells.map(c => c.bare))]
  for (const title of ['Layers left',...lengths.map(b => b+' µm uncovered')]) add(head,'th',title)
  for (const left of new Set(cells.map(c => c.left))) {
    const row = add(body,'tr')
    add(row,'th',Math.round(100*left)+'%').scope = 'row'
    for (const c of cells.filter(c => c.left===left)) {
      const layers = c.layers>c.cover, td = add(row,'td')
      const chip = add(td,'span',(layers ? 'Layers ' : 'Ends ')+Math.max(c.layers,c.cover)+'%','win '+(layers ? 'layers' : 'ends'))
      if (Math.max(c.layers,c.cover)<.9*draws) chip.classList.add('unsure')
      add(td,'small',c.lostAt42+'% lost at 42 °C unrepaired')
    }
  }
}).catch(() => { $('#thickness').textContent = 'The thickness results could not be loaded.' })
report('blockade').then(({byLength,grids}) => {
  const counts = byLength.map(r => r.positive+' of '+r.total+' at '+r.bare+' µm')
  const shifts = grids[0].cases.map(c => '+'+c.shift.toFixed(2)+' °C')
  $('#experiment').textContent = 'The simulated block temperature rose by more than 0.02 °C, the precision of the search, in '+counts.join(', ')+'. In the three benchmark fibres the shifts were '+shifts.join(', ')+'.'
}).catch(() => { $('#experiment').textContent = 'The experimental comparison could not be loaded.' })

const fibres = {limbTwo:'Limb fibre, two damaged stretches', central:'Central-sized fibre, one stretch', centralTwo:'Central-sized fibre, two stretches'}
report('general').then(result => {
  const all = general(result)
  for (const [key,{cells}] of Object.entries(all)) {
    const row = add($('#general'),'div','','chips')
    add(row,'strong',fibres[key])
    const list = add(row,'div')
    for (const {bare,n,share,verdict} of cells) {
      const chip = add(list,'span','','chip '+verdict.replace(' ','-'))
      add(chip,'small',bare+' µm')
      add(chip,'b',verdict==='too few' ? '–' : Math.round(100*share)+'%')
      add(chip,'small',n+' of '+result.draws)
    }
  }
  const pairs = endpoints(result)
  const overlap = sharedCentral(result)
  $('#overlap').textContent = 'Only '+overlap.n+' sets matched all four conditions. That is too few to say whether the extra damaged stretch caused the difference.'
  const single = pairs.find(p=>p.name==='central'), double = pairs.find(p=>p.name==='centralTwo')
  const score = p => p.flips+' of '+p.n
  $('#paired').textContent = 'From '+single.from+' to '+single.to+' µm exposed, the winner flipped in '+
    score(single)+' paired simulations with one damaged stretch and '+score(double)+
    ' with two. Only sets that matched at both lengths count. That left out '+single.excluded+
    ' and '+double.excluded+' of '+result.draws+' sets, respectively.'
  $('#general-text').textContent = 'Green means at least 90%, orange at most 10%. A dash means fewer than 20 matches. '+
    'The overall ranking flipped with two stretches in both fibre sizes. With one thin stretch the result remained uncertain at the longest length.'
}).catch(() => { $('#paired').textContent = 'These results could not be loaded.' })
report('checks').then(checks => {
  const {temperature:t,diameter:d} = checks.external
  $('#magnitude').textContent = 'The healthy '+t.fibre+' µm fibre sped up by '+t.model+' m/s per °C from '+
    t.low+' to '+t.high+' °C. A human median nerve study reported '+t.reference+' m/s per °C of skin warming [15]. '+
    'Our slope is '+Math.abs(t.percent).toFixed(1)+'% lower. That study covered cooler skin, about 26 to 33 °C, and skin and fibre temperature can differ.'
  const c = d.cases.find(c=>c.fibre===t.fibre)
  $('#diameter').textContent = 'At '+d.temp+' °C the simulated fibre conducts at '+c.model+
    ' m/s. An approximate rule from cat nerves [16] gives '+c.reference+
    ' m/s for the same diameter. Neither comparison tests the temperature where a damaged fibre fails.'
  $('#accuracy').textContent = speedSummary(checks,DEFAULTS)+' It is not like for like: that code uses a 1 mV different sodium constant. With its constant the gap is up to 13.0%, which misses the mark. On its coarser grid, with its constant and our time step, the two agree within 1.7%.'
}).catch(() => { $('#magnitude').textContent = 'The speed checks could not be loaded.' })
