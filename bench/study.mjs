// The uncertainty study described in the README. Writes results/study.json. Slow: use WORKERS=6 or so.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blockTemp, outcome, DEFAULTS } from '../src/fibre.js';
const SEED = 20261225, BARE = [5, 15, 30], TARGET = 37.5, HI = 60;
const beats = (a, b) => a.gain > b.gain && !(a.where === 'above' && b.where === 'above');
const r3 = x => +x.toFixed(3);
function rng(a) { return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; }; }
export function draw(i) {
  const r = rng(SEED + i * 7919), u = (a, b) => r3(a + (b - a) * r());
  return { fibre: [5.7, 7.3, 8.7, 10, 11.5][Math.floor(r() * 5)], q10m: u(1.7, 2.5), q10h: u(2.5, 3.3), q10s: u(2.5, 3.5), q10k: u(2.5, 3.5),
    q10g: u(1, 1.5), kv1: +(10 ** (-2 + 2 * r())).toPrecision(3), naNode: u(.7, 1.3), kNode: u(.5, 1.5), rho: u(.5, .9) };
}
function solveMyelin(o) { // layers left so that the signal is lost at TARGET
  const ok = m => outcome({ ...o, myelin: m, temp: TARGET }) === 'passed';
  let lo = Math.log(.002), hi = 0; if (!ok(1) || ok(.002)) return null;
  while (hi - lo > .002) { const m = (lo + hi) / 2; if (ok(Math.exp(m))) hi = m; else lo = m; }
  return Math.exp((lo + hi) / 2);
}
export function one(i, lengths = BARE, variant = {}, full = true) {
  const p = { ...draw(i), ...variant };
  return { i, p, cases: lengths.map(bare => {
    const myelin = solveMyelin({ ...p, bare }); if (myelin === null) return { bare, myelin };
    const o = { ...p, bare, myelin }, gain = e => { const b = blockTemp({ ...o, ...e }, 30, HI, .02); return { gain: r3(b.t - TARGET), where: b.where }; };
    if (!full) return { bare, myelin, base: gain({}), layers: gain({ myelin: 1 }), cover: gain({ bare: 0 }) };
    return { bare, myelin: +myelin.toPrecision(4), base: gain({}), layers: gain({ myelin: 1 }), double: gain({ myelin: Math.min(1, 2 * myelin) }),
      cover: gain({ bare: 0 }), kv1: gain({ kv1: 0 }), sodium: gain({ naNode: p.naNode * 1.25 }) };
  }) };
}
if (isMainThread && process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const DRAWS = +(process.argv[2] || 300);
  const W = +(process.env.WORKERS || 4), rows = [], t0 = Date.now();
  await Promise.all(Array.from({ length: W }, (_, w) => new Promise((ok, no) => {
    const k = new Worker(new URL(import.meta.url), { workerData: { entry: import.meta.url, w, W, DRAWS } });
    k.on('message', m => { rows.push(m); if (rows.length % 50 === 0) console.log(rows.length, Math.round((Date.now() - t0) / 1000) + 's'); }); k.on('error', no); k.on('exit', ok);
  })));
  rows.sort((a, b) => a.i - b.i);
  const q = (a, f) => { a = [...a].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * a.length))]; };
  const summary = BARE.map((bare, j) => {
    const c = rows.map(r => r.cases[j]), good = c.filter(x => x.myelin !== null), share = f => r3(good.filter(f).length / good.length);
    const gains = Object.fromEntries(['base', 'layers', 'double', 'cover', 'kv1', 'sodium'].map(k => {
      const a = good.map(x => x[k].gain); return [k, { p5: q(a, .05), median: q(a, .5), p95: q(a, .95), atLeast: good.filter(x => x[k].where === 'above').length }]; }));
    return { bare, reachable: good.length, notReachable: c.length - good.length, layersLeftPercent: { p5: r3(100 * q(good.map(x => x.myelin), .05)), median: r3(100 * q(good.map(x => x.myelin), .5)), p95: r3(100 * q(good.map(x => x.myelin), .95)) }, gains,
      // Two repairs that both reach the limit of the healthy fibre are a tie, so neither beats the other.
      // Odd: no usable answer, or a starting block temperature that is not the 37.5 it was solved for.
      odd: good.filter(x => Math.abs(x.base.gain) > .1 || ['base', 'layers', 'double', 'cover', 'kv1', 'sodium'].some(k => !['inside', 'above'].includes(x[k].where))).length,
      ties_C: good.filter(x => x.layers.where === 'above' && x.cover.where === 'above').length,
      claims: { A_doubleBeatsKv1: share(x => beats(x.double, x.kv1)), B_coverBeatsKv1: share(x => beats(x.cover, x.kv1)), C_layersBeatCover: share(x => beats(x.layers, x.cover)), D_kv1AtLeast1: share(x => x.kv1.gain >= 1) } };
  });
  writeFileSync('results/study.json', JSON.stringify({ draws: DRAWS, seed: SEED, target: TARGET, dt: DEFAULTS.dt, split: DEFAULTS.split, summary, rows }) + '\n');
  console.log(JSON.stringify(summary, null, 1));
} else if (!isMainThread && workerData?.entry === import.meta.url) { const { w, W, DRAWS: n } = workerData; for (let i = w; i < n; i += W) parentPort.postMessage(one(i)); }
