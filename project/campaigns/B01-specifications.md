# Desktop specification ledger — 2026-12-05

Public manufacturer specifications, not measurements of the owner's system. Decimal GB/s and MB/s denote powers of 1000. Rated values are not sustainable throughput or actual operating settings.

| Component | Quantity | Value | Meaning / provenance |
|---|---|---|---|
| Ryzen 9 7950X | cores / threads | 16 / 32 | AMD product specification |
| Ryzen 9 7950X | base / maximum boost | 4.5 / 5.7 GHz | AMD; maximum boost is not all-core sustained frequency |
| Ryzen 9 7950X | default TDP | 170 W | AMD; not PPT or measured package power |
| Ryzen 9 7950X | memory channels | 2 | AMD; four DIMMs do not increase channel count |
| Ryzen 9 7950X | four-DIMM official rate | DDR5-3600 | AMD; not actual configured transfer rate or overclock ceiling |
| RTX 3090 | VRAM | 24 GB GDDR6X | NVIDIA reference specification |
| RTX 3090 | graphics card power | 350 W | NVIDIA reference card, board-specific limit may differ |
| PRIME B650-PLUS | board form factor | ATX | ASUS product page; physical case geometry remains unknown |
| 970 EVO | sequential read/write upper advertised rates | 3500/2500 MB/s | Samsung family maxima; capacity and workload dependent |
| 970 EVO Plus | sequential read/write upper advertised rates | 3500/3300 MB/s | Samsung family maxima; capacity and workload dependent |

## Derived ceilings

Two 64-bit memory channels at 3600 MT/s give 57.6 GB/s theoretical aggregate DRAM bandwidth. At hypothetical 6000 MT/s, the corresponding ceiling is 96 GB/s. Neither is a measured sustained bandwidth. Effective throughput requires workload and calibration. DDR transfer rates are MT/s, not clock MHz.

## Sources

- AMD: https://www.amd.com/en/products/processors/desktops/ryzen/7000-series/amd-ryzen-9-7950x.html
- AMD launch specifications: https://www.amd.com/en/newsroom/press-releases/2022-8-29-amd-launches-ryzen-7000-series-desktop-processors-.html
- NVIDIA: https://www.nvidia.com/en-us/geforce/graphics-cards/30-series/rtx-3090-3090ti/
- ASUS: https://www.asus.com/motherboards-components/motherboards/prime/prime-b650-plus/
- Samsung EVO: https://news.samsung.com/global/samsung-electronics-sets-new-performance-standards-for-nvme-ssds-with-970-pro-and-evo
- Samsung EVO Plus: https://news.samsung.com/global/samsung-electronics-sets-new-performance-levels-for-consumer-nvme-ssds-with-970-evo-plus

## Unresolved

Actual DRAM transfer rate and timings; GPU board variant and operating limits; negotiated PCIe link widths and speeds; GPU memory bandwidth specification; exact SSD capacity/firmware and sustainable write speeds; PSU efficiency; measured idle/load power, cooling and geometry. No numerical defaults for those fields are claimed as manufacturer verified. Start electrical and compute equations with explicitly assumed scenario parameters.
