# B01-A — Initial inventory and provenance

This is a provisional public model target, not a measured machine inventory. Component families below are owner-reported from prior discussions; verify exact operating configuration with a local read-only inventory. Public product data must be independently sourced before numerical specifications become authoritative. No serial numbers, machine IDs, hostnames, network data, raw logs or private photos are recorded here.

| Resource | Initial target | Status / unresolved detail |
|---|---|---|
| CPU | AMD Ryzen 9 7950X | Owner-reported; actual clock, PPT, idle/load power, thermal limits and cooler unknown |
| Discrete GPU | NVIDIA GeForce RTX 3090 | Owner-reported; board variant, active clocks, power limit, VRAM speed and cooler unknown |
| Integrated GPU | AMD integrated graphics | Owner-reported; activity and package power attribution unknown |
| System memory | 64 GiB DDR5 | Owner-reported; actual effective rate, channels, timing, voltage and bandwidth unknown |
| Motherboard | AM5 / B650 platform | Owner-reported; firmware settings, VRM characteristics, link topology unknown |
| Storage | Samsung 970-series NVMe SSDs | Owner-reported; capacities, negotiated link, sustained performance and power unverified |
| Case | Unknown | Dimensions, component coordinates, intake/exhaust topology unknown |
| Cooling | Unknown | Cooler type, fan count, RPM, fan curves and thermal resistances unknown |
| PSU | Unknown | Nameplate, rated capacity, efficiency curve and measured AC power unknown |

Product SKU specifications are not a substitute for actual configured rates. Four DIMMs do not imply four memory channels. Do not infer power consumption from TDP or a configured power ceiling. Initial scenarios use clearly labeled assumptions until validated.

## Read-only measurement plan

Local collector should emit an explicitly allowlisted schema. First capture component families, counts and capacities, negotiated links, available sensor channels, clocks and reported power limits; never collect UUIDs, serial numbers, MACs, paths containing usernames or machine IDs. Linux sysfs, hwmon, cpufreq, powercap and optional NVIDIA tooling are candidates; availability depends on drivers and permission. Missing channels are unknown, not zero. Keep raw readings and timestamps private; export only relative-time or aggregated values after review.

No hardware settings changes. No benchmark execution yet. Future workload protocol should distinguish idle, CPU compute, CPU memory, GPU compute, GPU memory, transfer and storage scenarios; record baseline/steady state/transient periods and environmental uncertainty. Wall-power validation requires an appropriate external meter if available; never claim software estimates are wall measurements.

Next: implement allowlisted collector and manufacturer specification ledger; identify absent fields and batch owner intake after those checks. No owner action required until requested.

Initial collector implemented in tools/inventory: dependency-free Rust, numeric allowlist, optional NVIDIA queries, CPU frequency policies, OS usable memory, NVMe namespace capacities, and sensor availability. Unit and fixture privacy tests plus CI JSON schema smoke check added. Actual owner capture is not yet requested or performed. DRAM operating configuration, CPU power, negotiated PCIe links, cooler/case/PSU and manufacturer specification ledger remain outstanding.

Collector CI 47547428987 passed; see B01-specifications.md for sourced first-pass component ceilings. Actual local capture and missing fields remain outstanding.

Calibration and consolidated QA protocol prepared in B01-calibration.md. Actual intake, read-only collector execution and workload measurement still require owner participation/approval; no results invented.
