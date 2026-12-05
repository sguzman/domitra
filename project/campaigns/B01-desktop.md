# B01 — Coupled desktop computer digital twin

Status: authorized, active. Bootstrap B00-W is complete.
Owner decision (2026-12-05): park OpenFOAM and CFD; pursue all remaining desktop digital-twin capabilities. No CFD installation, downloads, meshes, jobs, dependency changes, or CFD-derived accuracy claims in B01. Reopening CFD requires explicit authorization.

## Goal

An interactive, browser-executed Modelica model of a representative high-end desktop based on the owner's equipment. Connect computing workloads, resource limits, electrical power, energy, thermal dynamics, cooling and feedback control. Reconstruct a useful 3D representation with component positions, data-flow and temperature overlays. Geometry is an input to a reduced-order thermal network, not a solved fluid field.

Scope extends beyond household equipment to physical and engineering systems, including automotive and industrial candidates. No additional system campaign is authorized yet.

## Work breakdown and acceptance

| ID | Work | Acceptance evidence |
|---|---|---|
| B01-A | Inventory, provenance, baseline measurement protocol | Unknowns explicitly tracked; safe local read-only inventory and repeatable workload measurements; sanitized shareable summaries |
| B01-B | Electrical and energy network | Component DC loads, VRM losses where separable, PSU efficiency, AC energy integral; positive/bounded power; energy balance and limiting-case tests |
| B01-C | Computing resources | CPU/GPU effective compute ceilings, DRAM/VRAM bandwidth, PCIe transfer demand, cache-aware workload intensity, storage throughput/queue model; bottleneck attribution and unit tests |
| B01-D | Geometry and visual representation | Parametric component boxes, dimensions/orientations, cooler/fan placement and intake/exhaust; distinguish assumed geometry from measured dimensions; no private images committed |
| B01-E | CFD | PARKED, no work authorized |
| B01-F | Reduced-order spatial thermal and airflow network | CPU, GPU, memory, board, storage, case-zone thermal masses and conductances; approximate airflow/mixing from fan curves and flow resistance; conservation and passive-cooling tests; no CFD-derived fields |
| B01-G | Coupled Modelica system | Workload and limits affect clocks, throughput and power; power affects temperature; thermal/power limits feed back into sustainable performance; native reference and browser execution |
| B01-H | Calibration and validation | Repeatable measured workload scenarios, calibration/holdout separation, uncertainty and residuals by channel; distinguish wall power from inferred power; unmeasured channels remain estimates |
| B01-I | Interactive browser laboratory | Model selection, parameter controls, rotatable 3D representation, component inspection, temperatures and directional flow overlays, time plots, scenario comparison, playback; genuine self-hosted Modelica results; no file imports or installation |

B01-A/B/C/F may develop independently; D feeds F and I. G integrates B/C/F. H uses G and measurement evidence. I can prototype against explicitly synthetic data but must validate against G before claiming a live digital twin.

## Architecture and equations

Use SI internally. Units displayed explicitly (W, J, Wh, Hz, bytes/s, K or degC conversion, kg/s). Workload declares requested operations/s and bytes/s, arithmetic intensity, concurrency, read/write mix and duration. For each compute resource, sustained operations/s is constrained by effective clock-dependent compute ceiling, memory throughput times arithmetic intensity, transfer demand and dependency/parallelism limits. Report achieved rate and limiting resource; avoid implying a cycle-accurate emulation. Distinguish DRAM, cache, VRAM, PCIe and SSD paths. Theoretical ceilings are not measured sustained throughput.

Power model: separate idle and activity-dependent terms, voltage/frequency dependence only where justified, effective power caps and workload constraints; approximate boost and throttle curves with bounded continuous or hysteretic control. CPU package power is not identical to motherboard DC input; avoid double-counting integrated GPU, memory controller, VRM loss and fan power. PSU AC input equals total DC output divided by load-dependent efficiency. Integrate AC watts over simulation seconds for joules, convert to Wh for display. Wall meter data required to validate AC consumption.

Thermal model: each node has heat capacity, source power and heat exchange with neighboring nodes and air zones. Heat exchange terms are equal/opposite for internal edges; convective transport uses approximate mass flow and heat capacity of air. Define inlet/exhaust boundaries and avoid double counting fan airflow. Fan RPM and air resistance drive estimated flow; RPM alone is not a calibrated airflow measurement. GPU/CPU heat enters chip/cooler nodes, other losses assigned explicitly. Use temperature-dependent fan curves and bounded power/clock throttling. Validate energy conservation and ambient equilibrium.

3D model: coordinate frame in metres, component bounds and orientations, fan normals, named thermal zones and connections. Approximate positions until measured. Overlay per-node temperatures, directional flow arrows and logical data paths; do not present interpolated colors as CFD or actual spatial temperature fields. No fluid mesh. Renderer independent of canonical model, no npm or backend by default.

## User controls and outputs

Controls: workload and duration, active cores/thread demand, requested CPU/GPU frequencies, CPU PPT/GPU power limits, DDR/VRAM transfer rate, bandwidth caps, PCIe generation/lanes, storage request rate, ambient temperature, cooling fan curves and PSU efficiency parameters. Voltage controls are simulation-only and may remain locked until a defensible relationship is modeled. Ranges and assumptions visible; unsupported hardware configurations are labeled hypothetical, not advice.

Outputs: compute throughput, memory/interconnect/storage utilization, limiting resource, latency estimates when a justified queue model exists, component DC power, estimated AC wall power, accumulated energy, per-component temperatures, airflow estimates, thermal/power throttling, performance per watt and per joule. Never represent synthetic inputs as measured.

## Validation and resource constraints

- First implementation uses a small dependency-free Modelica model compatible with the existing browser compiler, not full MSL dependencies assumed available.
- Native vs browser parity, unit/dimensional checks, zero load/zero demand, steady state, capped power, monotonic bandwidth ceilings, conservation and coupled transient tests.
- Every parameter carries source and status: manufacturer, owner-reported, measured, assumed, derived, unknown. No fabricated calibration.
- Raw telemetry stays local. No hardware writes, root-required changes, stress runs, or automatic uploads without explicit approval; read-only capture before requesting benchmark loads.
- Rust/Nix for local telemetry utility; static JS/SVG or lightweight native WebGL for visuals, no npm. Use existing hosted compiler rather than replacing it.
- No new giant dependencies or published raw datasets. Geometry and calibration summaries should be compact.
- Batch owner questions after initial inventory and software model development; request missing physical dimensions only when necessary.

## Current acceptance snapshot — 2026-12-05

B/C/F/G native numerical gates passed; I automated hosted and independent browser gates passed including temperature and directional airflow overlays; persistent compiler recovery verified. A inventory utility tested but no actual capture; D assumed geometry, not measured; H calibration protocol prepared but no measurements or fits. Human visual QA pending. E parked. Additional controls/outputs not yet present in current browser interface include adjustable workload duration, active core count, VRAM transfer rate, PCIe generation, PSU efficiency and explicit limiting-resource/efficiency metrics; do not claim full original acceptance. Review visual QA before refining these remaining approved controls. No shared PCIe contention or measured accuracy claims.
