#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
url=https://playground.openmodelica.org/OpenModelicaCompiler-web-1.28.zip
curl --fail --location --retry 2 --max-time 180 --max-filesize 200000000 "$url" -o "$work/compiler.zip"
printf "%s  %s\n" 8eba87fab5b6cf7e95a2038ecb2bc841935bd422d21a7855cf69fe06405e8ea2 "$work/compiler.zip" | sha256sum -c -
unzip -q "$work/compiler.zip" -d "$work/bundle"
entry="$(find "$work/bundle" -type f -path '*/omc/OpenModelicaCompiler.js' -print -quit)"
test -n "$entry"
root="$(dirname "$(dirname "$entry")")"
test -s "$root/omc/OpenModelicaCompiler_bg.wasm"
du -sh "$root"
find "$root" -type f \( -iname '*license*' -o -iname '*copying*' -o -iname '*notice*' \) | head -50 || true
cp models/ThermalMass.mo "$root/"
cp docs/thermal.mjs "$root/"
cp experiments/browser-compiler/{check.mjs,node-probe.mjs,worker.mjs,probe.html} "$root/"
# Upstream wasm-bindgen web module is an ES module. Keep the temporary Node scope explicit.
printf '{"type":"module"}\n' > "$root/package.json"
node "$root/node-probe.mjs" "$root"
node experiments/browser-compiler/chrome-probe.mjs "$root"
