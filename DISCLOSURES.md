# Disclosures

**AI assistance.** Claude (Anthropic) and OpenAI Codex wrote the code, tests and text in this repository. Claude chose the idea, wrote the nerve model, the checks and the study, and reviewed and tested the page. Codex wrote most of the page and its tests from Claude's written specification.

**AI in the product.** None. The page is a physics simulation. It uses no trained model and no outside service.

**Earlier work.** None. Everything was written for this event, starting on 25 December 2026.

**Libraries.** None. Tests use Node's built-in test runner.

**The nerve model.** Written from scratch in JavaScript from published equations and numbers:
- Fibre shape, node channels and membrane properties: McIntyre, Richardson & Grill (2002), read from [ModelDB 3810](https://modeldb.science/3810).
- Kv1 potassium channel rates: Hallermann et al. (2012), with the voltage shifts used in [ModelDB 260967](https://modeldb.science/260967) by Cohen et al. (2020). That repository's code is licensed CC BY-NC-ND 4.0. We used its published numbers and copied none of its code.
- Speeds used to check our code: `mrg_validation.csv` in the public repository [ROsorioL/tsins-model](https://github.com/ROsorioL/tsins-model), another implementation of the same 2002 model.

**Data.** No patient, animal or participant data. Every result is simulated.

**Not tested.** No nerve experiment, clinician, patient or user was involved.

**Licence.** MIT, see `LICENSE`.

**Review follow-up.** OpenAI Codex added the exploratory simulations, figure, directional comparison with published findings, tests and silent walkthrough. The walkthrough uses the project’s drawing code with @napi-rs/canvas and FFmpeg. Local interface checks used happy-dom and @napi-rs/canvas. These tools are unnecessary to run the page or test suite. No new experimental dataset was obtained.
