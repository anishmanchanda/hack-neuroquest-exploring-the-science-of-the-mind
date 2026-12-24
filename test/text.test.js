import test from 'node:test'
import assert from 'node:assert/strict'
import { sentence, gain, threshold, verdict, loadStudy, missing } from '../src/text.js'

const inside = {where:'inside',t:37.4}
const above = {where:'above',t:60}
const below = {where:'below',t:20}
const unstarted = {where:'unstarted',t:50}

test('signal and search limits', () => {
  assert.equal(sentence(37,'passed',inside),'At 37.0 °C the signal gets through. This fibre loses it above 37.4 °C.')
  assert.match(sentence(37,'passed',above),/does not stop it.*60.0/)
  assert.match(sentence(37,'lost',below),/is lost.*already lost at 20.0/)
  assert.match(sentence(50,'unstarted',unstarted),/does not reach.*fails before/)
  assert.equal(threshold(below),'below 20.0 °C')
  assert.equal(threshold(above),'above 60.0 °C')
  assert.equal(gain(inside,above),'at least +22.6 °C')
  assert.equal(gain(inside,{...inside,t:37.9}),'+0.5 °C')
  assert.equal(gain(inside,unstarted),'Unknown')
  assert.equal(gain(above,above),'Not needed')
  assert.equal(gain(below,below),'Still blocked')
  assert.equal(gain(below,inside),'Loses it above 37.4 °C')
})

test('study fixture and inclusive boundaries', async () => {
  const fixture = {draws:10,target:37.5,summary:[{bare:5,claims:{A_doubleBeatsKv1:.9,B_coverBeatsKv1:.1,C_layersBeatCover:.5,D_kv1AtLeast1:.89}}]}
  const study = await loadStudy(async () => ({ok:true,json:async()=>fixture}))
  assert.deepEqual(Object.values(study.summary[0].claims).map(verdict),['holds','against','uncertain','uncertain'])
})
test('missing or incomplete study', async () => {
  for (const read of [async()=>({ok:false}),async()=>{throw Error()},async()=>({ok:true,json:()=>JSON.parse('{')})])
    assert.equal(await loadStudy(read),null)
  assert.match(missing,/not available/)
})
