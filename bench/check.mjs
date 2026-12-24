// Pass marks 1-4, numerical accuracy, and a scan for one clean block temperature. Writes results/checks.json.
import { writeFileSync } from 'node:fs';
import { speed, outcome, blockTemp } from '../src/fibre.js';
const ref = { 5.7: 23, 7.3: 33, 8.7: 42.8, 10: 50.5, 11.5: 58.5, 12.8: 64.9, 14: 71.3, 15: 78, 16: 84.3 };
const r2 = x => +x.toFixed(2), out = {};
out.speeds = Object.entries(ref).sort((a, b) => a[0] - b[0]).map(([d, other]) => ({ fibre: +d, ours: r2(speed({ fibre: +d, temp: 36, split: 1 })), fine: r2(speed({ fibre: +d, temp: 36, dt: .0025 })), other }));
out.worstSpeedGapPercent = r2(Math.max(...out.speeds.map(s => Math.abs(s.ours / s.other - 1) * 100)));
const T = Array.from({ length: 31 }, (_, i) => 20 + i);
out.healthy = T.filter(t => outcome({ temp: t }) !== 'passed'); // temperatures at which a healthy fibre fails
const L = [{ myelin: .03, bare: 0 }, { myelin: .02, bare: 0 }, { myelin: .015, bare: 0 }, { myelin: .02, bare: 10 }, { myelin: .03, bare: 20 }, { myelin: .1, bare: 40 }];
out.scan = L.map(l => ({ ...l, outcomes: T.map(t => outcome({ ...l, temp: t })[0]).join('') }));
out.accuracy = L.map(l => { const o = { ...l };
  for (const [k, e] of Object.entries({ published: { split: 1 }, used: {}, split12: { split: 12 }, 'dt/4': { dt: .00125 }, 'split12,dt/4': { split: 12, dt: .00125 } })) {
    const b = blockTemp({ ...l, ...e }, 20, 50, .01); o[k] = b.where === 'inside' ? r2(b.t) : b.where; } return o; });
out.kv1 = L.filter(l => l.bare).map(l => ({ ...l, with: r2(blockTemp(l).t), without: r2(blockTemp({ ...l, kv1: 0 }).t) }));
writeFileSync('results/checks.json', JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(out.speeds.map(s=>[s.fibre,s.ours,s.other])), 'worst gap', out.worstSpeedGapPercent, '% healthy fails at', out.healthy);
console.table(out.scan); console.table(out.accuracy); console.table(out.kv1);
