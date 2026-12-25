# The uncertainty study: rules and history

The rules below were written on 25 December 2026, before the study was run. The two corrections were added later, as dated.

**Question.** Take a fibre that loses its signal at 37.5 °C, just above body temperature. Which full repair buys the most heat margin, and does the order survive not knowing the true parameters?

**Draws.** 300 parameter sets, seed 20261225. Each value is drawn evenly from its range unless noted:
fibre diameter 5.7, 7.3, 8.7, 10 or 11.5 um; Q10 of sodium activation 1.7-2.5; of sodium inactivation 2.5-3.3; of slow potassium 2.5-3.5; of Kv1 2.5-3.5; Q10 of maximum conductance 1.0-1.5; Kv1 density 0.01-1 S/cm2 (even on a log scale); nodal sodium channels 70-130% and slow potassium 50-150% of the published value; fluid resistance 0.5-0.9 MOhm um.

**Damage.** Membrane uncovered at both ends of one internode by 5, 15 or 30 um. For each draw, the myelin layers left in that internode are solved so that the signal is lost at exactly 37.5 °C. If no value between 0.2% and 100% does that, the case is counted as "not reachable" and left out of the rankings; the count is reported.

**Repairs, one at a time.** (1) all layers put back, membrane still uncovered; (2) layers left doubled; (3) membrane fully covered again, layers still thin; (4) Kv1 completely blocked, the most any such drug could do; (5) 25% more nodal sodium channels. Gain = new block temperature - 37.5. The search stops at 60 °C; anything still passing there counts as "at least 22.5 °C".

**Tests.** Each is a claim about pairs within the same draw, for each uncovered length: A. doubling the layers beats blocking Kv1. B. covering the membrane beats blocking Kv1 (expected, because covering also hides Kv1). C. putting all layers back beats covering the membrane. D. blocking Kv1 alone gives at least 1 °C. A claim "holds" at 90% of reachable draws or more, and is "against" at 10% or less. Everything between is reported as uncertain.

**Correction before the results (25 Dec 2026).** The first run of this study was stopped partway and its output deleted. Near 60 °C the test pulse fails to start even in a healthy fibre, and the search recorded that as "no answer", which counted as losing every comparison. Only an 8-draw trial had been looked at. Now a repair that moves the limit from the damage to the healthy fibre counts as "at least" that gain, and two such repairs tie. Draws, seed, ranges, repairs and claims are unchanged.

**Second correction (25 Dec 2026, after one full run).** The first full run flagged 13, 11 and 6 draws (5, 15, 30 um) with no usable answer, and 2 draws whose block temperature came out as 60 °C although they were solved to fail at 37.5 °C. Causes: (a) the 2 nA test pulse was too weak to start a signal in thick, cool fibres, so it is now 4 nA (in 9 unaffected draws this moved block temperatures by 0.03 °C or less); (b) in those 2 draws the signal is lost over about 6 °C and returns when hotter, and the search only looked at the two ends. It now climbs in 2 °C steps to the first loss. A gap narrower than 2 °C could still be missed. The study was rerun in full; draws, seed, ranges, repairs and claims are unchanged. The first full run's results had been seen.

## Did the second correction change the answers?

No verdict changed. The first run's summary is in [`results/study-first-run.json`](../results/study-first-run.json).

| Uncovered | Claim | First full run | Corrected run |
|---|---|---|---|
| 5 µm | A | 93.5% (holds) | 99.3% (holds) |
| 5 µm | B | 92.5% (holds) | 98.7% (holds) |
| 5 µm | C | 92.2% (holds) | 94.7% (holds) |
| 5 µm | D | 7.1% (against) | 6.0% (against) |
| 15 µm | A | 90.9% (holds) | 95.9% (holds) |
| 15 µm | B | 94.1% (holds) | 99.3% (holds) |
| 15 µm | C | 25.9% (uncertain) | 26.2% (uncertain) |
| 15 µm | D | 28.3% (uncertain) | 27.9% (uncertain) |
| 30 µm | A | 72.0% (uncertain) | 76.1% (uncertain) |
| 30 µm | B | 94.0% (holds) | 99.0% (holds) |
| 30 µm | C | 1.0% (against) | 1.0% (against) |
| 30 µm | D | 30.0% (uncertain) | 29.4% (uncertain) |

In the corrected run, two sets at 5 µm still started above 37.5 °C (by 0.5 and 2.7 °C). They are included.

## Exploratory follow-up after the main results

These analyses respond to review. The original study, questions and verdicts are unchanged. Run `node bench/extend.mjs` in the project root. It reuses the first 40 parameter draws, retaining their three original cases and running the same matching and repair search at 8, 10, 12, 20 and 25 µm. The smaller sample keeps the additional simulations practical. All new variant values are hypothetical sensitivity probes.

The plot includes draws with an interior baseline within 0.1 °C of 37.5 °C and a value or lower bound for each repair. Gains are relative to the target. At each length, sort the recorded gains, keeping lower bounds at their recorded values. Take zero-based ranks floor(p × n) for p = 0.25, 0.50 and 0.75. This can understate gains. Bands describe variability among matched draws, not confidence intervals. The crossover bracket is the first adjacent pair of tested lengths where the median lead changes from layers to covering. Lines between points are visual guides.

Re-solve the remaining myelin separately at 5 and 30 µm under each change below, leaving unmentioned parameters as drawn. Score a switch only within a draw that matches at both ends, using the same baseline rule and requiring both repairs to give a result at both lengths. A strict win requires exceeding a competitor whose gain is known. If both hit limits, neither wins. This endpoint test cannot locate the crossing for an individual fibre.

- Thin geometry approximates one feature of central fibres. Outer diameter 2 µm, axon 1.3 µm, node 1 µm, internode 200 µm, juxtaparanode 32 µm, 20 layers. The pulse is scaled down to 1 nA. Channel kinetics remain peripheral. This is an extrapolation beyond the speed check.
- Add fast sodium conductance of 0.03 S/cm² on bare membrane only, one percent of nominal nodal density. Re-covering removes it.
- Damage two consecutive internodes equally. Each repair acts on both.
- Independently vary resistance to current escaping under the sheath at each bare-to-covered interface (add 0 or 100 MΩ in series) and the density of Kv1 on bare juxtaparanodal membrane (original or zero). An intact edge has the original geometry. This tests an electrical proxy for the seal. Exposed membrane capacitance remains present even with the extra resistance.

See [raw follow-up cases](../results/extension.json) and [summary code](../src/crossover.js). Draw indices link to parameters in [the original study](../results/study.json). Match failures can select very different subsets, especially with consecutive damage.

### Comparison with experiment

Run `node bench/blockade.mjs` to regenerate [the comparison](../results/blockade.json). Bostock, Sears & Sherratt (1981), doi:10.1113/jphysiol.1981.sp013666, reported a rise in block temperature in most demyelinated rat fibres. We operationalized “most” as more than half, counting a rise only above our 0.02 °C search tolerance. For each original length compare the Kv1-free threshold to the same draw’s actual baseline, excluding unmatched or censored pairs. Repeat for the three exposed checks on both grids. Search tolerance is distinct from discretization error. The direction was already known when we chose this check. Individual measurements and a matched drug protocol are unavailable here, so no experimental effect size or error estimate is claimed.
