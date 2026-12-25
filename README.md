# Half a Degree

**Warmth can silence a damaged nerve fibre. Which repair protects it best? In our simulation, rebuilding the myelin wins only when almost none is left and it has barely pulled back.**

In a simulated limb nerve fibre, with its myelin first thinned until the signal fails at 37.5 °C, rebuilding the myelin layers wins when the myelin has barely pulled back from the node (95% of 300 parameter sets). Covering the bare ends wins when it has pulled back a lot (98% of the 206 sets that could be matched). In those fibres a small gap always came with almost no myelin (about 2% of its layers). When we then set thickness separately, the flip appeared only at 2%. With 10% or more left, covering the ends won more often at every length. A thinner, central-sized fibre showed the same flip with two damaged stretches, but not with one.

Some people with multiple sclerosis (MS) see or move worse when they get warm and recover when they cool. This is called Uhthoff's phenomenon. In one study, warming eight people with MS by 0.8 °C worsened an eye-movement problem, and cooling reversed it (Davis et al. 2008). One likely reason is heat block: warm sodium channels shut sooner, so each node gives a shorter push, and a damaged stretch may not be set off.

The page lets you warm one fibre, watch the signal die, and price each repair in degrees.

[Live page](https://anishmanchanda.github.io/hack-neuroquest-exploring-the-science-of-the-mind/) · [Code](https://github.com/anishmanchanda/hack-neuroquest-exploring-the-science-of-the-mind) · [Narrated video](https://youtu.be/lf1l4m5FPXg) · [Slides](media/deck.pdf) · [Study rules and history](docs/STUDY.md) · [Submission text](SUBMISSION.md)

## Run it

You need Python 3 to serve the page and Node 18 or newer for the tests. Nothing else is installed, and it works offline.

```bash
./test.sh
./run.sh   # then open http://localhost:8000, or set PORT
```

Open the served URL in a modern browser with module workers. Select **37.8 °C** to block the signal. Try **Restore all layers**, then **Undo**. Select each example at the top to compare what the two repairs buy. The class exercise asks students to predict a result before the explanation appears.

It is a static page: any web server can host this folder as it is.

## What we found

These fibres were each thinned until they fail at 37.5 °C (at 5 µm, typically about 2% of the layers left). At 5 µm, adding layers usually buys more heat margin. At 30 µm, covering the ends usually wins. In between, neither repair won consistently. Using the same draws at both extremes, the winner flipped in **201 of 204** pairs within 0.1 °C of the target at both ends. This stricter exploratory comparison excludes 94 unmatched draws and two with unusual baselines.

### Thickness and pull-back, set separately

We added this test after seeing the main results, because calibrating every fibre to 37.5 °C ties the two kinds of damage together. It uses the first 100 parameter sets. Numbers are sets won out of 100, and the rest are ties.

| Layers left | 5 µm uncovered | 15 µm | 30 µm |
|---|---|---|---|
| 2% | Layers 95, ends 0 | Layers 59, ends 39 | Layers 10, ends 90 |
| 5% | Layers 10, ends 70 | Layers 0, ends 98 | Layers 0, ends 100 |
| 10% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |
| 20% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |
| 40% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |

So the flip needs nearly stripped myelin. At 5 µm with 10% or more left, only 1 to 7 of 100 unrepaired fibres lost the signal at 42 °C, so few of them need a repair at all. Run `node bench/thickness.mjs`.

<details><summary>All five repairs in the main study</summary>

Shares are of parameter sets matched to a target of 37.5 °C, with the two unusual baselines retained under the original rule.

| Uncovered at each end | 5 µm | 15 µm | 30 µm |
|---|---|---|---|
| **Restoring all layers beats covering the ends** | 95% | 25% | 1% |
| Covering the ends beats blocking Kv1 | 99% | 99% | 99% |
| Doubling the layers beats blocking Kv1 | 99% | 96% | 75% |
| Blocking Kv1 buys at least 1 °C | 6% | 28% | 30% |
| Median gain: restore layers | 15.7 °C | 7.3 °C | 3.0 °C |
| Median gain: double the layers | 7.7 °C | 3.8 °C | 1.6 °C |
| Median gain: cover the ends | 5.7 °C | 11.6 °C | 19.2 °C |
| Median gain: 25% more sodium channels | 5.4 °C | 4.4 °C | 3.5 °C |
| Median gain: block Kv1 | 0.2 °C | 0.4 °C | 0.5 °C |
| Sets that could be matched, of 300 | 300 | 292 | 206 |

- **Barely pulled back (5 µm):** rebuilding the layers wins, when only about 2% of the layers remain.
- **In between (15 µm):** too uncertain to call.
- **Pulled back a lot (30 µm):** covering the ends wins. New layers do not insulate membrane they do not cover.
- **Blocking Kv1**, a potassium channel, usually buys less than 1 °C, even with every channel closed.

</details>

In a follow-up with the first 40 sets at eight lengths, the median gains cross between 10 and 12 µm.

## Does it hold in other fibres?

MS affects thinner fibres in the brain, spinal cord and optic nerves, often in more than one place. We varied fibre size and the number of damaged stretches. Our thin model uses hypothetical central-sized geometry and peripheral channel kinetics.

In the thin model, the preferred repair switched between 2 and 30 µm in **12 of 24** paired draws with one damaged stretch and **40 of 40** with two. These are different subsets of 60 draws. Only **7 of 60** matched in both configurations at both lengths, too few to isolate the effect of adding a second stretch. See [the paired analysis](docs/STUDY.md#paired-endpoints).

<details><summary>All lengths and structural changes</summary>

Each entry is how often restoring the layers beat covering the ends, with the number of sets matched out of 60. Fewer than 20 is called too few.

- **Limb fibre, two stretches: it flips, sooner.** 2 µm: 98% (60), 5 µm: 31% (59), 8 µm: 2% (57), 10 µm: 0% (52), 12 µm: 0% (48), 15 µm: 0% (42), 20 µm: too few (19)
- **Central-sized fibre, two stretches: it flips, later.** 2 µm: 100% (59), 5 µm: 88% (59), 10 µm: 47% (58), 15 µm: 13% (55), 20 µm: 6% (49), 30 µm: 0% (40)
- **Central-sized fibre, one stretch: no full flip.** 2 µm: 100% (26), 5 µm: 100% (27), 10 µm: 96% (27), 15 µm: 83% (29), 20 µm: 77% (30), 30 µm: 63% (32)

So the direction is the same everywhere: the more membrane is bare, the less often restoring the layers wins. The length where the answer changes depends on the fibre, and with one stretch in a central-sized fibre restoring the layers still won more often than not at 30 µm. Fewer than 33 of 60 sets could be matched there.

We also changed one thing at a time in the limb fibre. This counts the sets where layers won at 5 µm **and** covering won at 30 µm, out of those matched at both:

| Change | Flips |
|---|---|
| None | 29/29 |
| Thin geometry, 2 µm | 9/14 |
| Sodium channels on the bare membrane | 31/38 |
| Two damaged stretches | 2/2 (too few to judge) |
| Extra seal at the myelin edge | 32/33 |
| No Kv1 on the bare membrane | 32/33 |
| Extra seal and no bare Kv1 | 34/35 |

</details>

## Who could use it

- **Neuroscience classes.** Students predict the effect of warming, test a repair, and check whether either repair reliably wins in the middle case. Answers stay on the page.
- **Researchers planning an experiment.** The plots let a lab inspect how the repair comparison varies with exposed length, and how many cases were excluded at each length.

No class or lab has tried it yet, so we have no feedback to report.

## How it works

`src/fibre.js` solves the McIntyre-Richardson-Grill (2002) model of a mammalian motor nerve fibre: 21 nodes, with the voltage inside the fibre and under the myelin tracked separately. We added Kv1 channels beside each node (rates from Hallermann et al. 2012). One stretch is damaged in two ways: fewer myelin layers, and myelin pulled back from the node. We retuned the leak voltage of each patch with channels so that it rests at −80 mV whatever channels it has.

To find the block temperature, it warms the fibre in 2 °C steps until the signal is lost, then narrows that step to 0.02 °C. Everything runs in web workers in your browser. There is no trained model and no outside service.

| Repair | What changes |
|---|---|
| Restore all layers | full myelin, ends still uncovered |
| Double the layers | twice the layers that were left |
| Cover the ends | no uncovered membrane, myelin still thin |
| Block Kv1 | every Kv1 channel closed, more than any safe drug does |
| More sodium channels | 25% more at the nodes |

## Checks

| Pass mark | Result |
|---|---|
| Speeds within 10% of another implementation of the same model | Pass at our settings, but not like for like: signals are at most 9.1% slower over nine fibre sizes. That code uses 20.4 mV in its sodium activation rate and we use 21.4, from ModelDB. With its constant the gap is up to 13.0%, which misses the mark. On its undivided grid, with its constant and our time step, ours is 1.2 to 1.7% faster, so most of the gap comes from our finer grid (`node bench/sodium.mjs`) |
| A healthy fibre conducts from 20 to 42 °C | Pass. The 10 µm fibre conducted at every degree from 20 to 50 °C |
| Block temperature falls as myelin thins | Pass |
| Blocking Kv1 raises the block temperature | Pass. By 0.5 to 0.9 °C in three damaged fibres |
| At least one ranking of repairs holds in 90% of sets | Pass, see the table above |

**We got this wrong once.** An earlier version used a coarser time step. Its signals were up to 15.4% slower, which missed the mark, and we misreported that as 10 to 11%. The current results use a 0.00125 ms step and six subdivisions. The study and follow-ups were rerun at those settings. No verdict changed. A test now recomputes the gap and fails if this page quotes a different one.

**Grid error.** A finer grid and time step still move block temperatures by up to 0.3 °C.

**Rat experiments.** Blocking potassium channels raised the block temperature of most damaged fibres in rats (Bostock, Sears & Sherratt 1981). The model agrees: it rose in 266/300, 287/292 and 204/206 sets at 5, 15 and 30 µm. This checks the direction only.

**An earlier simulation.** Koles & Rasminsky (1972) report that signals passed one damaged stretch until its myelin fell below 2.7% of normal. Our 10 µm fibre is in the same range: with no pull-back it fails at 41.1 °C with 2% left and at 36.3 °C with 1.5% left. Their fibre and temperature may differ, so this is a rough comparison.

**Measured scales.** The simulated healthy 10 µm fibre gains 1.34 m/s per °C over 29–37 °C. This is 10.5% lower than the published human median motor coefficient of 1.5 m/s per °C of skin warming (Halar et al.), measured at skin temperatures of about 26 to 33 °C. At 37 °C it conducts at 47.18 m/s versus 60 m/s from Hursh’s approximate diameter rule for cat fibres, 21.4% lower. These are external comparisons with different temperature sites, fibre populations and species. The 10% solver pass mark applies only to the implementation comparison above. We have no quantitative experimental validation of heat block or repair shifts in damaged fibres. See [calculations and limits](docs/STUDY.md#external-scale-checks).

## What it can't tell you

- Anything about a person, or whether a treatment works.
- The exact temperature in MS. Our central-sized fibre uses round-number sizes of our own and borrows its channels from limb nerve.
- How many Kv1 channels real fibres have. We found no count, so the study varies it 100-fold.
- What happens over time, such as new sodium channels growing along bare membrane.

<details><summary>Small print on the main table</summary>

- At 30 µm, 94 sets could not be matched because the signal was lost at 37.5 °C even with full myelin. At 15 µm it was 8. Leaving them out favours restoring the layers, which could not have helped them.
- Some gains are lower limits, because the repaired fibre still worked at 60 °C, where the search stops, or the healthy part failed first. At 30 µm this applies to covering the ends in 80 of 206 sets.
- Two sets at 5 µm lose the signal below the 37.5 °C they were solved for (by 0.3 and 2.5 °C), because it returns as they warm further. They are included. Without them the 95% stays 95%.
- Covering the ends also hides the Kv1 channels, so part of its lead over blocking them is built in.
- We chose the ranges ourselves before the first run. Different ranges would give different percentages.

</details>

Heat block in simulated damaged fibres has been studied since the 1970s (Koles & Rasminsky 1972; Schauf & Davis 1974; Stephanova 1989). What we add is one shared unit for repairs, and a test of which rankings survive uncertain parameters.

## Reproduce the results

Run in this order. On a busy eight-core laptop the slow ones take tens of minutes.

```bash
node bench/check.mjs      # results/checks.json
node bench/study.mjs      # results/study.json, slow
node bench/extend.mjs     # results/extension.json, slow, needs study.json
node bench/general.mjs    # results/general.json, slow
node bench/blockade.mjs   # results/blockade.json, needs the first two
node bench/thickness.mjs  # results/thickness.json, about 2 minutes with WORKERS=6
node bench/sodium.mjs     # results/sodium.json, needs checks.json
```

Set `WORKERS=6` to use more cores. If Node cannot read a parent folder in a sandbox, add `--preserve-symlinks --preserve-symlinks-main`.

## Sources

The full list, with links, is at the bottom of the page.

- McIntyre, Richardson & Grill (2002). J Neurophysiol 87:995. doi:10.1152/jn.00353.2001. Parameters from ModelDB 3810.
- Hallermann, de Kock, Stuart & Kole (2012). Nat Neurosci 15:1007. doi:10.1038/nn.3132. Voltage shifts from Cohen et al. (2020), ModelDB 260967.
- Koles & Rasminsky (1972). J Physiol 227:351. doi:10.1113/jphysiol.1972.sp010036
- Schauf & Davis (1974). J Neurol Neurosurg Psychiatry 37:152. doi:10.1136/jnnp.37.2.152
- Stephanova (1989). Biol Cybern 60:439. doi:10.1007/BF00204699
- Davis et al. (2008). Neurology 70:1098. doi:10.1212/01.wnl.0000291009.69226.4d
- Bostock, Sears & Sherratt (1981). J Physiol 313:301. doi:10.1113/jphysiol.1981.sp013666
- Frankenhaeuser & Moore (1963). J Physiol 169:431. doi:10.1113/jphysiol.1963.sp007269
- Halar, DeLisa & Soine (1983). Nerve conduction studies in upper extremities: skin temperature corrections. Arch Phys Med Rehabil 64:412–416.
- Hursh (1939). Conduction velocity and diameter of nerve fibers. Am J Physiol 127:131–139. doi:10.1152/ajplegacy.1939.127.1.131
- Speed check: [ROsorioL/tsins-model](https://github.com/ROsorioL/tsins-model), `mrg_validation.csv`.

## AI use

Claude (Anthropic) and OpenAI Codex wrote the code, tests and text, and Claude chose the idea. Anish Manchanda set up and directs the automated system that built this, set its rules and limits, and authorised the entry. The page itself uses no AI. The video's voice is synthetic. See [DISCLOSURES.md](DISCLOSURES.md) and [REUSED.md](REUSED.md). MIT licence.
