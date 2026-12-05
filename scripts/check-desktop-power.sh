#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp models/DesktopPower.mo models/run-desktop-power.mos "$work/"
if [[ "${DOMITRA_NATIVE:-0}" == 1 ]]; then
  (cd "$work"; omc run-desktop-power.mos)
else
  docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$work:/work" -w /work --entrypoint omc openmodelica/openmodelica:v1.27.1-minimal run-desktop-power.mos
fi
test -s "$work/DesktopPower_res.csv"
for scenario in DesktopPower DesktopPowerIdle DesktopPowerUncapped DesktopPowerCurve; do
  test -s "$work/${scenario}_res.csv"
  node scripts/compare-desktop-power.mjs "$work/${scenario}_res.csv" "$scenario"
done
