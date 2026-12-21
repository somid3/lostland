#!/usr/bin/env python3
"""Unpack an exported snapshot (see export.py) into a working catalog folder.

  scripts/import.py WORKDIR        (run from inside the exported folder)

Copies scripts, leads and the small files, gunzips data/*.gz, and untars judge and raw.
Refuses to write into a WORKDIR that already holds meta.jsonl, so live work is never overwritten.
"""
import os, sys, shutil, gzip, tarfile, glob

if len(sys.argv) < 2:
    sys.exit(__doc__)
SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = os.path.abspath(sys.argv[1])
if os.path.exists(os.path.join(W, 'meta.jsonl')):
    sys.exit(f'{W} already has meta.jsonl; pick an empty folder')
os.makedirs(W, exist_ok=True)

for name in os.listdir(SRC):
    p = os.path.join(SRC, name)
    if name == 'data': continue
    if os.path.isdir(p): shutil.copytree(p, os.path.join(W, name), dirs_exist_ok=True)
    else: shutil.copyfile(p, os.path.join(W, name))
# join files that export.py cut into parts (X.gz.00, X.gz.01 …) back into X.gz, in a temporary folder
parts = sorted(glob.glob(os.path.join(SRC, 'data', '*.gz.[0-9][0-9]')))
joined = os.path.join(W, '.joined'); os.makedirs(joined, exist_ok=True)
for whole in sorted({p[:-3] for p in parts}):
    with open(os.path.join(joined, os.path.basename(whole)), 'wb') as g:
        for p in [q for q in parts if q[:-3] == whole]:
            with open(p, 'rb') as f: shutil.copyfileobj(f, g)
for p in glob.glob(os.path.join(SRC, 'data', '*.gz')) + glob.glob(os.path.join(joined, '*.gz')):
    b = os.path.basename(p)
    if b.endswith('.tar.gz'):
        with tarfile.open(p) as tf: tf.extractall(W, filter='data')
        continue
    rel = b[:-3].replace('__', '/'); dst = os.path.join(W, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    with gzip.open(p, 'rb') as f, open(dst, 'wb') as g: shutil.copyfileobj(f, g)
shutil.rmtree(joined, ignore_errors=True)
for d in ['judge/in', 'judge/out', 'raw', 'screen']: os.makedirs(os.path.join(W, d), exist_ok=True)
for s in glob.glob(os.path.join(W, 'scripts', '*')): os.chmod(s, 0o755)
print('imported into', W)
