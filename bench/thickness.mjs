// Which repair wins when thickness and pull-back are varied separately? Writes results/thickness.json.
// Exploratory: added after the main results were seen. First 100 draws of bench/study.mjs, but nothing is tuned to 37.5 °C.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { blockTemp, outcome, DEFAULTS } from '../src/fibre.js';
import { draw } from './study.mjs';
const BARE = [5, 15, 30], LEFT = [.02, .05, .1, .2, .4], DRAWS = 100, HI = 60;
const beats = (a, b) => a.t > b.t && !(a.where === 'above' && b.where === 'above');
function one(i) {
  const p = draw(i), f = e => { const b = blockTemp({ ...p, ...e }, 30, HI, .02); return { t: +b.t.toFixed(2), where: b.where }; };
  // Restoring every layer gives the same fibre whatever was left, and covering gives the same fibre whatever was bare.
  return { i, layers: BARE.map(bare => f({ bare })), cover: LEFT.map(myelin => f({ myelin })),
    // Does heat of 42 °C stop the signal at the damage before any repair?
    lostAt42: LEFT.map(myelin => BARE.map(bare => outcome({ ...p, myelin, bare, temp: 42 }) === 'lost')) };
}
if (isMainThread) {
  const W = +(process.env.WORKERS || 4), rows = [];
  await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => {
    const k = new Worker(new URL(import.meta.url), { workerData: { entry: import.meta.url, w, W } });
    k.on('message', m => { rows.push(m); if (rows.length % 20 === 0) console.log(rows.length); }); k.on('error', no); k.on('exit', ok);
  })));
  rows.sort((a, b) => a.i - b.i);
  const n = f => rows.filter(f).length;
  const cells = LEFT.flatMap((left, j) => BARE.map((bare, k) => ({ left, bare,
    layers: n(r => beats(r.layers[k], r.cover[j])), cover: n(r => beats(r.cover[j], r.layers[k])),
    lostAt42: n(r => r.lostAt42[j][k]) })));
  writeFileSync('results/thickness.json', JSON.stringify({ draws: DRAWS, dt: DEFAULTS.dt, split: DEFAULTS.split, cells, rows }) + '\n');
  console.table(cells);
} else if (workerData?.entry === import.meta.url) for (let i = workerData.w; i < DRAWS; i += workerData.W) parentPort.postMessage(one(i));
