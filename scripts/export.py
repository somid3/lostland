#!/usr/bin/env python3
"""Snapshot the whole catalog state into a folder that can be committed to git.

  scripts/export.py TARGET [--no-commenters]

Small files are copied as they are; large ones are gzipped (every file stays well under
GitHub's 100 MB limit). --no-commenters drops comment author handles from meta.jsonl.
Restore on another machine with scripts/import.py (see HANDOFF.md).
Safe to run while fetch_meta.py is working: it reads, never writes, the live files.
"""
import os, sys, shutil, gzip, json, tarfile, glob
from common import ROOT

if len(sys.argv) < 2:
    sys.exit(__doc__)
T = os.path.abspath(sys.argv[1]); STRIP = '--no-commenters' in sys.argv
os.makedirs(T, exist_ok=True)

PLAIN = ['README.md', 'HANDOFF.md', 'progress.md', 'queue.txt', 'meta_errors.tsv', 'listed.tsv',
         'channels.tsv', 'playlists.tsv', 'artists_leads.tsv', 'channels_confirmed.tsv',
         'site_youtube_refs.tsv', 'judge/models.tsv', 'judge/batched.tsv', 'owner_include.tsv', 'owner_exclude.tsv']
GZ = ['meta.jsonl', 'listings.jsonl', 'catalog.tsv', 'catalog.jsonl', 'rejected.tsv', 'candidates.tsv',
      'playlist_leads.jsonl', 'channel_leads.jsonl', 'unreviewed_leads.tsv', 'judge/rule_decisions.jsonl',
      'site/songs.tsv', 'site/meditation-allahuabha.tsv', 'site/music.jsonl']

def cp(rel):
    src = os.path.join(ROOT, rel)
    if not os.path.exists(src): return
    dst = os.path.join(T, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)

for rel in PLAIN: cp(rel)
for d in ['scripts', 'leads']:
    shutil.copytree(os.path.join(ROOT, d), os.path.join(T, d), dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns('__pycache__'))

for rel in GZ:
    src = os.path.join(ROOT, rel)
    if not os.path.exists(src): continue
    dst = os.path.join(T, 'data', rel.replace('/', '__') + '.gz'); os.makedirs(os.path.dirname(dst), exist_ok=True)
    with open(src, 'rb') as f, gzip.open(dst, 'wb', compresslevel=6) as g:
        if rel == 'meta.jsonl' and STRIP:
            for line in f:
                try:
                    d = json.loads(line)
                    for c in d.get('comments') or []: c.pop('author', None)
                    g.write((json.dumps(d, ensure_ascii=False) + '\n').encode())
                except Exception:
                    pass  # a half-written last line from the live fetcher
        else:
            shutil.copyfileobj(f, g)

# a compressed file over 50 MB is cut into 45 MB parts (X.gz.00, X.gz.01 …; GitHub refuses files over 100 MB
# and warns over 50); import.py joins them again
PART = 45 * 1024 * 1024
for p in glob.glob(os.path.join(T, 'data', '*.gz.[0-9][0-9]')): os.remove(p)
for p in glob.glob(os.path.join(T, 'data', '*.gz')):
    if os.path.getsize(p) <= 50 * 1024 * 1024: continue
    with open(p, 'rb') as f:
        i = 0
        while chunk := f.read(PART):
            with open(f'{p}.{i:02d}', 'wb') as g: g.write(chunk)
            i += 1
    os.remove(p)

# judge verdicts (all) and only the input batches still waiting for a verdict
outs = {os.path.basename(p) for p in glob.glob(os.path.join(ROOT, 'judge/out/*.jsonl'))}
with tarfile.open(os.path.join(T, 'data', 'judge.tar.gz'), 'w:gz') as tf:
    for p in sorted(glob.glob(os.path.join(ROOT, 'judge/out/*.jsonl'))):
        tf.add(p, arcname='judge/out/' + os.path.basename(p))
    for p in sorted(glob.glob(os.path.join(ROOT, 'judge/in/*.jsonl'))):
        if os.path.basename(p) not in outs:
            tf.add(p, arcname='judge/in/' + os.path.basename(p))
# the second check (judge2) and the reading check (judge3): inputs and verdicts
for name in ('judge2', 'judge3'):
    files = sorted(glob.glob(os.path.join(ROOT, name, '*/*.jsonl')))
    if not files: continue
    with tarfile.open(os.path.join(T, 'data', name + '.tar.gz'), 'w:gz') as tf:
        for p in files: tf.add(p, arcname=os.path.relpath(p, ROOT))
# raw/: lists still to be listed, related-trace progress, stats (logs left out)
with tarfile.open(os.path.join(T, 'data', 'raw.tar.gz'), 'w:gz') as tf:
    for p in sorted(glob.glob(os.path.join(ROOT, 'raw/*'))):
        if p.endswith('.log') or os.path.isdir(p): continue
        tf.add(p, arcname='raw/' + os.path.basename(p))

total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(T) for f in fs)
big = [(os.path.getsize(os.path.join(dp, f)), os.path.join(dp, f)) for dp, _, fs in os.walk(T) for f in fs]
print(f'exported to {T}: {total/1e6:.1f} MB; largest file {max(big)[0]/1e6:.1f} MB ({os.path.relpath(max(big)[1], T)})')
