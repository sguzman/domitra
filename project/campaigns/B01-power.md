# B01-B electrical subsystem, first implementation

DesktopPower.mo is a standalone dependency-free Modelica model. All defaults are illustrative engineering assumptions, including 55 W GPU cap (informed by previously reported setting, not measured current setting), 120 W CPU cap, PSU and VRM efficiency. The GPU board power includes its own conversion losses; CPU VRM loss is separate. Board baseline excludes all explicit loads. No separate iGPU load until CPU package attribution is established. Caps below assumed idle are invalid; unmet requested watts are not equivalent to lost computing throughput. No clock or thermal feedback yet.

The default scenario runs 900 seconds, with a workload from 60 to 660 seconds. Independent reference equations verify the idle/active power, caps, conversion loss, integrated AC/DC energy and conservation at each CSV sample. The model uses constant conversion efficiency initially, not a calibrated PSU curve. Additional scenarios, browser execution and integration with performance/thermal models remain pending. No claim of actual wall power.

Run bash scripts/check-desktop-power.sh (existing pinned native OpenModelica Docker runtime) or DOMITRA_NATIVE=1 with omc already installed. No new CFD or solver dependency.
