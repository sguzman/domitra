"""Collect and verify registry crate source archives from upstream lockfiles."""
import concurrent.futures
import hashlib
import pathlib
import sys
import time
import tomllib
import urllib.request
root, dest = map(pathlib.Path, sys.argv[1:])
dest.mkdir(parents=True, exist_ok=True)
packages = {}
other = set()
for lock in sorted(root.rglob("Cargo.lock")):
    for p in tomllib.loads(lock.read_text()).get("package", []):
        source = p.get("source", "")
        if source == "registry+https://github.com/rust-lang/crates.io-index":
            key = (p["name"], p["version"])
            checksum = p["checksum"]
            if key in packages and packages[key] != checksum:
                raise ValueError(f"Conflicting checksums: {key}")
            packages[key] = checksum
        elif source:
            other.add((p["name"], p["version"], source))
def fetch(item):
    (name, version), digest = item
    url = f"https://static.crates.io/crates/{name}/{name}-{version}.crate"
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=45) as response:
                data = response.read()
            if hashlib.sha256(data).hexdigest() != digest:
                raise ValueError(f"Checksum mismatch: {name} {version}")
            (dest / f"{name}-{version}.crate").write_bytes(data)
            return
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    list(pool.map(fetch, packages.items()))
(dest / "SHA256SUMS").write_text("".join(f"{v}  {k[0]}-{k[1]}.crate\n" for k,v in sorted(packages.items())))
(dest / "non-registry-sources.txt").write_text("".join("\t".join(x)+"\n" for x in sorted(other)))
print(f"Verified {len(packages)} registry archives; {len(other)} non-registry sources require review")
