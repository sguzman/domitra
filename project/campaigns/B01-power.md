# B01-B electrical subsystem, first implementation

DesktopPower.mo is a standalone dependency-free Modelica model. All defaults are illustrative engineering assumptions, including 55 W GPU cap (informed by previously reported setting, not measured current setting), 120 W CPU cap, PSU and VRM efficiency. The GPU board power includes its own conversion losses; CPU VRM loss is separate. Board baseline excludes all explicit loads. No separate iGPU load until CPU package attribution is established. Caps below assumed idle are invalid; unmet requested watts are not equivalent to lost computing throughput. No clock or thermal feedback yet.

The default scenario runs 900 seconds, with a workload from 60 to 660 seconds. Independent reference equations verify the idle/active power, caps, conversion loss, integrated AC/DC energy and conservation at each CSV sample. The model uses constant conversion efficiency initially, not a calibrated PSU curve. Additional scenarios, browser execution and integration with performance/thermal models remain pending. No claim of actual wall power.

Run bash scripts/check-desktop-power.sh (existing pinned native OpenModelica Docker runtime) or DOMITRA_NATIVE=1 with omc already installed. No new CFD or solver dependency.

Native baseline passed in CI 47549130636: 96 samples, idle 88.3838 W, loaded 260.6061 W, final 50.7997 Wh, conservation passed. Added optional piecewise-linear PSU efficiency versus DC load fraction, with assumed 850 W rating and three illustrative efficiency anchors (not the owner's actual PSU). Constant mode remains default. Added idle-only, uncapped and variable-efficiency cases to native test suite; pending results. Rated capacity is a normalization parameter, not a modeled shutdown threshold. No performance or thermal feedback yet.

Expanded native matrix passed CI 47550908436: 4 scenarios × 96 samples, all conserved energy. Baseline 50.7997 Wh, idle 22.0960 Wh, uncapped 85.7113 Wh, curve 50.2741 Wh. B01-B standalone numerical gate passed; actual PSU calibration and integration remain pending. Pages 47550908481 passed; hosted regression 47551870903 was queued when checked.
