# Half a Degree

**A damaged nerve fibre can carry a signal at one temperature and lose it half a degree higher.** This page lets you warm one, watch the signal die, and see how many degrees each repair would buy back.

Many people with multiple sclerosis see or move worse when they get warm and recover when they cool. This is called Uhthoff's phenomenon. In one study, warming eight people with MS by 0.8 °C was enough to worsen an eye-movement problem, and cooling reversed it (Davis et al. 2008). One likely reason is heat block: warm channels shut sooner, so each node of the fibre delivers a shorter pulse, and a stretch with damaged myelin may not be set off.

![The page, showing a signal lost at the damage](docs/top.jpg)

[Open the local demo](http://localhost:8000/) · [Watch the silent walkthrough](docs/demo.mp4) · [Download the source after starting the server](http://localhost:8000/source.zip)

## Run it

You need Python 3 to serve the page, and Node 18 or newer for the tests. There is nothing to install.

```bash
./test.sh
./run.sh   # then open http://localhost:8000
```

Run from the checkout root. For a different port use `PORT=11144 ./run.sh` and open `http://localhost:11144/`. The links on the page use that same port. The server creates `source.zip` from the project files each time it starts. The demo, [video](docs/demo.mp4) and [repository](./) are local. There is no public deployment. The page, server and tests need no packages or API keys. If Node cannot resolve a restricted parent directory in a sandbox, run the benchmark commands with `node --preserve-symlinks --preserve-symlinks-main` in place of `node`. The test script already supplies these flags.

## What is new here

Heat block in simulated damaged fibres has been studied since the 1970s (Koles & Rasminsky 1972; Schauf & Davis 1974; Stephanova 1989). We add two things:

1. **One unit for every repair.** Each repair is priced by how many degrees it moves the temperature at which the signal is lost.
2. **A test of what we can trust.** Many of the model's numbers are uncertain. We drew 300 sets of them and checked which comparisons between repairs still held.

## What we found

The best repair depends on how far the myelin has pulled back. Shares are of the parameter sets that could be matched to a block at 37.5 °C.

| Uncovered at each end | 5 µm | 15 µm | 30 µm |
|---|---|---|---|
| Restoring all layers beats covering the ends | 95% | 26% | 1% |
| Covering the ends beats blocking Kv1 | 99% | 99% | 99% |
| Doubling the layers beats blocking Kv1 | 99% | 96% | 76% |
| Blocking Kv1 buys at least 1 °C | 6% | 28% | 29% |
| Median gain: restore layers | 15.2 °C | 7.3 °C | 3.1 °C |
| Median gain: double the layers | 7.5 °C | 3.7 °C | 1.6 °C |
| Median gain: cover the ends | 5.6 °C | 11.2 °C | at least 18.4 °C |
| Median gain: 25% more sodium channels | 5.3 °C | 4.4 °C | 3.5 °C |
| Median gain: block Kv1 | 0.2 °C | 0.4 °C | 0.5 °C |
| Sets that could be matched, of 300 | 300 | 290 | 201 |

- **Barely pulled back:** rebuilding the layers wins.
- **In between (15 µm):** uncertain. Neither wins often enough to call.
- **Pulled back a lot:** covering the ends wins. Rebuilding the layers does much less, about as much as adding sodium channels.
- **Blocking Kv1**, a potassium channel, usually buys less than 1 °C, even with every channel closed. That is small next to the other repairs, but not nothing: warming by 0.8 °C was enough to worsen symptoms in the study above. Covering the ends also hides the Kv1 channels, so part of its lead over blocking them is built in.

Two of the 300 sets at 5 µm started above the 37.5 °C they were solved for (by 0.5 and 2.7 °C), because the signal is lost and then returns as they warm. They are included. Leaving them out moves the shares above by less than one point.

At 30 µm, 99 sets could not be matched because the signal was lost at 37.5 °C even with full myelin. Leaving them out favours restoring the layers, which could not have helped them. Gains are "at least" values when a repaired fibre was still working at 60 °C, where the search stops, or when the healthy fibre failed first.

All numbers are in [`results/study.json`](results/study.json). They describe a simulated fibre, not a treatment.

## Follow-up simulations

The plot after the animation uses the first 40 draws at eight lengths. Median gains for restoring layers and covering ends crossed between **10 and 12 µm**. The shaded middle halves overlap. The crossing is a sample result and the set of matched fibres changes with length.

Among draws matched at both 5 and 30 µm, restoring layers won at the short gap and covering won at the long gap in 28/28 original pairs. The same switch occurred in 9/14 pairs with a hypothetical thin geometry, 30/38 with bare sodium channels, 32/33 with extra seal resistance, 32/33 with exposed Kv1 removed and 34/35 with both edge changes. Only 2/40 matched with two damaged stretches. Both switched, too few to conclude that the result generalizes.

**Experimental comparison.** Bostock, Sears & Sherratt (1981) reported a rise in block temperature in most demyelinated rat fibres under potassium blockade. After removing Kv1, the simulated rise exceeded 0.02 °C in 259/300, 289/290 and 200/201 matched cases at 5, 15 and 30 µm. The three benchmark shifts were +0.48, +0.80 and +0.94 °C, or +0.52, +0.81 and +0.95 °C on a finer grid and time step. This agrees on the majority direction only. The source material here lacks measured shifts for a quantitative comparison, and full Kv1 removal differs from drug exposure.

Reproduce from the saved study with `node bench/extend.mjs` and `node bench/blockade.mjs`. See the [protocol](docs/STUDY.md), [individual simulations](results/extension.json) and [blockade check](results/blockade.json). Both analyses were added after seeing the main results.

## How it works

`src/fibre.js` solves the McIntyre-Richardson-Grill (2002) model of a mammalian motor nerve fibre: 21 nodes, with the voltage inside the fibre and under the myelin tracked separately. We added Kv1 potassium channels beside each node (rates from Hallermann et al. 2012). One stretch between nodes 10 and 11 is damaged in two ways: fewer myelin layers, and myelin pulled back from the node, which uncovers membrane.

**Change to MRG.** We retuned the leak reversal potential separately in every channel-bearing patch so that resting currents balance at −80 mV. This keeps resting voltage fixed even when we change channel densities. It removes any effect those changes would otherwise have on the starting voltage.

To find the block temperature, it warms the fibre in 2 °C steps until the signal is lost, then narrows that step to 0.02 °C. Everything runs in a web worker in your browser.

| Repair | What changes |
|---|---|
| Restore all layers | full myelin, ends still uncovered |
| Double the layers | twice the layers that were left |
| Cover the ends | no uncovered membrane, myelin still thin |
| Block Kv1 | every Kv1 channel closed, more than any safe drug does |
| More sodium channels | 25% more at the nodes |

## Checks

`node bench/check.mjs` writes the results for the first four checks to [`results/checks.json`](results/checks.json) in about a minute, and `node bench/study.mjs` runs the fifth in about 15 minutes on four cores.

| Pass mark | Result |
|---|---|
| Signal speeds within 10% of another implementation of the same model | Pass on the published grid: worst gap 3.4% over nine fibre sizes. **On the finer grid used for the results, signals are 10 to 11% slower**, at or just past the mark |
| A healthy fibre conducts from 20 to 42 °C | Pass. It conducted at every degree tested from 20 to 50 °C |
| Block temperature falls as myelin thins | Pass |
| Blocking Kv1 raises the block temperature | Pass. By 0.5 to 0.9 °C in three damaged fibres |
| At least one ranking of repairs holds in 90% of parameter sets | Pass. Restoring the layers beats covering the ends in 95% of sets at 5 µm and 1% at 30 µm |

**Accuracy.** Across six damaged fibres the published grid gave block temperatures about 2 to 5 °C higher than the six-way split used here (2.23 to 4.58 °C).  A finer grid and time step still move them by up to about 0.3 °C.

**What we changed along the way.**
- Thinning the myelin alone left the Kv1 channels hidden, so blocking them did nothing. We then added the second kind of damage, uncovered membrane.
- The study was corrected twice, and we had seen the first full run's results before the second correction. The questions, ranges and random seed never changed, and neither did any verdict. [docs/STUDY.md](docs/STUDY.md) has the full history.

## What it can't tell you

- Anything about a person, or whether a treatment works. It is one fibre with one damaged stretch.
- The exact temperature in MS. MS affects the brain, spinal cord and optic nerves. This model is of a much thicker nerve fibre in a limb.
- How many Kv1 channels real fibres have. We found no count, so the study varies it 100-fold.
- What happens over time. Damaged fibres can grow new sodium channels along bare membrane. Only the follow-up variant adds a fixed density there.

The ranges in the study are our own choices, made before it was run. Different ranges would give different percentages.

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
- Speed check: [ROsorioL/tsins-model](https://github.com/ROsorioL/tsins-model), `mrg_validation.csv`.

Claude and OpenAI Codex wrote the code. See [DISCLOSURES.md](DISCLOSURES.md). MIT licence.
