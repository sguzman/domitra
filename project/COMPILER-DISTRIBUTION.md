# Compiler delivery gate

The public site has verified actual Modelica execution with a user-supplied upstream ZIP. Run 47476864189 returned solver version v1.28.0-dev.beta.1.1+g7f5f8c9a3e.rust, 64.3 °C at 200 W, and MODELICA WASM tag. No third-party compiler binaries are currently published by Domitra.

Automatic delivery is still required. Two routes:
1. Upstream enables CORS for the exact versioned compiler archive/assets. Domitra fetches directly and checks the tested digest. No binary mirror required.
2. Redistribute a compliant compiler bundle with exact corresponding source, build scripts, dependency notices, AGPLv3 text, OSMC license and usage-mode declaration. Keep Domitra's existing license unchanged pending combined-work review.

Upstream primary license: https://github.com/OpenModelica/OpenModelica/blob/7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45/OSMC-License.txt
Exact source: https://github.com/OpenModelica/OpenModelica/tree/7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45
Root submodule pins:
- OMCompiler/3rdParty: 9f2ffadc22c8420315b65ce28a66b0114d7797d4
- OMCompiler/Compiler/boot/bomc: d9c3f36de77dc016f433875ef5614efbe765cc83
- OMCompiler/Examples/ModelicaTutorial: 467375b877e5de1124e4a7ab01226232f71bedb8
- OMEdit/OMEditLIB/Resources/crml-diagram: c37665ed5f58a03020e3106808df0d52585cb03b
- OMOptim: 870519717fec6307848364927f818553f375f452
- OMSens_Qt: e00083b98e6f40e5d1ef16356ca93117766c0830
- OMSimulator: ffbfb82d90b055938d53a57285786d02f5d287ea

These are source provenance, not proof of complete corresponding source. Nested dependencies, exact build configuration and bundled runtime notices still need verification. Do not publish binary mirror solely on the basis of this list.

Next: test actual GET CORS for archive and compiler assets; if absent, request upstream support or complete redistribution audit. No external contact has been sent.

## GET diagnostics (2026-12-05)
Run 47521132108 confirmed HTTP 206 for all three upstream assets, with COOP/COEP but no Access-Control-Allow-Origin. Direct download cannot currently work in a normal cross-origin browser. All five workflows for e5df941 passed, including hosted UI run 47521166624. Disable the speculative download button until upstream support exists. Request CORS for the pinned ZIP or pursue a separately reviewed compliant mirror; no external request sent. No binary redistribution performed.

## Self-hosting decision
Owner explicitly selected self-hosting. Candidate packaging now stages pinned compiler bytes, exact recursive source checkout, OSMC and AGPL license texts and usage-mode declaration. Candidate CI deliberately does not deploy or upload binaries while source completeness is unverified. Inspect upstream build scripts and third-party dependency inventory, including generated code and Rust dependencies; confirm corresponding source and license notices and Pages size budget. Then enable same-origin assets in Pages and test the real hosted button without a file selection. Runtime license separately permits BSD-3-Clause, AGPLv3 or OSMC-PL; compiler distribution uses AGPLv3 mode. Domitra license remains unchanged.

Candidate run 47522220346 successfully checked out recursive upstream submodules but failed retrieving AGPL text from gnu.org (connection reset). Retry uses SPDX license-list-data v3.26 canonical text and collects dependency license inventory plus Rust vendor sources when workspace lock exists. This remains a candidate, not a compliance certification.

SPDX URL tag typo caused second candidate failure. License text now vendored verbatim from https://github.com/spdx/license-list-data/blob/v3.26.0/text/AGPL-3.0-only.txt (34,020 characters returned by GitHub). No network license download required.

Cargo vendor requires generated workspace targets unavailable in the raw source checkout. Collect all registry crate source archives directly from exact Cargo.lock checksums instead; explicitly inventory non-registry dependencies for follow-up. Candidate test pending.

Candidate 47524915294 passed, 789 MiB compiler package including 701 MiB source. 741 registry archives verified; one git source identified from exact upstream Cargo.lock: https://github.com/sjoelund/libffi-rs/tree/9f98f03d0ce7e50fa3d9723f664ea5ededd0c24e. Added recursive pinned checkout and inventory gate. Package is below 1 GiB in this run, but revised size and corresponding source completeness remain pending.

Candidate 47527944606 passed at 790 MiB. Pinned upstream wasm/README.md explicitly describes self-hosting via static ZIP extraction; OSMC-PL permits AGPLv3 distribution. Selected unmodified compiler assets, exact recursive source archive, dependency sources, license texts, usage mode, visible distribution notices and packaging scripts. Pages publication enabled with 1,000,000,000-byte conservative limit and fail-closed dependency collection (expanded to Compiler subtree). No independent binary rebuild or legal compliance certification. Hosted no-file test and deployment remain pending.

## Production acceptance
Deployment 47528905018 succeeded. Hosted test 47529220992 passed for both same-origin compiler (manualArchive=0) and ZIP fallback (manualArchive=1); both returned 64.3 °C, actual solver version and WASM tag. Package workflow 47528904991 passed at 790 MiB. Automatic delivery is verified; prior CORS restriction no longer affects primary route. No independent binary reproduction or legal certification claimed.
