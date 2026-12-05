# Local read-only inventory collector

From repository root, in the Nix development shell:

```sh
cargo run --quiet --locked --manifest-path tools/inventory/Cargo.toml
```

No external Rust crates, root access, network calls, benchmark execution, hardware writes or automatic uploads. Optional nvidia-smi is invoked with a fixed numeric allowlist; unsupported readings become null. The collector reads selected Linux procfs/sysfs files, outputs only JSON, and excludes device identifiers and arbitrary labels. Memory is OS-usable memory, not installed capacity. NVMe size comes from Linux 512-byte sector counts. GPU decimal values are represented as integer thousandths of the listed base unit; W becomes mW and Celsius becomes millidegrees. Empty arrays mean no discoverable records, not zero hardware. Sensor channels report availability rather than private time-series readings. No CPU package wattage, DRAM configuration, PSU or physical geometry is inferred. Review output locally before sharing; no data collection is required until owner intake is requested.
