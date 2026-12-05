# B01-H — Calibration and owner QA protocol

Status: no measurements collected; no fitted parameters. The numerical regression suite verifies equations, not agreement with hardware.

## Stage 1 — Visual QA and read-only intake

Open the deployed desktop experiment, run the default simulation, scrub to 300 s, orbit and select the GPU, toggle airflow, pin the run, change CPU cap and rerun. Record whether the controls, rendering and comparison work; report visual issues without requiring screenshots. Optional physical intake: case and cooler model, GPU board variant, PSU rating/model, fan count and positions, configured memory rate, current GPU cap. Unknown values may remain unknown. No serials, photos, hostnames, network addresses or raw logs in public repository.

Existing Rust inventory collector is local-only, read-only and does not generate workload. With explicit owner permission, use its allowlisted output to establish sensor availability and operating settings. Review any shared summary first. Do not ask the owner to upload raw telemetry. Do not change hardware settings.

## Stage 2 — Proposed measurements (requires separate owner approval)

Observe normal idle and an existing representative workload before initiating any new benchmark. Use relative elapsed time; proposed 1–2 s sampling with baseline and cooldown windows. Record ambient estimate and its uncertainty. Capture only available CPU/GPU temperatures, effective clocks, reported package/board power, utilization, fan RPM and workload-specific throughput. Missing values are null, not zero. External wall meter optional; without it AC power remains an estimate. No automatic uploads, stress workloads or root changes. Stop measurements if owner requests or ordinary system safety limits are approached.

## Stage 3 — Fit and holdout

Split by entire independent workload runs, not individual time points. Start with directly observed configured caps and clocks, then fit steady-state electrical load coefficients if measured power channels exist. Fit thermal conductance to plateau temperature rise and capacity to transient response jointly; report identifiability and parameter bounds. Airflow and wall efficiency cannot be independently identified from temperature alone. Use measured fan RPM as controller evidence, not measured flow. Do not infer precise component positions from thermal fits. Keep unfitted coefficients assumed.

For each channel report provenance, sample count, units, fit/holdout MAE, RMSE, signed bias, maximum absolute error, and uncertainty sources. Compare against unchanged baseline; do not claim calibrated accuracy without independent holdout evidence. Model parameters and aggregate residuals only may be published after owner review. No acceptance thresholds fabricated; propose channel-specific thresholds after data quality and intended use are established.

## Acceptance gates

- Browser QA and current native/hosted checks recorded.
- Inventory distinguishes measured, reported, assumed and unknown.
- If approved measurements are available, report fitting and independent holdout results; otherwise explicitly mark calibration incomplete.
- Public model remains labeled uncalibrated until evidence supports stronger claims.

## Current QA handoff (2026-12-05)

Automated native, direct runtime, independent browser, persistent compiler recovery and hosted browser gates all passed on 5295ff8. Public experiment: https://sguzman.github.io/domitra/. Begin with visual review only: default run, scrub 300 s, orbit, select component, toggle airflow, compare lower CPU cap. Report whether interaction and presentation work. Hardware measurement participation is optional pending explicit approval; no commands or uploads required for visual QA. Calibration remains incomplete.
