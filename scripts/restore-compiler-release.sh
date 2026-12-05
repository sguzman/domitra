#!/usr/bin/env bash
set -euo pipefail
dest="$1"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
asset=domitra-compiler-7f5f8c9.tar.gz
gh release download compiler-7f5f8c9-recovery-v1 --repo sguzman/domitra --pattern "$asset" --dir "$work"
echo "3453d12cb7597c62c94631874ab450c672982c61fa194d9068c158be021f1c8e  $work/$asset" | sha256sum -c -
mkdir -p "$dest"
test ! -e "$dest/compiler"
tar -xzf "$work/$asset" -C "$dest"
(cd "$dest/compiler"; sha256sum -c SHA256SUMS)
grep -F 'Source revision: 7f5f8c9a3e31b4e2dc0e168e28acb5ae35b64e45' "$dest/compiler/README.txt"
test -s "$dest/compiler/licenses/AGPL-3.0.txt"
