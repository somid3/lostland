#!/usr/bin/env python3
"""Batches the Bahá'í videos turned down as spoken (judge: "not music") or of unsure music status, whose judge note
or title points to a prayer or Writing, for a narrow check: is it a reading or recitation of a Bahá'í prayer or
Writing? (the owner, 2026-12-20: add spoken readings and videos not known to be music). Ids come from a JSON list
(argv[1]); writes judge3/in/batch-NNN.jsonl (300 rows each), skipping ids already in judge3/out."""
import csv,json,os,glob,sys
sys.path.insert(0,os.path.dirname(__file__))
from common import *
csv.field_size_limit(10**9)
D=ROOT+'/judge3'; os.makedirs(D+'/in',exist_ok=True); os.makedirs(D+'/out',exist_ok=True)
done=set()
for f in glob.glob(D+'/out/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: done.add(json.loads(l)['id'])
        except Exception: pass
want=[i for i in json.load(open(sys.argv[1])) if i not in done]; ws=set(want)
rej={r['video_id']:r for r in csv.DictReader(open(ROOT+'/rejected.tsv',encoding='utf8'),delimiter='\t') if r['video_id'] in ws}
meta={}
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    i=l[8:30].split('"')[0] if l.startswith('{"id": "') else None
    if i in ws:
        try: meta[i]=json.loads(l)
        except Exception: pass
rows=[]
for i in want:
    d=meta.get(i,{}); r=rej.get(i,{})
    rows.append({'id':i,'title':d.get('title') or r.get('title',''),'channel':d.get('channel') or r.get('channel',''),
                 'desc':(d.get('description') or '')[:700],'seconds':d.get('duration',''),'judge_note':r.get('reject_reason','')})
for n in range(0,len(rows),300):
    with open(f'{D}/in/batch-{n//300+1:03d}.jsonl','w',encoding='utf8') as o:
        for x in rows[n:n+300]: o.write(json.dumps(x,ensure_ascii=False)+'\n')
print('rows',len(rows),'with metadata',len(meta),'batches',(len(rows)+299)//300)
