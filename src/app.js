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
const worker = new Worker(new URL('./worker.js', import.meta.url), {type:'module'})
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
  $('#reading').textContent = degrees(+temp.value)
  $('#percent').textContent = +(base.myelin*100).toFixed(2)+'%'
  $('#length').textContent = base.bare+' µm'
  layers.setAttribute('aria-valuetext',$('#percent').textContent)
  bare.setAttribute('aria-valuetext',$('#length').textContent)
  update()
  worker.postMessage({id:++id,base,active,temp:+temp.value})
}
worker.onmessage = ({data: message}) => {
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
damage(examples['On the edge'])

const claims = {
  A_doubleBeatsKv1:'Doubling the layers beats blocking Kv1.',
  B_coverBeatsKv1:'Covering the ends beats blocking Kv1.',
  C_layersBeatCover:'Restoring all layers beats covering the ends.',
  D_kv1AtLeast1:'Blocking Kv1 buys at least 1 °C.'
}
function study({summary,draws,target}) {
  const root = $('#study')
  const select = add(add(root,'label','Uncovered at each end '),'select')
  for (const s of summary) add(select,'option',s.bare+' µm')
  const chart = add(root,'div')
  select.onchange = () => {
    chart.replaceChildren()
    const {reachable,gains,claims:shares} = summary[select.selectedIndex]
    add(chart,'p','In '+reachable+' of '+draws+' sets, thinning the myelin could stop the signal at exactly '+degrees(target)+'. Bars cover the middle 90% of gains and the dot marks the median. “More than measured” means the damage no longer stopped the signal before the healthy fibre failed or the search ended at 60 °C.')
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
  if (result) study(result)
  else $('#study').textContent = missing
})
