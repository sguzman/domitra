# B01-C computational throughput, first implementation

DesktopCompute.mo implements independent CPU/DRAM and GPU/VRAM roofline ceilings and a scheduled workload. Inputs use explicit decimal scaled units (GHz, MT/s, GT/s, GB/s, Gop/s); completed work is in billions of operations. The scaling is algebraically equivalent to SI base units. Operation counts refer to a user-defined consistent operation class, not universal benchmark FLOPs or instructions.

CPU ceiling = active cores × clock × assumed effective operations/core-cycle × efficiency. GPU ceiling = clock × assumed aggregate operations/cycle × efficiency. Memory ceiling = effective bytes/s × workload operations/byte. Achieved throughput = minimum of demand, compute ceiling and memory ceiling. Zero intensity means no operations per memory byte in this initial model; cache-only work is not yet represented. Demand, compute and memory are separately attributed; ties prefer demand then compute. A zero-demand or inactive workload is idle.

All efficiency, workload, clock and effective operation coefficients are assumptions. DRAM channel topology is based on the provisional specification ledger. GPU 19.5 GT/s and 384-bit inputs are provisional reference-like assumptions, not newly verified manufacturer facts. No claim of actual CPU/GPU performance or cycle accuracy.

Native cases: baseline, hypothetical DDR5-6000, high-intensity compute-bound, zero demand. Independent JS reference checks every row, bandwidth and compute ceilings, bottlenecks, accumulated work. Pending CI. Next: verify cases; add independent PCIe and storage service ceilings, explicit cache/intensity semantics and power-performance coupling in later integration. No hardware writes or benchmark runs.
