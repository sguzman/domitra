# Architecture decision D001

Status: adopted for bootstrap, native and browser compiler integration subject to tests.

Modelica is a domain-specific acausal equation language, with reusable connectors, mixed continuous/discrete dynamics and standard libraries. Julia ModelingToolkit is an alternative for symbolic/numerical research, Rust is useful for custom solvers or WebAssembly infrastructure, but neither is needed for the initial equipment models. Wolfram System Modeler is optional, not a dependency.

The browser must not require a paid license, backend, npm or a local compiler. Each model has a catalog entry, source path, provenance, assumptions, parameters and fidelity status. Separate the canonical model from its diagram and presentation. For simple examples, a transparent analytic browser adapter is acceptable, with numerical cross-checks against OpenModelica. More complex models may publish native simulation traces or parameter sweeps. Do not claim these are live simulations. Investigate compiled WebAssembly/FMI once a real candidate requires it; test actual export, execution and numerical agreement before adoption. OpenModelica browser development documentation: https://openmodelica.org/doc/OpenModelicaUsersGuide/latest/webbrowser.html . FMI: https://fmi-standard.org/ .

Prefer SVG diagrams for readable physical connections and interactive state; add 3D only if the physical geometry matters. Browser controls must indicate units, limits and whether a parameter is assumed or measured. No remote telemetry or control in the public site.

Validation levels: synthetic -> specified (sources documented) -> simulated (native run recorded) -> calibrated (measurements fitted) -> independently validated (held-out measurements compared with tolerances). A successful numerical test does not prove real-world accuracy.

The initial model is a single lumped thermal mass: C*dT/dt = P-G*(T-Ta). No claim of detailed airflow, temperature gradients or actual hardware behavior.
