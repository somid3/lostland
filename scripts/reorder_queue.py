#!/usr/bin/env python3
"""Fetch the likeliest songs first. Added 2026-12-20 at the owner's request.
1. Sets aside queued videos from channels that show only one Bahá'í piece so far:
   at least 30 of the channel's videos fetched, at most 1 accepted and at most 1 with a Bahá'í word.
   They move to raw/set_aside.tsv (id, channel, date); nothing is deleted, and a channel that
   later shows more Bahá'í content gets its videos back into the queue.
2. Reorders the weak leads (priority 4) by a score; priorities 2 and 9 keep their order:
   title with a Bahá'í word +100; channel's accepted share so far (smoothed) up to +50;
   from a playlist +10; a channel not yet sampled gets a middle score so it is tried early;
   shorts -5.
Writes how many it set aside to raw/demoted.last (added to demote_noise's count), so
hourly.sh restarts the fetcher when many videos left the queue."""
import os,json,collections,csv,datetime
from common import *
csv.field_size_limit(10**9)
cand={}
for l in open(ROOT+'/candidates.tsv',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>3: cand[p[0]]=(p[1],p[2],p[3])
accid=set(r['video_id'] for r in csv.DictReader(open(ROOT+'/catalog.tsv',encoding='utf8'),delimiter='\t'))
seen=collections.Counter(); hit=collections.Counter(); acc=collections.Counter()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except Exception: continue
    c=cand.get(d.get('id'),(0,None))[1] or d.get('channel')
    if not c: continue
    seen[c]+=1
    if d.get('id') in accid: acc[c]+=1
    if BAHAI.search((d.get('title') or '')+' '+(d.get('description') or d.get('desc') or '')[:1500]): hit[c]+=1
def single(c): return c and seen[c]>=30 and acc[c]<=1 and hit[c]<=1
SA=ROOT+'/raw/set_aside.tsv'
aside={}
if os.path.exists(SA):
    for l in open(SA,encoding='utf8'):
        p=l.rstrip('\n').split('\t')
        if p[0]: aside[p[0]]=p
Q=[]
for l in open(ROOT+'/queue.txt',encoding='utf8'):
    p=l.strip().split('\t')
    if p[0]: Q.append((p[0],int(p[1]) if len(p)>1 else 3))
inq={i for i,_ in Q}
# bring back set-aside videos whose channel now shows more Bahá'í content
back=[i for i,p in aside.items() if not single(p[1] if len(p)>1 else None) and i not in inq]
for i in back: Q.append((i,4)); del aside[i]
today=datetime.date.today().isoformat()
keep=[]; newaside=collections.Counter()
for i,pr in Q:
    c=cand.get(i,(0,None,0))[1]
    if pr<9 and single(c): aside[i]=[i,c,today]; newaside[c]+=1
    else: keep.append((i,pr))
def score(i):
    t,c,src=cand.get(i,('',None,''))
    s=100 if BAHAI.search(t or '') else 0
    s+= 50*(acc[c]+0.5)/(seen[c]+5) if seen[c]>=5 else 15
    if src.startswith('playlist'): s+=10
    if '(shorts)' in src: s-=5
    return -s
keep.sort(key=lambda x:(x[1],score(x[0]) if x[1]==4 else 0))
open(ROOT+'/queue.tmp','w').write(''.join(f'{a}\t{b}\n' for a,b in keep)); os.replace(ROOT+'/queue.tmp',ROOT+'/queue.txt')
open(SA+'.tmp','w',encoding='utf8').write(''.join('\t'.join(p)+'\n' for p in aside.values())); os.replace(SA+'.tmp',SA)
n=sum(newaside.values())
try: prev=int(open(ROOT+'/raw/demoted.last').read().strip() or 0)
except Exception: prev=0
open(ROOT+'/raw/demoted.last','w').write(str(prev+n))
print('set aside',n,'from',len(newaside),'channels',newaside.most_common(5),'| brought back',len(back),'| queue',len(keep),'| set aside total',len(aside))
