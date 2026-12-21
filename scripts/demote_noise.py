#!/usr/bin/env python3
"""Move queued videos from big off-topic channels to the back of the queue (priority 9).
A channel counts as off-topic when at least 200 of its videos have been fetched and
under 3% of them show any Bahá'í word and under 3% were accepted by the judge. Also off-topic: at least 500 fetched and under 0.5% accepted, whatever the word count
(a Shia TV channel matched the Bahá'í word test on 3.5% of its titles). Nothing is deleted: priority 9 is fetched last.
Added 2026-12-20 after one stock-footage channel (WildFilmsIndia) filled half the queue."""
import os,json,collections
from common import *
# group by the channel name the queue knows (candidates.tsv), so localized names match
ch={}
for l in open(ROOT+'/candidates.tsv',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>2: ch[p[0]]=p[2]
import csv; csv.field_size_limit(10**9)
accid=set(r['video_id'] for r in csv.DictReader(open(ROOT+'/catalog.tsv',encoding='utf8'),delimiter='\t'))
seen=collections.Counter(); hit=collections.Counter(); acc=collections.Counter()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except Exception: continue
    c=ch.get(d.get('id')) or d.get('channel')
    if not c: continue
    seen[c]+=1
    if d.get('id') in accid: acc[c]+=1
    if BAHAI.search((d.get('title') or '')+' '+(d.get('description') or d.get('desc') or '')[:1500]): hit[c]+=1
noisy={c for c,n in seen.items() if (n>=200 and hit[c]/n<0.03 and acc[c]/n<0.03) or (n>=500 and acc[c]/n<0.005)}
Q=[]; moved=collections.Counter()
for l in open(ROOT+'/queue.txt',encoding='utf8'):
    p=l.strip().split('\t')
    if not p[0]: continue
    pr=int(p[1]) if len(p)>1 else 3
    if pr<9 and ch.get(p[0]) in noisy: pr=9; moved[ch[p[0]]]+=1
    elif pr==9 and ch.get(p[0]) not in noisy: pr=4
    Q.append((p[0],pr))
Q.sort(key=lambda x:x[1])
open(ROOT+'/queue.tmp','w').write(''.join(f'{a}\t{b}\n' for a,b in Q)); os.replace(ROOT+'/queue.tmp',ROOT+'/queue.txt')
print('noisy channels',len(noisy),'moved to back',sum(moved.values()),moved.most_common(8))
open(ROOT+'/raw/demoted.last','w').write(str(sum(moved.values())))
