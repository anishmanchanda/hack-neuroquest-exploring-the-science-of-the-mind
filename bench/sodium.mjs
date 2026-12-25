// The speed reference uses 20.4 mV in its sodium activation rate; we use 21.4, from ModelDB 3810. How much does that hide?
// Writes results/sodium.json.
import { readFileSync, writeFileSync } from 'node:fs';
const source = readFileSync(new URL('../src/fibre.js', import.meta.url), 'utf8');
const load = c => import('data:text/javascript,' + encodeURIComponent(source.replace('lin(v + 21.4,', `lin(v + ${c},`)));
const { speeds } = JSON.parse(readFileSync(new URL('../results/checks.json', import.meta.url)));
const out = [];
for (const constant of [21.4, 20.4]) {
  const { speed } = await load(constant);
  for (const [split, dt] of [[6, .00125], [1, .00125], [1, .005]]) {
    const gaps = speeds.map(({ fibre, other }) => +(100 * (speed({ fibre, temp: 36, split, dt }) / other - 1)).toFixed(2));
    out.push({ constant, split, dt, low: Math.min(...gaps), high: Math.max(...gaps) });
  }
}
writeFileSync('results/sodium.json', JSON.stringify(out, null, 1) + '\n');
console.table(out);
