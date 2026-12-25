# Disclosures

**AI assistance.** Claude (Anthropic) and OpenAI Codex wrote the code, tests and text in this repository. Claude chose the idea, wrote the nerve model, the checks and the study, and reviewed and tested the page. Codex wrote most of the page and its tests from Claude's written specification.

**AI in the product.** None. The page is a physics simulation. It uses no trained model and no outside service.

**Earlier work.** None. Everything was written for this event, starting on 25 December 2026.

**Libraries.** None in the product. Tests use Node's built-in test runner.

**The nerve model.** Written from scratch in JavaScript from published equations and numbers:
- Fibre shape, node channels and membrane properties: McIntyre, Richardson & Grill (2002), read from [ModelDB 3810](https://modeldb.science/3810).
- Kv1 potassium channel rates: Hallermann et al. (2012), with the voltage shifts used in [ModelDB 260967](https://modeldb.science/260967) by Cohen et al. (2020). That repository's code is licensed CC BY-NC-ND 4.0. We used its published numbers and copied none of its code.
- Speeds used to check our code: `mrg_validation.csv` in the public repository [ROsorioL/tsins-model](https://github.com/ROsorioL/tsins-model), another implementation of the same 2002 model.

**Data.** No patient, animal or participant data. Every result is simulated.

**Not tested.** No nerve experiment, clinician, patient or user was involved.

**Licence.** MIT, see `LICENSE`.

**Review follow-up.** OpenAI Codex added the first exploratory simulations, figure and directional comparison with published findings. Claude then found a time step that met the speed mark, reran every study at it, added the central-sized fibre and two-stretch study, and rebuilt the page opening, tests and video.

**Video.** `media/demo.mp4` is a recording of the page in Chrome, made with Playwright and FFmpeg. The narration is a synthetic voice. None of these tools is needed to run the page or tests.

**Central-sized fibre.** Its sizes are our own round numbers, not measurements, and its channels come from the limb-nerve model.

**Latest review.** OpenAI Codex updated the interface, classroom exercise and tests, checked paired simulation results and added comparisons with published summary values from Halar et al. (1983) and Hursh (1939). The bibliography and calculations are in [the study notes](docs/STUDY.md#external-scale-checks). No individual recordings were used.

**Final pass.** Claude added the test that sets thickness and pull-back separately, the like-for-like speed comparison, the slides and a new video.
