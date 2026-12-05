#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
dest="$(realpath -m "${1:-docs}")"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
curl --fail --location --retry 2 --max-time 180 --max-filesize 200000000 https://playground.openmodelica.org/OpenModelicaCompiler-web-1.28.zip -o "$work/compiler.zip"
printf '%s  %s\n' 8eba87fab5b6cf7e95a2038ecb2bc841935bd422d21a7855cf69fe06405e8ea2 "$work/compiler.zip" | sha256sum -c -
if [[ "${DOMITRA_KEEP_ARCHIVE:-0}" == 1 ]]; then mkdir -p "$dest"; cp "$work/compiler.zip" "$dest/compiler-test.zip"; fi
unzip -q "$work/compiler.zip" -d "$work/bundle"
entry="$(find "$work/bundle" -type f -path '*/omc/OpenModelicaCompiler.js' -print -quit)"
test -n "$entry"
root="$(dirname "$(dirname "$entry")")"
mkdir -p "$dest/compiler" "$dest/models"
cp -a "$root/omc" "$root/wasm-blobs" "$dest/compiler/"
cp models/ThermalMass.mo "$dest/models/"
