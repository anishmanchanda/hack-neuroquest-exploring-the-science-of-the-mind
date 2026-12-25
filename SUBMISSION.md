# Submission text

## Project title
Half a Degree

## Short description
A damaged nerve fibre can carry a signal at one temperature and lose it half a degree higher. Warm a simulated one, watch the signal die, and see how many degrees each repair would buy back.

## Local links

Run `./run.sh` from the repository first. These materials are packaged for local review.

- Demo: [Local simulation](http://localhost:8000/)
- Code: [Repository files](./) · [Local source archive](http://localhost:8000/source.zip)
- Video: [Silent walkthrough](docs/demo.mp4)

## Project description

**Scientific background.** Nerve signals jump between gaps in the fibre's myelin insulation. Many people with multiple sclerosis, a disease that damages myelin, see or move worse when they get warm and recover when they cool. This is Uhthoff's phenomenon. In one study, warming eight people with MS by 0.8 °C worsened an eye-movement problem, and cooling reversed it [6]. One likely reason is heat block: warm sodium channels shut sooner, so each node delivers a shorter pulse, and a damaged stretch may not be set off.

**Motivation.** Models of heat block go back to the 1970s [3][4][5]. Different repairs, such as rebuilding myelin or blocking potassium channels, are hard to compare because each changes something different. We asked: how many degrees of safety does each one buy, and can we trust the ranking when many of the model's numbers are uncertain?

**Method.** We solved the McIntyre-Richardson-Grill model of a mammalian motor nerve fibre [1] from its published equations, and added the Kv1 potassium channels that sit under the myelin [2]. One stretch is damaged in two ways: thinner myelin, and myelin pulled back from the node, as seen in a mouse model of MS [7]. We find the temperature at which the signal is lost, then apply one repair at a time and measure how far that temperature moves.

We retuned each channel-bearing patch’s leak reversal potential to keep it at −80 mV at rest. On the published grid, signal speeds are within 3.4% of another implementation of the same model. The results use a finer grid, where signals are 10 to 11% slower. A healthy fibre conducted at every degree tested from 20 to 50 °C.

For the ranking, we drew 300 sets of uncertain values and fixed the questions before running the study. We later corrected two faults in it after seeing a first run; no verdict changed (docs/STUDY.md).

**Findings.**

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

**Exploratory follow-up.** The first 40 draws at eight lengths placed the crossover of the median gains between 10 and 12 µm. It was less consistent in a thin geometry, and too few pairs matched to assess consecutive damaged stretches. The direction of the simulated potassium blockade effect agreed with the majority response in rat fibres [11]. Experimental magnitudes remain unverified. See [methods](docs/STUDY.md).

**What it doesn't show.** This is one simulated limb nerve fibre with one damaged stretch. It says nothing about a person or whether a treatment works. The ranges we drew from were our own choices.

## Project materials
- The interactive simulation: [Local simulation](http://localhost:8000/)
- Source code, tests and saved results: [Repository files](./) · [Local source archive](http://localhost:8000/source.zip)
- Screenshots: docs/top.jpg, docs/repairs.jpg, docs/study.jpg, docs/mobile.jpg

## References
1. McIntyre CC, Richardson AG, Grill WM (2002). Modeling the excitability of mammalian nerve fibers: influence of afterpotentials on the recovery cycle. J Neurophysiol 87:995-1006. Parameters read from ModelDB entry 3810. doi:10.1152/jn.00353.2001
2. Hallermann S, de Kock CPJ, Stuart GJ, Kole MHP (2012). State and location dependence of action potential metabolic cost in cortical pyramidal neurons. Nat Neurosci 15:1007-14. Kv1 rates, with the voltage shifts used by Cohen CCH et al. (2020), Cell 180:311-322 (ModelDB entry 260967). doi:10.1038/nn.3132
3. Schauf CL, Davis FA (1974). Impulse conduction in multiple sclerosis: a theoretical basis for modification by temperature and pharmacological agents. J Neurol Neurosurg Psychiatry 37:152-61. doi:10.1136/jnnp.37.2.152
4. Koles ZJ, Rasminsky M (1972). A computer simulation of conduction in demyelinated nerve fibres. J Physiol 227:351-64. doi:10.1113/jphysiol.1972.sp010036
5. Stephanova DI (1989). Model investigations of the temperature dependence of demyelinated and reorganized axonal membrane. Biol Cybern 60:439-43. doi:10.1007/BF00204699
6. Davis SL et al. (2008). Modeling Uhthoff’s phenomenon in MS patients with internuclear ophthalmoparesis. Neurology 70:1098-106. Eight people with MS and this eye-movement problem were warmed by 0.8 °C; it got worse, then recovered on cooling. doi:10.1212/01.wnl.0000291009.69226.4d
7. Fu Y et al. (2011). Paranodal myelin retraction in relapsing experimental autoimmune encephalomyelitis visualized by coherent anti-Stokes Raman scattering microscopy. J Biomed Opt 16:106006. doi:10.1117/1.3638180
8. Craner MJ et al. (2004). Molecular changes in neurons in multiple sclerosis: altered axonal expression of Nav1.2 and Nav1.6 sodium channels and Na+/Ca2+ exchanger. PNAS 101:8168-73. doi:10.1073/pnas.0402765101
9. Goodman AD et al. (2009). Sustained-release oral fampridine in multiple sclerosis: a randomised, double-blind, controlled trial. Lancet 373:732-8. doi:10.1016/S0140-6736(09)60442-6
10. Perge JA et al. (2009). How the optic nerve allocates space, energy capacity, and information. J Neurosci 29:7917-28. doi:10.1523/JNEUROSCI.5200-08.2009
11. Bostock H, Sears TA, Sherratt RM (1981). The effects of 4-aminopyridine and tetraethylammonium ions on normal and demyelinated mammalian nerve fibres. J Physiol 313:301-15. In rat nerve, blocking potassium channels raised the block temperature of most damaged fibres. doi:10.1113/jphysiol.1981.sp013666
12. Frohman TC et al. (2013). Uhthoff’s phenomena in MS: clinical features and pathophysiology. Nat Rev Neurol 9:535-40. doi:10.1038/nrneurol.2013.98
13. Frankenhaeuser B, Moore LE (1963). The effect of temperature on the sodium and potassium permeability changes in myelinated nerve fibres of Xenopus laevis. J Physiol 169:431-7. doi:10.1113/jphysiol.1963.sp007269
14. Speed check: ROsorioL/tsins-model on GitHub, mrg_validation.csv, another implementation of [1]. https://github.com/ROsorioL/tsins-model

## AI disclosure
Claude (Anthropic) and OpenAI Codex wrote the code, tests and text. Claude chose the idea, wrote the nerve model and study, and reviewed and tested the page. The page itself uses no AI. Everything was written for this event, starting on 25 December 2026. See DISCLOSURES.md.

## Optional live presentation script
1. **0:00** Open the page at 37.0 °C. Say: "This is one damaged nerve fibre at normal body temperature. The signal gets through."
2. **0:12** Move the temperature to 37.8 °C. Say: "Now it's 0.8 degrees warmer, as in a study of people with MS. The signal dies here." Point at "lost here".
3. **0:28** Say: "Warm channels shut sooner, so each node gives a shorter push. A healthy fibre has plenty to spare. This one doesn't."
4. **0:38** Scroll to the repairs. Press **Try it** on "Restore all layers", then **Undo**. Say: "Each repair gets a price in degrees."
5. **0:52** Choose **Uncovered ends**. Say: "Change the damage and the best repair changes. Here, putting back the layers does little, and covering the ends does most of the work."
6. **1:05** Scroll to "How sure is this?" Say: "We tried 300 different sets of values. When the myelin has barely pulled back, rebuilding the layers beat covering the ends 95% of the time. When it has pulled back a lot, that fell to 1%. The best repair depends on the damage."
7. **1:20** Scroll to "What this can't tell you". Say: "It's one simulated fibre, not a patient. But it shows why half a degree can matter."
