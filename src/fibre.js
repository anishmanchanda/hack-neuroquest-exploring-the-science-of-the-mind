// Double-cable model of a myelinated nerve fibre after McIntyre, Richardson & Grill (2002),
// with one damaged internode and the axonal Kv1 current of Hallermann et al. (2012).
// Units: mV, ms, um; capacitance nF, conductance uS, current nA.

// fibre diameter: axon, node, internode length, FLUT length, myelin layers
export const FIBRES = {
  2: [1.3, 1, 200, 32, 20], // hypothetical thin geometry for the sensitivity study only
  // Our own central-sized geometry (last number: outer diameter). No Schwann-cell sheath data: thinner
  // myelin for its axon, short internode, short juxtaparanode. Channel kinetics are still peripheral.
  central: [1.5, 1, 200, 10, 23, 2],
  5.7: [3.4, 1.9, 500, 35, 80], 7.3: [4.6, 2.4, 750, 38, 100], 8.7: [5.8, 2.8, 1000, 40, 110],
  10: [6.9, 3.3, 1150, 46, 120], 11.5: [8.1, 3.7, 1250, 50, 130], 12.8: [9.2, 4.2, 1350, 54, 135],
  14: [10.4, 4.7, 1400, 56, 140], 15: [11.5, 5, 1450, 58, 145], 16: [12.7, 5.5, 1500, 60, 150],
};
export const DEFAULTS = {
  fibre: 10, nodes: 21, temp: 37, stimNode: 3, pulse: 4, // where the signal is started, and with how many nA (for 0.1 ms)
  damagedAt: 10, damagedCount: 1,              // internode index (between node i and i+1)
  myelin: 1,                                   // fraction of myelin layers left in damaged internodes
  bare: 0,                                     // um of membrane uncovered at each end of a damaged internode
  kv1: 0.3,                                    // Kv1 beside every node (juxtaparanode), S/cm2
  sealResistance: 0,                           // extra MOhm at exposed sheath edges, independent of Kv1
  bareKv1Scale: 1,                             // exposed Kv1 density relative to covered FLUT
  naBare: 0,                                   // sodium channels on uncovered membrane, S/cm2
  naNode: 1, kNode: 1,                         // scale on nodal channels
  q10m: 2.2, q10h: 2.9, q10s: 3, q10k: 3,      // speed-up of gating per 10 degrees
  q10g: 1,                                     // increase of maximum conductance per 10 degrees
  rho: 0.7,                                    // resistance of the fluid inside and under the myelin, MOhm um
  dt: 0.00125, split: 6, tstop: 0,               // time step; pieces each section is cut into (1 is the published mesh)
};
const lin = (x, s) => Math.abs(x / s) < 1e-6 ? s : x / (1 - Math.exp(-x / s));

export function rates(v) {
  return {
    am: 1.86 * lin(v + 21.4, 10.3), bm: 0.086 * lin(-(v + 25.7), 9.16),
    ah: 0.062 * lin(-(v + 114), 11), bh: 2.3 / (1 + Math.exp(-(v + 31.8) / 13.4)),
    ap: 0.01 * lin(v + 27, 10.2), bp: 0.00025 * lin(-(v + 34), 10),
    as: 0.3 / (1 + Math.exp(-(v + 53) / 5)), bs: 0.03 / (1 + Math.exp(-(v + 90))),
    // Kv1: 8 activation gates, two inactivating parts; shifts as in ModelDB 260967
    an: 0.0477 * lin(v - 10 + 58.78, 13.28), bn: 0.04159 * Math.exp(-(v - 10) / 48.57),
    a1: 0.347e-6 * Math.exp(-(v + 5) / 7.28), b1: 0.0124 / (1 + Math.exp(-(v + 5 + 61.1) / 2.76)),
  };
}
// Gates are tabulated every 0.1 mV as (steady value, decay over one step) and interpolated linearly.
const LO = -130, STEP = 0.1, N = 2401;
const RATES = Array.from({ length: N }, (_, i) => rates(LO + i * STEP));
const GATES = [['am', 'bm'], ['ah', 'bh'], ['ap', 'bp'], ['as', 'bs'], ['an', 'bn'], ['a1', 'b1'], ['a1', 'b1']], W = 2 * GATES.length;
function gateTable(dt, speeds) { // speeds: temperature factor of each gate
  const T = new Float64Array(N * W);
  for (let i = 0; i < N; i++) for (let g = 0; g < GATES.length; g++) {
    const a = RATES[i][GATES[g][0]], s = a + RATES[i][GATES[g][1]];
    T[i * W + 2 * g] = a / s; T[i * W + 2 * g + 1] = Math.exp(-dt * speeds[g] * s);
  }
  return T;
}

export function build(opts) {
  const p = { ...DEFAULTS, ...opts };
  const [axon, node, delta, flut, layers, outer = p.fibre] = FIBRES[p.fibre];
  const inter = (delta - 1 - 6 - 2 * flut) / 6;
  const whole = [['mysa', 3, node, .002, .001], ['flut', flut, axon, .004, .0001],
    ...Array(6).fill(['stin', inter, axon, .004, .0001]), ['flut', flut, axon, .004, .0001], ['mysa', 3, node, .002, .001]];
  // Damaged internodes are cut where the myelin now starts, so the uncovered length can take any value.
  p.bare = Math.min(p.bare, 3 + flut + inter); // at most the end sections and the first stretch after them
  const cut = list => { let b = p.bare; return list.flatMap(q => {
    const [kind, L, ...rest] = q; if (b <= 0) return [q];
    const out = b >= L ? [[kind, L, ...rest, true]] : [[kind, b, ...rest, true], [kind, L - b, ...rest]]; b -= L; return out; }); };
  const front = cut(whole.slice(0, 3)), hurt = [...front, ...whole.slice(3, 7), ...front.slice().reverse()];
  const isHit = i => i >= p.damagedAt && i < p.damagedAt + p.damagedCount;
  const c = [];
  for (let i = 0; i < p.nodes; i++) {
    c.push({ kind: 'node', L: 1, d: node, gap: .002, gp: 0, inter: -1, node: i });
    if (i < p.nodes - 1) for (const [kind, L, d, gap, gp, bare] of isHit(i) ? hurt : whole) c.push({ kind, L, d, gap, gp, bare: !!bare, inter: i, node: -1 });
  }
  const rho = p.rho;
  if (p.split > 1) c.splice(0, c.length, ...c.flatMap(q => q.kind === 'node' ? [q] : Array.from({ length: p.split }, () => ({ ...q, L: q.L / p.split }))));
  let x = 0;
  for (const q of c) {
    const area = Math.PI * q.d * q.L * 1e-8, sheath = Math.PI * outer * q.L * 1e-8; // cm2
    q.x = x + q.L / 2; x += q.L;
    q.area = area; q.cm = 2e3 * area; // nF
    q.hit = q.inter >= 0 && isHit(q.inter); q.open = q.kind === 'node' || q.bare; // open: no myelin above it
    const left = q.hit ? p.myelin : 1, n = 2 * layers * left;
    q.gpas = q.gp * area * 1e6; // uS
    q.cmy = q.open ? 0 : 100 * sheath / n;
    q.gmy = q.open ? 0 : 1e3 * sheath / n;
    q.ra = rho * q.L / (Math.PI * q.d * q.d / 4);
    q.rp = rho * q.L / (Math.PI * ((q.d / 2 + q.gap) ** 2 - (q.d / 2) ** 2));
  }
  return { p, c, length: x };
}

// Runs one signal along the fibre. Returns when it arrives at each node (threshold -20 mV) and optional traces.
export function run(opts = {}, record = 0) {
  const { p, c } = build(opts), n = c.length, dt = p.dt;
  const f = q => q ** ((p.temp - 20) / 10);
  const qm = f(p.q10m), qh = f(p.q10h), qs = p.q10s ** ((p.temp - 36) / 10), qk = p.q10k ** ((p.temp - 35.3) / 10);
  const G = p.q10g ** ((p.temp - 37) / 10) * 1e6; // to uS
  const v = new Float64Array(n).fill(-80), u = new Float64Array(n); // inside voltage and voltage under the myelin
  const S = {}; for (const k of ['m', 'h', 'q', 's', 'n', 'a', 'b']) S[k] = new Float64Array(n);
  const r0 = rates(-80), inf = (a, b) => a / (a + b);
  S.m.fill(inf(r0.am, r0.bm)); S.h.fill(inf(r0.ah, r0.bh)); S.q.fill(inf(r0.ap, r0.bp)); S.s.fill(inf(r0.as, r0.bs));
  S.n.fill(inf(r0.an, r0.bn)); S.a.fill(inf(r0.a1, r0.b1)); S.b.fill(inf(r0.a1, r0.b1));
  const node = c.map(q => q.kind === 'node'), live = c.map(q => q.kind === 'node' || q.kind === 'flut' || q.bare);
  const ga = new Float64Array(n), gp = new Float64Array(n); // to the next compartment
  for (let i = 0; i < n - 1; i++) { ga[i] = 2 / (c[i].ra + c[i + 1].ra); gp[i] = 2 / (c[i].rp + c[i + 1].rp); }
  // A seal resists longitudinal escape from under the remaining sheath.
  // Add it only at a bare-to-covered interface, leaving exposed channels in place.
  if (p.sealResistance) for (let i = 0; i < n - 1; i++) {
    const a = c[i], b = c[i + 1];
    if ((a.bare && !b.open) || (b.bare && !a.open))
      gp[i] = 1 / (1 / gp[i] + p.sealResistance);
  }
  // Leak voltage chosen so that every channel-bearing patch rests at -80 mV (it is -81 to -90 mV otherwise).
  const gl = new Float64Array(n), el = new Float64Array(n), gna = new Float64Array(n), gk1 = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const A = c[i].area * G;
    if (node[i]) {
      gna[i] = 3 * p.naNode * A; gl[i] = .007 * c[i].area * 1e6;
      const j = gna[i] * S.m[i] ** 3 * S.h[i] * -130 + .01 * p.naNode * A * S.q[i] ** 3 * -130 + .08 * p.kNode * A * S.s[i] * 10;
      el[i] = -80 + j / gl[i];
    } else {
      gl[i] = c[i].gpas; el[i] = -80;
      if (live[i]) {
        gna[i] = c[i].bare ? p.naBare * A : 0; gk1[i] = c[i].kind === 'flut' ? p.kv1 * A * (c[i].bare ? p.bareKv1Scale : 1) : 0;
        const j = gna[i] * S.m[i] ** 3 * S.h[i] * -130 + gk1[i] * S.n[i] ** 8 * S.a[i] * 10;
        el[i] = -80 + j / gl[i];
      }
    }
  }
  const stim = c.findIndex(q => q.node === p.stimNode), nodeAt = c.flatMap((q, i) => q.node >= 0 ? [i] : []);
  const arrive = new Float64Array(p.nodes).fill(NaN), peak = new Float64Array(p.nodes).fill(-80);
  const tstop = p.tstop || 25, frames = [], X = new Float64Array(n), Y = new Float64Array(n);
  const A1 = new Float64Array(n), B1 = new Float64Array(n), C1 = new Float64Array(n), D1 = new Float64Array(n);
  const T = gateTable(dt, [qm, qh, qm, qs, qk, qk, qk * .016]);
  // Flat copies of what the inner loop needs.
  const cmdt = Float64Array.from(c, q => q.cm / dt), cy = Float64Array.from(c, q => q.cmy / dt), gy = Float64Array.from(c, q => q.gmy);
  const open = Uint8Array.from(c, q => q.open ? 1 : 0), isNode = Uint8Array.from(node, Number), hasK = Uint8Array.from(gk1, z => z ? 1 : 0), hasNa = Uint8Array.from(gna, z => z ? 1 : 0);
  const gks = Float64Array.from(c, (q, i) => node[i] ? .08 * p.kNode * q.area * G : 0), gle = Float64Array.from(gl, (z, i) => z * el[i]);
  const liveAt = Int32Array.from(live.flatMap((z, i) => z ? [i] : [])), { m, h, q: P, s: K, n: O, a: Aa, b: Ab } = S;
  let t = 0, step = 0, last = nodeAt[p.nodes - 3], quiet = 0;
  for (; t < tstop; step++) {
    if (record && step % record === 0) frames.push({ t, v: Float32Array.from(v, (z, i) => z - u[i]) });
    // gates (exponential Euler), half a step offset from the voltages
    for (let j = 0; j < liveAt.length; j++) {
      const i = liveAt[j];
      let z = (v[i] - u[i] - LO) / STEP; z = z < 0 ? 0 : z > N - 2 ? N - 2 : z;
      const k = z | 0, w = z - k, x = 1 - w, a = k * W, b = a + W;
      const go = (y, g) => { const e = x * T[a + g] + w * T[b + g]; return e + (y - e) * (x * T[a + g + 1] + w * T[b + g + 1]); };
      if (hasNa[i]) { m[i] = go(m[i], 0); h[i] = go(h[i], 2); }
      if (isNode[i]) { P[i] = go(P[i], 4); K[i] = go(K[i], 6); }
      else if (hasK[i]) { O[i] = go(O[i], 8); Aa[i] = go(Aa[i], 10); Ab[i] = go(Ab[i], 12); }
    }
    // backward Euler for (v,u): block tridiagonal with diagonal off-diagonal blocks, solved by block elimination
    let p11 = 0, p12 = 0, p22 = 0, px = 0, py = 0;
    for (let i = 0; i < n; i++) {
      const cm = cmdt[i], L = i ? ga[i - 1] : 0, R = i < n - 1 ? ga[i] : 0, l = i ? gp[i - 1] : 0, r = i < n - 1 ? gp[i] : 0;
      let g = gl[i], e = gle[i];
      if (hasNa[i]) { const z = gna[i] * m[i] * m[i] * m[i] * h[i]; g += z; e += z * 50; }
      if (isNode[i]) {
        const z = gna[i] / 300 * P[i] * P[i] * P[i], w = gks[i] * K[i]; g += z + w; e += z * 50 - w * 90;
      } else if (hasK[i]) { const o2 = O[i] * O[i], o4 = o2 * o2, z = gk1[i] * o4 * o4 * (.18 * Aa[i] + .82 * Ab[i]); g += z; e -= z * 90; }
      const mem = cm + g, vm = v[i] - u[i];
      let a = mem + L + R, b = -mem, d = open[i] ? 1e9 : mem + l + r + cy[i] + gy[i];
      let fx = cm * vm + e, fy = -cm * vm - e + cy[i] * u[i];
      if (i === stim && t < .1) fx += p.pulse;
      if (i) { // subtract M * inverse(previous) * M, with M = diag(L,l)
        a -= L * L * p11; b -= L * l * p12; d -= l * l * p22;
        fx += L * (p11 * px + p12 * py); fy += l * (p12 * px + p22 * py);
      }
      const D = a * d - b * b; p11 = d / D; p12 = -b / D; p22 = a / D; px = fx; py = fy;
      A1[i] = p11; B1[i] = p12; C1[i] = p22; X[i] = fx; Y[i] = fy;
    }
    for (let i = n - 1; i >= 0; i--) {
      const fx = X[i] + (i < n - 1 ? ga[i] * v[i + 1] : 0), fy = Y[i] + (i < n - 1 ? gp[i] * u[i + 1] : 0);
      v[i] = A1[i] * fx + B1[i] * fy; u[i] = B1[i] * fx + C1[i] * fy;
    }
    t += dt;
    let top = -80;
    for (let k = 0; k < p.nodes; k++) {
      const z = v[nodeAt[k]]; if (z > peak[k]) peak[k] = z; if (z > top) top = z;
      if (z > -20 && isNaN(arrive[k])) arrive[k] = t;
    }
    if (!record) {
      if (!isNaN(arrive[p.nodes - 3])) break;
      quiet = t > .5 && top < -45 ? quiet + dt : 0; if (quiet > 3) break; // nothing left that could fire
    }
  }
  return { arrive, peak, passed: !isNaN(arrive[p.nodes - 3]), t, frames, x: c.map(q => q.x), nodeAt, cells: c };
}
export function speed(opts) { // m/s between two healthy nodes well away from the ends
  const r = run(opts), [, , delta] = FIBRES[{ ...DEFAULTS, ...opts }.fibre];
  return r.passed ? delta * 8 / 1000 / (r.arrive[16] - r.arrive[8]) : 0;
}
// What happened to one signal: 'passed', 'lost' at the damage, or 'unstarted' (it never reached the damage).
export function outcome(opts) {
  const r = run(opts), at = { ...DEFAULTS, ...opts }.damagedAt;
  return r.passed ? 'passed' : isNaN(r.arrive[at - 2]) ? 'unstarted' : 'lost';
}
// Temperature above which the signal is lost at the damage, by bisection between lo and hi.
// where: 'inside' (found); 'below' (already lost at lo); 'unstarted' (never starts at lo);
// 'above': the damage is no longer what limits the fibre. Either the signal still passes at hi,
// or the healthy part fails to start it first. The true value is then at least t.
export function* blockSearch(lo = 20, hi = 60, tol = .02) { // yields temperatures, is sent outcomes
  const first = yield lo;
  if (first !== 'passed') return { t: lo, where: first === 'lost' ? 'below' : 'unstarted' };
  // Climb in 2 degree steps to the first loss: a few fibres lose the signal and get it back when hotter still.
  let last, top = lo;
  do {
    if (top >= hi) return { t: hi, where: 'above' };
    lo = top; top = Math.min(hi, lo + 2); last = yield top;
  } while (last === 'passed');
  while (top - lo > tol) { const m = (lo + top) / 2, r = yield m; if (r === 'passed') lo = m; else { top = m; last = r; } }
  return { t: (lo + top) / 2, where: last === 'lost' ? 'inside' : 'above' };
}
export function blockTemp(opts, lo, hi, tol) {
  const s = blockSearch(lo, hi, tol); let q = s.next();
  while (!q.done) q = s.next(outcome({ ...opts, temp: q.value }));
  return q.value;
}
