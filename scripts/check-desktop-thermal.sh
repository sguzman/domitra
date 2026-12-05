#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp models/DesktopThermal.mo models/run-desktop-thermal.mos "$work/"
if [[ "${DOMITRA_NATIVE:-0}" == 1 ]]; then
  (cd "$work"; omc run-desktop-thermal.mos)
else
  docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$work:/work" -w /work --entrypoint omc openmodelica/openmodelica:v1.27.1-minimal run-desktop-thermal.mos
fi
for scenario in DesktopThermal DesktopThermalPassive DesktopThermalIdle DesktopThermalFan DesktopThermalRestricted; do
  test -s "$work/${scenario}_res.csv"
  node scripts/compare-desktop-thermal.mjs "$work/${scenario}_res.csv" "$scenario"
done
