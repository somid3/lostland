#!/usr/bin/env python3
"""Batches the songs whose place on the site is unclear for a narrow second check (owner's rule 2026-12-20:
the site lists only songs that set a Bahá'í quote or prayer, or Alláh-u-Abhá / Yá Bahá'u'l-Abhá).
Unclear = in catalog.tsv, not instrumental, not already a Writing type (sung prayer/quote, Hidden Word,
recitation) and not a Greatest Name video, but the judge named a text that is not "original lyrics".
Writes judge2/in/batch-NNN.jsonl (300 rows each), skipping ids already in judge2/out. Usage: make_writing_batches.py [--flush]  (without --flush only full batches of 300 are written)"""
import csv,json,os,glob,re,sys
sys.path.insert(0,os.path.dirname(__file__))
from common import *
from site_lists_rules import unclear
csv.field_size_limit(10**9)
D=ROOT+'/judge2'; os.makedirs(D+'/in',exist_ok=True); os.makedirs(D+'/out',exist_ok=True)
done=set()
for f in glob.glob(D+'/out/*.jsonl')+glob.glob(D+'/in/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: done.add(json.loads(l)['id'])
        except Exception: pass
rows=[r for r in csv.DictReader(open(ROOT+'/catalog.tsv',encoding='utf8'),delimiter='\t') if unclear(r) and r['video_id'] not in done]
g=lambda r,k:(r.get(k) or '').strip()
n=max([int(re.search(r'(\d+)',os.path.basename(f)).group(1)) for f in glob.glob(D+'/in/*.jsonl')]+[0])
made=0
full=len(rows)-len(rows)%300 if "--flush" not in sys.argv else len(rows)  # only full batches unless --flush
for i in range(0,full,300):
    n+=1; made+=1
    with open(f'{D}/in/batch-{n:03d}.jsonl','w',encoding='utf8') as o:
        for r in rows[i:i+300]:
            o.write(json.dumps({'id':r['video_id'],'title':g(r,'title'),'channel':g(r,'channel'),'desc':g(r,'description')[:700],
                                'kind':g(r,'kind'),'judged_text':g(r,'bahai_text'),'pinned':g(r,'pinned_comment')[:300]},ensure_ascii=False)+'\n')
print('unclear rows',len(rows),'batches made',made,'last',n)
