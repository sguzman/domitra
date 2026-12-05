#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp models/ThermalMass.mo models/run.mos "$work/"
if [[ "${DOMITRA_NATIVE:-0}" == 1 ]]; then
  (cd "$work"; omc run.mos)
else
  docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$work:/work" -w /work --entrypoint omc openmodelica/openmodelica:v1.27.1-minimal run.mos
fi
test -s "$work/ThermalMass_res.csv"
node scripts/compare-native.mjs "$work/ThermalMass_res.csv"
