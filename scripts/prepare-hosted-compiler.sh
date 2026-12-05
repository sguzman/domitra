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
curl --fail --location --retry 2 https://www.gnu.org/licenses/agpl-3.0.txt -o "$dest/compiler/licenses/AGPL-3.0.txt"
printf 'AGPL version 3\n' > "$dest/compiler/OSMC-USAGE-MODE.txt"
git -C "$work/source" submodule status --recursive > "$dest/compiler/source-submodules.txt"
# Preserve exact source checkout including submodules, without git metadata.
tar --exclude=.git -C "$work/source" -czf "$work/source.tar.gz" .
mv "$work/source.tar.gz" "$dest/compiler/source.tar.gz"
# This is a candidate package, not a declaration of complete corresponding source.
du -sh "$dest/compiler"
