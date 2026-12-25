// Pass marks 1-4, numerical accuracy, and a scan for one clean block temperature. Writes results/checks.json.
import { writeFileSync } from 'node:fs';
import { run, speed, outcome, blockTemp, DEFAULTS } from '../src/fibre.js';
import { examples } from '../src/text.js';
const ref = { 5.7: 23, 7.3: 33, 8.7: 42.8, 10: 50.5, 11.5: 58.5, 12.8: 64.9, 14: 71.3, 15: 78, 16: 84.3 };
const r2 = x => +x.toFixed(2), out = {};
// published: the coarse published mesh at 0.005 ms. used: exactly the settings of the page and the study.
// used5us: the study's first time step, kept to show why it was replaced.
const at = (d, e) => r2(speed({ fibre: +d, temp: 36, ...e })), gap = k => r2(Math.max(...out.speeds.map(s => Math.abs(s[k] / s.other - 1) * 100)));
out.settings = { dt: DEFAULTS.dt, split: DEFAULTS.split };
out.speeds = Object.entries(ref).sort((a, b) => a[0] - b[0]).map(([d, other]) => ({ fibre: +d, published: at(d, { split: 1, dt: .005 }), used: at(d, {}), used5us: at(d, { dt: .005 }), other }));
out.worstSpeedGapPercent = { published: gap('published'), used: gap('used'), used5us: gap('used5us') };
// Post hoc external scale checks. Neither benchmark was used to fit the model.
// Halar, DeLisa & Soine (1983), median motor conduction per degree of skin temperature.
// Hursh (1939), approximate velocity/outer diameter rule for myelinated cat fibres.
// These are literature summaries, not individual measurements or matched protocols.
const cool = speed({ temp: 29 }), warm = speed({ temp: 37 });
const compare = (model, reference) => ({
  model:r2(model), reference, difference:r2(model-reference), percent:r2(100*(model/reference-1))
});
out.external = {
  temperature: { fibre:DEFAULTS.fibre, low:29, high:37, ...compare((warm-cool)/8, 1.5) },
  diameter: { temp:37, factor:6, cases:out.speeds.map(({fibre}) =>
    ({fibre, ...compare(speed({fibre,temp:37}), r2(6*fibre))})) }
};
// Time from node 8 to node 13, past the damage, minus the same trip in a healthy fibre.
const trip = o => { const r = run(o); return 1e3 * (r.arrive[13] - r.arrive[8]); };
const edge = examples['On the edge'];
out.predictions = { speedPerDegree29to37: r2((warm - cool) / 8), speedQ10: r2((warm / cool) ** (10 / 8)),
  extraDelayAtDamageUs: Object.fromEntries([34, 36, 37].map(temp => [temp, +(trip({ ...edge, temp }) - trip({ temp })).toFixed(0)])), healthyInternodeDelayUs: +(1e6 * 1150e-6 / warm).toFixed(0) };
const T = Array.from({ length: 31 }, (_, i) => 20 + i);
out.healthy = T.filter(t => outcome({ temp: t }) !== 'passed'); // temperatures at which a healthy fibre fails
const L = [{ myelin: .03, bare: 0 }, { myelin: .02, bare: 0 }, { myelin: .015, bare: 0 }, { myelin: .02, bare: 10 }, { myelin: .03, bare: 20 }, { myelin: .1, bare: 40 }];
out.scan = L.map(l => ({ ...l, outcomes: T.map(t => outcome({ ...l, temp: t })[0]).join('') }));
out.accuracy = L.map(l => { const o = { ...l };
  for (const [k, e] of Object.entries({ published: { split: 1, dt: .005 }, used: {}, split12: { split: 12 }, 'dt/2': { dt: DEFAULTS.dt / 2 }, 'split12,dt/2': { split: 12, dt: DEFAULTS.dt / 2 } })) {
    const b = blockTemp({ ...l, ...e }, 20, 50, .01); o[k] = b.where === 'inside' ? r2(b.t) : b.where; } return o; });
out.kv1 = L.filter(l => l.bare).map(l => ({ ...l, with: r2(blockTemp(l).t), without: r2(blockTemp({ ...l, kv1: 0 }).t) }));
writeFileSync('results/checks.json', JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(out.predictions), 'worst gap %', out.worstSpeedGapPercent, 'healthy fails at', out.healthy);
console.table(out.scan); console.table(out.accuracy); console.table(out.kv1);
