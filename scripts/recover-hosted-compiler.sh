#!/usr/bin/env bash
set -euo pipefail
# Recover only the compiler subtree from the known successful Pages artifact.
# The authenticated Actions download verifies the artifact digest; the
# distribution's own manifest additionally checks source and main WASM.
archive="$1"
dest="$2"
test -s "$archive"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
tar -tf "$archive" > "$work/entries"
prefix="$(grep -m1 -E '^([.]/)?compiler/README[.]txt$' "$work/entries" | sed 's@README.txt$@@')"
test -n "$prefix"
tar -xf "$archive" -C "$work" --wildcards "${prefix}*"
test -s "$work/compiler/SHA256SUMS"
(cd "$work/compiler"; sha256sum -c SHA256SUMS)
grep -F 'Source revision: 7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45' "$work/compiler/README.txt"
test -s "$work/compiler/licenses/AGPL-3.0.txt"
test ! -e "$dest/compiler"
mv "$work/compiler" "$dest/compiler"
