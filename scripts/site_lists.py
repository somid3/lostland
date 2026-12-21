#!/usr/bin/env python3
"""Builds the two lists meant for the site from catalog.tsv (the owner's rule, 2026-12-20; rules in site_lists_rules.py).
site/songs.tsv: songs that set the words of a Bahá'í Writing or prayer, or Yá Bahá'u'l-Abhá:
  - a sung or recited prayer, quote, Hidden Word or tablet (judge's kind) whose text the judge named,
    or whose title or description calls it a prayer or a Writing;
  - a Yá Bahá'u'l-Abhá song (title or named text);
  - a song the narrow second check (judge2/out, see make_writing_batches.py) found sets a Writing or prayer.
site/meditation-allahuabha.tsv: videos that repeat Alláh-u-Abhá (title or named text, or the second check),
  for the Meditation section; kept apart from songs.tsv. A description alone is not enough, since many
  descriptions only sign off with "Alláh-u-Abhá".
Left out: original lyrics about the Faith, instrumentals (also of the Greatest Name), songs with no Writing.
Both files keep catalog.tsv's columns plus `list_reason`; site/music.jsonl holds both lists slimmed, one video a line."""
import csv,os,sys,json,glob,collections
sys.path.insert(0,os.path.dirname(__file__))
from common import *
from site_lists_rules import classify
csv.field_size_limit(10**9)
writing={}
for f in glob.glob(ROOT+'/judge2/out/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: d=json.loads(l); writing[d['id']]=d
        except Exception: pass
rows=list(csv.DictReader(open(ROOT+'/catalog.tsv',encoding='utf8'),delimiter='\t'))
cols=list(rows[0].keys())+['list_reason'] if rows else []
out={'songs':[],'meditation':[]}; why=collections.Counter()
for r in rows:
    l,reason=classify(r,writing)
    why[reason.split(':')[0]]+=1
    if l: r=dict(r); r['list_reason']=reason; out[l].append(r)
# videos the owner chose by hand (owner_include.tsv: video_id, kind, bahai_text, reason), kept on the songs list
# even when the judge or the rules left them out (e.g. spoken prayers judged "not music"); 2026-12-20
inc_path=ROOT+'/owner_include.tsv'
if os.path.exists(inc_path):
    listed={r['video_id'] for L in out.values() for r in L}
    by_id={r['video_id']:r for r in rows}
    inc=[r for r in csv.DictReader(open(inc_path,encoding='utf8'),delimiter='\t') if r['video_id'] not in listed]
    need={r['video_id'] for r in inc if r['video_id'] not in by_id}
    meta={}
    if need:
        for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
            if any(i in l for i in need):
                try: d=json.loads(l)
                except Exception: continue
                if d.get('id') in need: meta[d['id']]=d
    for o in inc:
        i=o['video_id']; r=dict(by_id.get(i) or {})
        if not r:
            d=meta.get(i)
            if not d: print('owner_include: no metadata for',i); continue
            r={'url':'https://www.youtube.com/watch?v='+i,'video_id':i,'title':d.get('title',''),'channel':d.get('channel',''),
               'channel_url':d.get('channel_url',''),'upload_date':d.get('upload_date',''),'duration_s':d.get('duration',''),
               'views':d.get('view_count',''),'languages':d.get('language') or '','captured':d.get('captured','')}
        if o.get('kind'): r['kind']=o['kind']
        if o.get('bahai_text'): r['bahai_text']=o['bahai_text']
        r['list_reason']=o.get('reason') or 'owner'
        out['songs'].append(r); why['owner']+=1
# spoken readings (the owner, 2026-12-20): videos turned down as spoken or of unsure music status that the reading
# check (make_reading_batches.py, reading_check_workflow.js → judge3/out) found read or recite a Bahá'í prayer or Writing
reads={}
for f in glob.glob(ROOT+'/judge3/out/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: d=json.loads(l)
        except Exception: continue
        if d.get('reading') is True: reads[d['id']]=d
listed={r['video_id'] for L in out.values() for r in L}
need={i for i in reads if i not in listed}
if need:
    meta={}
    for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
        i=l[8:30].split('"')[0] if l.startswith('{"id": "') else None
        if i in need:
            try: meta[i]=json.loads(l)
            except Exception: pass
    for i in sorted(need):
        d=meta.get(i); x=reads[i]
        if not d: continue
        gn=x.get('greatest_name') or ''
        r={'url':'https://www.youtube.com/watch?v='+i,'video_id':i,'title':d.get('title',''),'channel':d.get('channel',''),
           'channel_url':d.get('channel_url',''),'upload_date':d.get('upload_date',''),'duration_s':d.get('duration',''),
           'views':d.get('view_count',''),'languages':d.get('language') or '','captured':d.get('captured',''),
           'kind':'recited_with_music' if x.get('music')=='yes' else 'recitation','bahai_text':x.get('text') or '',
           'list_reason':'reading: '+(x.get('why') or '')}
        out['meditation' if gn=='allahuabha' else 'songs'].append(r); why['reading']+=1
# videos the owner took off the site by hand (owner_exclude.tsv: video_id, reason); they stay out whatever the
# judges or the lists above say
exc_path=ROOT+'/owner_exclude.tsv'
if os.path.exists(exc_path):
    gone={r['video_id'] for r in csv.DictReader(open(exc_path,encoding='utf8'),delimiter='\t')}
    for name in out:
        before=len(out[name]); out[name]=[r for r in out[name] if r['video_id'] not in gone]
        why['dropped: owner']+=before-len(out[name])
# the owner, 2026-12-20: no clips under 20 seconds, no previews or teasers (a length nobody read stays)
import re
def too_short(r):
    try: return float(r.get('duration_s') or 'x')<20
    except Exception: return False
PREVIEW=re.compile(r'\b(previews?|teasers?)\b',re.I)
for name in out:
    keep=[]
    for r in out[name]:
        if too_short(r): why['dropped: under 20 seconds']+=1
        elif PREVIEW.search(r.get('title') or ''): why['dropped: preview']+=1
        else: keep.append(r)
    out[name]=keep
# the owner, 2026-12-21: a video stays only if it has an audience: 50+ likes, or 10+ comments, or over 1,000
# views (numbers as captured in meta.jsonl). Videos the owner added by hand are exempt.
pop={}
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except Exception: continue
    pop[d.get('id')]=((d.get('like_count') or 0),len(d.get('comments') or []),(d.get('view_count') or 0))
hand=set()
if os.path.exists(inc_path):
    hand={r['video_id'] for r in csv.DictReader(open(inc_path,encoding='utf8'),delimiter='\t')}
for name in out:
    keep=[]
    for r in out[name]:
        li,co,vi=pop.get(r['video_id'],(0,0,0))
        if r['video_id'] in hand or li>=50 or co>=10 or vi>1000: keep.append(r)
        else: why['dropped: small audience']+=1
    out[name]=keep
os.makedirs(ROOT+'/site',exist_ok=True)
for name,L in (('songs.tsv',out['songs']),('meditation-allahuabha.tsv',out['meditation'])):
    with open(ROOT+'/site/'+name+'.tmp','w',encoding='utf8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=cols,delimiter='\t',extrasaction='ignore'); w.writeheader(); w.writerows(L)
    os.replace(ROOT+'/site/'+name+'.tmp',ROOT+'/site/'+name)
# one JSON line per video of both lists, slim, for the site's build script (lostland scripts/build-music-youtube.mjs)
def num(v):
    try: return int(float(v))
    except Exception: return None
with open(ROOT+'/site/music.jsonl.tmp','w',encoding='utf8') as f:
    for name in ('songs','meditation'):
        for r in out[name]:
            g=lambda k:str(r.get(k) or '').strip()
            f.write(json.dumps({'id':g('video_id'),'url':g('url'),'title':g('title'),'artist':g('artist'),'channel':g('channel'),
                'channel_url':g('channel_url'),'langs':[x for x in g('languages').split(',') if x.strip()],'seconds':num(g('duration_s')),
                'views':num(g('views')),'kind':g('kind'),'text':g('bahai_text'),'upload_date':g('upload_date'),'captured':g('captured'),
                'list':name,'reason':g('list_reason')},ensure_ascii=False)+'\n')
os.replace(ROOT+'/site/music.jsonl.tmp',ROOT+'/site/music.jsonl')
print('site songs',len(out['songs']),'| meditation (Alláh-u-Abhá)',len(out['meditation']),'|',dict(why))
