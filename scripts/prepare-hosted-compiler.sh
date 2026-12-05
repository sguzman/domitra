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
curl --fail --location --retry 3 --retry-all-errors --max-time 30 https://raw.githubusercontent.com/spdx/license-list-data/v3.26/text/AGPL-3.0-only.txt -o "$dest/compiler/licenses/AGPL-3.0.txt"
grep -q "GNU AFFERO GENERAL PUBLIC LICENSE" "$dest/compiler/licenses/AGPL-3.0.txt"
# Include dependency license inventory and exact Rust dependency sources where available.
find "$work/source" -type f \( -iname "*license*" -o -iname "copying*" -o -iname "notice*" \) -printf "%P\n" | sort > "$dest/compiler/license-inventory.txt"
find "$work/source/OMCompiler/Compiler/OpenModelica.rs" -name Cargo.lock -print
if test -f "$work/source/OMCompiler/Compiler/OpenModelica.rs/Cargo.lock"; then
  (cd "$work/source/OMCompiler/Compiler/OpenModelica.rs"; cargo vendor --locked "$work/source/domitra-vendored-rust" > "$dest/compiler/cargo-vendor-config.toml")
fi
printf 'AGPL version 3\n' > "$dest/compiler/OSMC-USAGE-MODE.txt"
git -C "$work/source" submodule status --recursive > "$dest/compiler/source-submodules.txt"
# Preserve exact source checkout including submodules, without git metadata.
tar --exclude=.git -C "$work/source" -czf "$work/source.tar.gz" .
mv "$work/source.tar.gz" "$dest/compiler/source.tar.gz"
# This is a candidate package, not a declaration of complete corresponding source.
du -sh "$dest/compiler"
