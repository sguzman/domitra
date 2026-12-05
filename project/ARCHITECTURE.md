# Architecture decision D001

Status: adopted for bootstrap, native and browser compiler integration subject to tests.

Modelica is a domain-specific acausal equation language, with reusable connectors, mixed continuous/discrete dynamics and standard libraries. Julia ModelingToolkit is an alternative for symbolic/numerical research, Rust is useful for custom solvers or WebAssembly infrastructure, but neither is needed for the initial equipment models. Wolfram System Modeler is optional, not a dependency.

The browser must not require a paid license, backend, npm or a local compiler. Each model has a catalog entry, source path, provenance, assumptions, parameters and fidelity status. Separate the canonical model from its diagram and presentation. For simple examples, a transparent analytic browser adapter is acceptable, with numerical cross-checks against OpenModelica. More complex models may publish native simulation traces or parameter sweeps. Do not claim these are live simulations. Investigate compiled WebAssembly/FMI once a real candidate requires it; test actual export, execution and numerical agreement before adoption. OpenModelica browser development documentation: https://openmodelica.org/doc/OpenModelicaUsersGuide/latest/webbrowser.html . FMI: https://fmi-standard.org/ .

Prefer SVG diagrams for readable physical connections and interactive state; add 3D only if the physical geometry matters. Browser controls must indicate units, limits and whether a parameter is assumed or measured. No remote telemetry or control in the public site.

Validation levels: synthetic -> specified (sources documented) -> simulated (native run recorded) -> calibrated (measurements fitted) -> independently validated (held-out measurements compared with tolerances). A successful numerical test does not prove real-world accuracy.

The initial model is a single lumped thermal mass: C*dT/dt = P-G*(T-Ta). No claim of detailed airflow, temperature gradients or actual hardware behavior.

## D002 — browser simulation and deployment

User confirmed live interactive simulation is a project requirement. Every published model must support meaningful parameter changes and recalculation in the browser; a precomputed trace alone is not sufficient. Visuals should expose the evolving physical state, with pause/play/time inspection where appropriate. The synthetic analytic adapter computes fresh results locally and is not a Modelica runtime.

Full browser Modelica compilation is a distinct target, not a prerequisite for the first static deployment. OpenModelica's development web build documents wasm-jit and self-hosted archives: https://openmodelica.org/doc/OpenModelicaUsersGuide/latest/webbrowser.html . Prototype a pinned build, verify licensing, asset sizes, required cross-origin isolation/worker headers on Pages, library resolution, parameters, failure handling and numerical agreement with native omc. If full compilation cannot run reliably on static hosting, investigate precompiled model-specific WebAssembly/FMI as the live runtime. Do not silently substitute cached traces or claim integration before testing. An external official playground link is a convenience only, not integration. Use only synthetic or publication-approved models.

Publish via a dedicated GitHub Actions Pages workflow. Static publishing must not be blocked by a lengthy native simulation, but it must pass web checks. The repository Pages source setting may require owner action.

## B00-W compiler probe

Upstream documents a browser bundle with approximately 290 MB expanded size; the 1.28 archive was listed at 87 MB on 2026-12-04. COOP/COEP isolation is recommended, but basic simulation is documented as possible without it (cancellation, progress, and native FMU export limitations). GitHub Pages cannot be assumed to set these headers. Use a worker so long synchronous compiler calls cannot freeze Domitra's UI. The initial probe serves without isolation intentionally. Do not load the large compiler on the main page by default.

References: https://openmodelica.org/doc/OpenModelicaUsersGuide/latest/webbrowser.html ; https://playground.openmodelica.org/ ; https://github.com/OpenModelica/OpenModelica/blob/master/OMCompiler/Compiler/OpenModelica.rs/wasm/README.md ; upstream API example https://github.com/OpenModelica/OpenModelica/blob/master/OMCompiler/Compiler/OpenModelica.rs/wasm/web-simulate-test.mjs . The 1.28 download is version-channel-specific, not a cryptographic pin. Capture SHA-256 and inspect license notices before any redistribution. The compiler probe is isolated from production Pages and never uploads the compiler archive itself.

## D003 — compiler asset delivery
The upstream 1.28 JS/WASM responses observed in run 47473651965 lack Access-Control-Allow-Origin. Domitra will first support a user-selected official ZIP, pinned by SHA-256 and unpacked in the worker. No archive is uploaded or redistributed by Domitra; the user obtains it directly from upstream. This is an explicit setup step, not zero-install delivery. The public site still offers instant analytical simulation. Evaluate compliant redistribution separately, including source obligations, notices, component licenses and possible combined-work licensing; no repository license changes without approval.

## D004 — B01 desktop digital twin (adopted 2026-12-05)
Expand domain beyond home systems. Couple computing resource models with electrical, thermal and control equations in Modelica. Reuse the verified self-hosted browser compiler. Geometry-specific reduced-order thermal network and 3D visualization are authorized; OpenFOAM/CFD explicitly parked. No CFD dependency or claims of solved spatial fields. Separate geometry, parameter provenance, measurement summaries and solver results. See project/campaigns/B01-desktop.md and B01-inventory.md. Preserve privacy and distinguish hypothetical knobs from physical hardware capabilities.
