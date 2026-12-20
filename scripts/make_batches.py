#!/usr/bin/env python3
"""Build judging batches from meta.jsonl for videos not yet judged or batched. Groups by channel so the judge sees context.
Usage: make_batches.py [batch_size=50] [max_batches]. Writes judge/in/batch-NNNN.jsonl and appends ids to judge/batched.tsv."""
import sys,os,json,glob,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
BS=int(sys.argv[1]) if len(sys.argv)>1 else 50
MAXB=int(sys.argv[2]) if len(sys.argv)>2 else 10**9
batched=load_ids(ROOT+'/judge/batched.tsv')
if os.path.exists(ROOT+'/judge/rule_decisions.jsonl'):
    for _l in open(ROOT+'/judge/rule_decisions.jsonl',encoding='utf8'): batched.add(json.loads(_l)['id'])
trace={}
for l in open(ROOT+'/candidates.tsv',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>3 and p[0] not in trace: trace[p[0]]=p[3]
rows=[];seen=set()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except Exception: continue
    i=d['id']
    if i in batched or i in seen: continue
    seen.add(i)
    cs=d.get('comments') or []
    pin=[c for c in cs if c.get('is_pinned')]
    samp=[clean(c['text'])[:90] for c in cs if not c.get('is_pinned') and (not c.get('parent') or c.get('parent')=='root') and len(clean(c['text']))>12][:2]
    r={'id':i,'title':d.get('title'),'channel':d.get('channel'),'date':d.get('upload_date'),'dur_s':d.get('duration'),'views':d.get('view_count'),
       'desc':clean(re.sub(r'https?://\S+','',d.get('description') or ''))[:320]}
    if d.get('tags'): r['tags']=d['tags'][:6]
    if d.get('categories'): r['cat']=d['categories'][0]
    for k in ('track','artist','album'):
        if d.get(k): r[k]=d[k]
    if d.get('auto_caption_langs'): r['spoken_lang_guess']=d['auto_caption_langs'][0].replace('-orig','')
    if pin: r['pinned']=clean(pin[0]['text'])[:200]
    if samp: r['comments']=samp
    if d.get('live_status') not in (None,'not_live'): r['live']=d['live_status']
    r['found_by']=(trace.get(i) or '')[:90]
    for k in ('views','date'): r.pop(k,None) if k=='views' else None
    rows.append(r)
rows.sort(key=lambda r:((r.get('channel') or '').lower(),r.get('date') or ''))
n=max([int(re.search(r'(\d+)',os.path.basename(f)).group(1)) for f in glob.glob(ROOT+'/judge/*/batch-*.jsonl')]+[0]); made=0
for k in range(0,len(rows),BS):
    if made>=MAXB: break
    b=rows[k:k+BS]
    if len(b)<BS and '--flush' not in sys.argv: break
    n+=1; made+=1
    with open(ROOT+f'/judge/in/batch-{n:04d}.jsonl','w',encoding='utf8') as o:
        for r in b: o.write(json.dumps(r,ensure_ascii=False)+'\n')
    with open(ROOT+'/judge/batched.tsv','a') as o:
        for r in b: o.write(f"{r['id']}\tbatch-{n:04d}\n")
print('batches made',made,'last',n,'rows pending',len(rows)-made*BS)
