# Submission text

## Project title
Half a Degree

## Short description
Warmth can silence a damaged nerve fibre. Which repair protects it best? In our simulation, rebuilding myelin wins only when almost none is left and it has barely pulled back.

## Links
- Live page: https://anishmanchanda.github.io/hack-neuroquest-exploring-the-science-of-the-mind/
- Code, tests and saved results: https://github.com/anishmanchanda/hack-neuroquest-exploring-the-science-of-the-mind
- Narrated video: https://youtu.be/lf1I4m5FPXg

## Category
Computational Neuroscience (also fits Neurological Disorders)

## Built with
JavaScript, HTML, CSS, Canvas, Web Workers, Node.js

## Project description

**Main finding.** We simulated a damaged limb nerve fibre and compared two repairs: rebuilding the myelin layers, and covering the bare ends where myelin has pulled back. In 300 sets of uncertain values, each thinned until the signal fails at 37.5 °C, rebuilding won in 95% of 300 matched sets with 5 µm bare, and in 1% of 206 with 30 µm bare. But at 5 µm those fibres had only about 2% of their myelin layers left. So we set thickness separately in 100 sets. The flip appeared only at 2%. With 10% or more left, covering the ends won more often at every length.

**Scientific background.** Nerve signals jump between gaps in the fibre's myelin insulation. Some people with multiple sclerosis (MS), a disease that damages myelin, see or move worse when they get warm and recover when they cool. This is Uhthoff's phenomenon [9]. In one study, warming eight people with MS by 0.8 °C worsened an eye-movement problem, and cooling reversed it [6]. One likely reason is heat block: warm sodium channels shut sooner, so each node gives a shorter push, and a damaged stretch may not be set off.

**Motivation.** Models of heat block go back to the 1970s [3][4][5]. Repairs are hard to compare because each changes something different. We asked how many degrees of safety each one buys, and whether the ranking survives when many of the model's numbers are uncertain.

**Method.** We solved the McIntyre-Richardson-Grill model of a mammalian motor nerve fibre [1] from its published equations and added the Kv1 potassium channels that sit under the myelin [2]. One stretch is damaged in two ways: thinner myelin, and myelin pulled back from the node, as seen in a mouse model of MS [7]. We find the temperature at which the signal is lost, apply one repair at a time, and measure how far that temperature moves. The study's questions and ranges were written before the first full run.

**Checks.** Signals are at most 9.1% slower than in another implementation of the same model [10], inside our 10% pass mark. That check is not like for like: the other code uses a 1 mV different sodium constant. With its constant the gap is up to 13.0%, which misses the mark. On its coarser grid, with its constant and our time step, the two agree within 1.7%. A healthy 10 µm fibre conducted at every degree tested from 20 to 50 °C. Blocking potassium channels raised the block temperature in most simulated fibres, as it did in rats [8]. That checks direction only. The simulated healthy fibre gains 1.34 m/s per °C, 10.5% lower than the published 1.5 m/s per °C coefficient for median motor conduction and skin temperature [11], which was measured over a cooler range. We also compared healthy speeds with a rule for cat fibres [12]. Neither comparison validates the size of the repair gains.

**Thickness and pull-back, set separately.** Sets won out of 100 (the rest are ties). We added this test after seeing the main results.

| Layers left | 5 µm uncovered | 15 µm | 30 µm |
|---|---|---|---|
| 2% | Layers 95, ends 0 | Layers 59, ends 39 | Layers 10, ends 90 |
| 5% | Layers 10, ends 70 | Layers 0, ends 98 | Layers 0, ends 100 |
| 10% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |
| 20% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |
| 40% | Layers 0, ends 80 | Layers 0, ends 98 | Layers 0, ends 100 |

At 5 µm with 10% or more left, only 1 to 7 of 100 unrepaired fibres lost the signal at 42 °C, so few of them need a repair.

**Other findings.** In a follow-up, the winner changed in 201 of 204 parameter sets matched within 0.1 °C of 37.5 °C at both extremes. The median gains cross between 10 and 12 µm of bare membrane in a smaller scan.

<details><summary>Main study results at the 37.5 °C target</summary>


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

Some gains are lower limits, because the repaired fibre still worked at the top of the search.

</details>

**Closer to MS.** We tried a thinner, central-sized fibre with one or two damaged stretches. Between 2 and 30 µm exposed, the winner flipped in 12 of 24 paired draws with one stretch and 40 of 40 with two. Only 7 of 60 draws matched all four conditions. That leaves too few to isolate the effect of adding a stretch.

**Who could use it.** A neuroscience class can predict whether the fibre will fire, warm it, undo a repair and answer a question about uncertainty. We have no classroom feedback yet.

**Corrections.** We corrected the study three times, the last two after seeing results. The last correction fixed a time step that missed our speed mark and a figure we had misreported. No verdict changed. The full history is in docs/STUDY.md.

**What it doesn't show.** This is a simulated fibre, not a patient. It says nothing about whether a treatment works. The central-sized fibre borrows its channels from limb nerve, and we chose the parameter ranges ourselves.

## AI use
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. Claude chose the idea and wrote the nerve model and studies. Anish Manchanda set up and directs the automated system that built this, set its rules and limits, and authorised the entry. The page itself uses no AI. The video's voice is synthetic. No earlier code was reused. Everything was written for this event, starting on 25 December 2026.

## References
1. McIntyre CC, Richardson AG, Grill WM (2002). Modeling the excitability of mammalian nerve fibers: influence of afterpotentials on the recovery cycle. J Neurophysiol 87:995-1006. Parameters read from ModelDB entry 3810. doi:10.1152/jn.00353.2001
2. Hallermann S, de Kock CPJ, Stuart GJ, Kole MHP (2012). State and location dependence of action potential metabolic cost in cortical pyramidal neurons. Nat Neurosci 15:1007-14. Kv1 rates, with the voltage shifts used by Cohen CCH et al. (2020), Cell 180:311-322 (ModelDB entry 260967). doi:10.1038/nn.3132
3. Schauf CL, Davis FA (1974). Impulse conduction in multiple sclerosis: a theoretical basis for modification by temperature and pharmacological agents. J Neurol Neurosurg Psychiatry 37:152-61. doi:10.1136/jnnp.37.2.152
4. Koles ZJ, Rasminsky M (1972). A computer simulation of conduction in demyelinated nerve fibres. J Physiol 227:351-64. doi:10.1113/jphysiol.1972.sp010036
5. Stephanova DI (1989). Model investigations of the temperature dependence of demyelinated and reorganized axonal membrane. Biol Cybern 60:439-43. doi:10.1007/BF00204699
6. Davis SL et al. (2008). Modeling Uhthoff’s phenomenon in MS patients with internuclear ophthalmoparesis. Neurology 70:1098-106. Eight people with MS and this eye-movement problem were warmed by 0.8 °C; it got worse, then recovered on cooling. doi:10.1212/01.wnl.0000291009.69226.4d
7. Fu Y et al. (2011). Paranodal myelin retraction in relapsing experimental autoimmune encephalomyelitis visualized by coherent anti-Stokes Raman scattering microscopy. J Biomed Opt 16:106006. doi:10.1117/1.3638180
8. Bostock H, Sears TA, Sherratt RM (1981). The effects of 4-aminopyridine and tetraethylammonium ions on normal and demyelinated mammalian nerve fibres. J Physiol 313:301-15. In rat nerve, blocking potassium channels raised the block temperature of most damaged fibres. doi:10.1113/jphysiol.1981.sp013666
9. Frohman TC et al. (2013). Uhthoff’s phenomena in MS: clinical features and pathophysiology. Nat Rev Neurol 9:535-40. doi:10.1038/nrneurol.2013.98
10. Speed check: ROsorioL/tsins-model on GitHub, mrg_validation.csv, another implementation of [1]. https://github.com/ROsorioL/tsins-model
11. Halar EM, DeLisa JA, Soine TL (1983). Nerve conduction studies in upper extremities: skin temperature corrections. Arch Phys Med Rehabil 64:412–416.
12. Hursh JB (1939). Conduction velocity and diameter of nerve fibers. Am J Physiol 127:131–139. doi:10.1152/ajplegacy.1939.127.1.131
