# Project state

Owner explicitly requires self-hosted browser compiler before real equipment modeling. Do not defer or re-open the CORS route.
All workflows for 84ba5fc passed, including hosted UI 47521627253. Public site verified with manually imported pinned ZIP; automatic delivery not yet deployed.
Native parity 62 samples, max 6.52e-7 °C; WASM feasibility passed 47469233133; runtime integration passed 47473651965; imported archive passed 47474331445; hosted UI verified 64.3 °C at 200 W in 47476864189 and subsequent runs.
Compiler source commit 7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45, archive SHA256 in scripts/stage-compiler.sh. GET CORS absent, route closed.
Self-host package candidate script and separate CI added; stages compiler, recursive pinned source checkout, OSMC/AGPL notices and usage-mode. Candidate not published. Check CI and exact build/dependency source completeness and size before enabling Pages publication. Then test hosted UI without archive selection. No new equipment scope. See project/COMPILER-DISTRIBUTION.md and experiments/browser-compiler/RESULTS.md.

Candidate run 47522220346 failed only after recursive source checkout completed, at GNU license download (curl 35 connection reset). Switched license retrieval to versioned SPDX text, with retry-all-errors and text check; added dependency license inventory and locked Rust vendoring when workspace lock exists. Candidate still not published. Review resulting package size and build provenance before deployment.

Candidate 47522969629 failed at incorrect SPDX tag v3.26 (404); fetched and committed complete AGPL text from verified v3.26.0 instead. Packaging no longer depends on external license retrieval. Pages retry 47522969550 also failed; last good deployment 47522220285. New commit triggers another deploy and package run. No binary publication yet.

Candidate 47524100229 passed license staging but cargo vendor failed because upstream openmodelica_util has no lib.rs before bootstrap. Replaced vendor command with lockfile-driven registry archive collection and checksum validation; inventories non-registry sources separately. New package CI pending. Pages run 47524100253 failed generic deployment again; last verified public site unchanged. No binary publishing yet.

Candidate 47524915294 PASSED: 741 verified crates, 1 non-registry source, 789 MiB total incl. 701 MiB source archive. Pages 47524915291 and hosted UI 47524951596 passed. Identified git dependency libffi-rs at 9f98f03d0ce7e50fa3d9723f664ea5ededd0c24e from upstream Cargo.lock; added exact checkout and recursive submodules with fail-closed inventory check. Next verify new package, inspect upstream build instructions and generated/runtime sources, then enable Pages staged assets if completeness and size gate pass. No binary deployment yet.

Candidate 47526586237 failed at libffi checkout: clone did not contain exact tree. GitHub commit API independently confirms the exact commit exists (tree 7cf1214930a1bf0e42dc7e4e281f9f09454366e9). Explicit fetch by SHA added before detached checkout with equality verification. Pages 47526586153 and hosted UI 47526616298 passed. Next candidate pending; no self-host deployment yet.
