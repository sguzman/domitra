#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dest="$(realpath -m "$1")"
sha=7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
bash scripts/stage-compiler.sh "$dest"
git clone --filter=blob:none --no-checkout https://github.com/OpenModelica/OpenModelica.git "$work/source"
git -C "$work/source" checkout "$sha"
git -C "$work/source" submodule update --init --recursive --depth 1
mkdir -p "$dest/compiler/licenses"
cp "$work/source/OSMC-License.txt" "$work/source/OSMC-Runtime-License.txt" "$dest/compiler/licenses/"
cp third-party/licenses/AGPL-3.0.txt "$dest/compiler/licenses/AGPL-3.0.txt"
grep -q "GNU AFFERO GENERAL PUBLIC LICENSE" "$dest/compiler/licenses/AGPL-3.0.txt"
# Include dependency license inventory and exact Rust dependency sources where available.
find "$work/source" -type f \( -iname "*license*" -o -iname "copying*" -o -iname "notice*" \) -printf "%P\n" | sort > "$dest/compiler/license-inventory.txt"
find "$work/source/OMCompiler/Compiler/OpenModelica.rs" -name Cargo.lock -print
# Fetch registry sources directly from all checked-in lockfiles; the upstream
# workspace has generated targets absent until its bootstrap build.
python3 scripts/collect-locked-crates.py "$work/source/OMCompiler/Compiler" "$work/source/domitra-locked-crates"
# Exact non-registry dependency identified in the upstream workspace lock.
git clone --no-checkout https://github.com/sjoelund/libffi-rs.git "$work/source/domitra-locked-git/libffi-rs"
git -C "$work/source/domitra-locked-git/libffi-rs" fetch origin 9f98f03d0ce7e50fa3d9723f664ea5ededd0c24e
git -C "$work/source/domitra-locked-git/libffi-rs" checkout --detach FETCH_HEAD
test "$(git -C "$work/source/domitra-locked-git/libffi-rs" rev-parse HEAD)" = 9f98f03d0ce7e50fa3d9723f664ea5ededd0c24e
git -C "$work/source/domitra-locked-git/libffi-rs" submodule update --init --recursive
git -C "$work/source/domitra-locked-git/libffi-rs" submodule status --recursive > "$dest/compiler/libffi-submodules.txt"
# Fail closed if any additional git or registry source appears.
python3 - "$work/source/domitra-locked-crates/non-registry-sources.txt" <<'PY'
import pathlib, sys
lines = pathlib.Path(sys.argv[1]).read_text().splitlines()
expected = "git+https://github.com/sjoelund/libffi-rs?branch=cargo-xwin-assembler#9f98f03d0ce7e50fa3d9723f664ea5ededd0c24e"
assert lines and all(line.split("\t")[-1] == expected for line in lines), lines
PY
printf 'AGPL version 3\n' > "$dest/compiler/OSMC-USAGE-MODE.txt"
git -C "$work/source" submodule status --recursive > "$dest/compiler/source-submodules.txt"
# Preserve exact source checkout including submodules, without git metadata.
tar --exclude=.git -C "$work/source" -czf "$work/source.tar.gz" .
mv "$work/source.tar.gz" "$dest/compiler/source.tar.gz"
cp "$work/source/OMCompiler/Compiler/OpenModelica.rs/wasm/README.md" "$dest/compiler/UPSTREAM-HOSTING.md"
cp scripts/{prepare-hosted-compiler.sh,stage-compiler.sh,collect-locked-crates.py} "$dest/compiler/"
cat > "$dest/compiler/README.txt" <<'EOF'
OpenModelica browser compiler, unmodified upstream binary assets.
Source revision: 7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45
OSMC usage mode: GNU AGPL version 3.
Copyright Open Source Modelica Consortium and upstream contributors.
License texts: licenses/; upstream source and dependency sources: source.tar.gz.
Source checkout includes upstream build scripts and recursive submodules.
Domitra packaging scripts are provided alongside this file.
Original distribution: https://playground.openmodelica.org/OpenModelicaCompiler-web-1.28.zip
Upstream hosting instructions: UPSTREAM-HOSTING.md
No warranty. The upstream binary was not independently rebuilt by Domitra.
EOF
(cd "$dest/compiler"; sha256sum source.tar.gz omc/OpenModelicaCompiler_bg.wasm > SHA256SUMS)
du -sh "$dest/compiler"
test "$(du -sb "$dest" | cut -f1)" -lt 1000000000
