# Project state

Owner explicitly requires self-hosted browser compiler before real equipment modeling. Do not defer or re-open the CORS route.
All workflows for 84ba5fc passed, including hosted UI 47521627253. Public site verified with manually imported pinned ZIP; automatic delivery not yet deployed.
Native parity 62 samples, max 6.52e-7 °C; WASM feasibility passed 47469233133; runtime integration passed 47473651965; imported archive passed 47474331445; hosted UI verified 64.3 °C at 200 W in 47476864189 and subsequent runs.
Compiler source commit 7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45, archive SHA256 in scripts/stage-compiler.sh. GET CORS absent, route closed.
Self-host package candidate script and separate CI added; stages compiler, recursive pinned source checkout, OSMC/AGPL notices and usage-mode. Candidate not published. Check CI and exact build/dependency source completeness and size before enabling Pages publication. Then test hosted UI without archive selection. No new equipment scope. See project/COMPILER-DISTRIBUTION.md and experiments/browser-compiler/RESULTS.md.

Candidate run 47522220346 failed only after recursive source checkout completed, at GNU license download (curl 35 connection reset). Switched license retrieval to versioned SPDX text, with retry-all-errors and text check; added dependency license inventory and locked Rust vendoring when workspace lock exists. Candidate still not published. Review resulting package size and build provenance before deployment.
