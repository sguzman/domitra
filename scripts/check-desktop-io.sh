#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp models/DesktopIO.mo models/run-desktop-io.mos "$work/"
if [[ "${DOMITRA_NATIVE:-0}" == 1 ]]; then
  (cd "$work"; omc run-desktop-io.mos)
else
  docker run --rm --user "$(id -u):$(id -g)" -e HOME=/tmp -v "$work:/work" -w /work --entrypoint omc openmodelica/openmodelica:v1.27.1-minimal run-desktop-io.mos
fi
for scenario in DesktopIO DesktopIONarrow DesktopIOQueue DesktopIOIdle; do
  test -s "$work/${scenario}_res.csv"
  node scripts/compare-desktop-io.mjs "$work/${scenario}_res.csv" "$scenario"
done
