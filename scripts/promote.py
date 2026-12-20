#!/usr/bin/env python3
"""Turns leads into work: (1) videos -> candidates.tsv + queue.txt, (2) playlists -> raw/tolist-playlists-N.tsv, (3) channels -> raw/tolist-channels-N.tsv.
Idempotent; run any time. Rows it declines to promote go to unreviewed_leads.tsv with the reason (never judged, never fetched)."""
import sys,os,json,re,glob,collections,unicodedata,time
sys.path.insert(0,os.path.dirname(__file__))
from common import *
def norm(s):
    s=unicodedata.normalize('NFKD',s or ''); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9؀-ۿЀ-ӿऀ-ॿ一-鿿]+",' ',s.lower()).strip()
cand=load_ids(ROOT+'/candidates.tsv'); unrev=load_ids(ROOT+'/unreviewed_leads.tsv')
listed=load_ids(ROOT+'/listed.tsv')
# incipits
INC=[]
for l in open(ROOT+'/leads/incipit-queries.tsv',encoding='utf8'):
    q=norm(re.sub(r'\b(song|sung|chant|chanted|prayer|music|cancion|cantada|oracion|chanson|lied|gebet)\b','',l.split('\t')[0],flags=re.I))
    if len(q)>=12 and len(q.split())>=3 or re.search(r'[؀-ۿ一-鿿]',q) and len(q)>=8: INC.append(q)
INC=sorted(set(INC),key=len)
def has_inc(t):
    n=norm(t); return any(q in n for q in INC)
# artists
ART={}
for l in open(ROOT+'/artists_leads.tsv',encoding='utf8'):
    p=l.split('\t')
    for nm in p[0].split(' / '):
        k=norm(re.sub(r'\(.*?\)','',nm))
        if len(k)>=5 and k not in('name',): ART[k]=p[0]
# channel stats from meta + confirmed
chan_b=collections.Counter(); chan_name={}
if os.path.exists(ROOT+'/meta.jsonl'):
    for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
        try: d=json.loads(l)
        except Exception: continue
        c=d.get('channel_id')
        if not c: continue
        chan_name[c]=d.get('channel')
        if BAHAI.search((d.get('title') or '')+' '+(d.get('channel') or '')+' '+(d.get('description') or '')[:1500]) : chan_b[c]+=1
good_ch=set(c for c,n in chan_b.items() if n>=3)
if os.path.exists(ROOT+'/channels_confirmed.tsv'): good_ch|=load_ids(ROOT+'/channels_confirmed.tsv')
newc=[]; newu=[]; pls={}; chs={}
def add(i,title,ch,trace,prio):
    if i in cand: return
    cand.add(i); newc.append((i,clean(title),clean(ch),clean(trace),prio))
def skip(i,title,ch,trace,why):
    if i in cand or i in unrev: return
    unrev.add(i); newu.append((i,clean(title),clean(ch),clean(trace),why))
# 1 site refs
if os.path.exists(ROOT+'/site_youtube_refs.tsv'):
    for l in open(ROOT+'/site_youtube_refs.tsv',encoding='utf8'):
        p=l.rstrip('\n').split('\t')
        if len(p)<4: continue
        if p[0]=='video': add(p[1],'','', 'embedded/linked on page: '+p[2]+' ('+p[3][:80]+')',1 if 'bahaiblog' in p[2] else 2)
        elif p[0]=='playlist': pls.setdefault(p[1],'linked on page: '+p[2])
        elif p[0]=='channel': chs.setdefault(p[1],'linked on page: '+p[2])
# 2 agent url leads
for f in glob.glob(ROOT+'/leads/urls-*.tsv'):
    for l in open(f,encoding='utf8'):
        p=l.rstrip('\n').split('\t'); u=p[0]; tr='lead agent ('+os.path.basename(f)[5:-4]+'): '+(p[3] if len(p)>3 else '')
        m=re.search(r'(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})',u)
        pl=re.search(r'list=((?:PL|OL|UU)[\w-]+)',u)
        ch=re.search(r'youtube\.com/(channel/UC[\w-]{22}|@[\w.-]+|c/[\w%.-]+|user/[\w.-]+)',u)
        if pl: pls.setdefault(pl.group(1),tr)
        elif m: add(m.group(1),p[2] if len(p)>2 else '','',tr,1)
        elif ch: chs.setdefault(ch.group(1),tr)
# 3 playlist leads
plmeta={}
if os.path.exists(ROOT+'/playlist_leads.jsonl'):
    for l in open(ROOT+'/playlist_leads.jsonl',encoding='utf8'):
        d=json.loads(l); i=d['id']
        if not i or i[:2] not in('PL','OL'): continue
        plmeta.setdefault(i,d)
        t=(d.get('title') or '')+' '+(d.get('owner') or '')
        if BAHAI.search(t) or has_inc(d.get('title') or '') or d.get('owner_id') in good_ch: pls.setdefault(i,d.get('trace') or '')
# 4 listings
plist_title={}
if os.path.exists(ROOT+'/listings.jsonl'):
    for l in open(ROOT+'/listings.jsonl',encoding='utf8'):
        d=json.loads(l); i=d['id']; src=d.get('src') or ''; tr=d.get('trace') or ''
        t=d.get('title') or ''; ch=d.get('channel') or ''; cid=d.get('channel_id'); txt=t+' '+ch+' '+(d.get('desc') or '')
        if t in('[Private video]','[Deleted video]'): continue
        b=bool(BAHAI.search(txt)); m=bool(MUSIC.search(txt)); inc=has_inc(t); gc=cid in good_ch
        nch=norm(re.sub(r'- topic$','',ch,flags=re.I)); art=nch in ART
        if src.startswith('ytsearch') or src.startswith('related:'):
            q=src.split(':',1)[1]
            if 'bare name' in tr:
                an=norm(q)
                ok=an and (an in norm(t) or an in norm(ch)) or b or gc
                why='bare artist-name search hit without the artist name or any Bahá’í signal'
            elif 'artist lead' in tr:
                an=norm(q.replace("Bahá'í",''))
                ok=b or gc or (an and (an in norm(t) or an in norm(ch)))
                why='artist+Bahá’í search hit with neither the artist name nor a Bahá’í signal'
            else:
                ok=b or gc or art or inc
                why='incipit/title search hit with no Bahá’í signal, known channel or incipit match in title'
            if ok: add(i,t,ch,tr,2 if (b or gc or art) else 3)
            else: skip(i,t,ch,tr,why)
            # artist-named channels become channel leads
            if cid and art and ('artist lead' in tr): chs.setdefault('channel/'+cid,'channel name matches artist lead: '+ART[nch])
        else:
            stitle=d.get('src_title') or ''
            if 'list=' in src or src.startswith('https://www.youtube.com/playlist'):
                if MUSIC.search(stitle) or b and m or inc or gc or art or (b and (d.get('duration') or 0) and 45<=d['duration']<=600): add(i,t,ch,tr+' ['+stitle[:60]+']',2)
                elif b: add(i,t,ch,tr+' ['+stitle[:60]+']',4)
                else: skip(i,t,ch,tr+' ['+stitle[:60]+']','in a non-music-titled playlist, no Bahá’í or music signal in title')
            else: # channel tab listing: all uploads of a lead/confirmed channel
                add(i,t,ch,tr,2 if (m or inc) else 4)
with open(ROOT+'/candidates.tsv','a',encoding='utf8') as o:
    for r in newc: o.write('\t'.join(r[:4])+'\t'+TODAY+'\n')
with open(ROOT+'/unreviewed_leads.tsv','a',encoding='utf8') as o:
    for r in newu: o.write('\t'.join(r)+'\t'+TODAY+'\n')
# queue rewrite: keep existing order/prio, add new
Q=[]
for l in open(ROOT+'/queue.txt',encoding='utf8'):
    p=l.strip().split('\t')
    if p[0]: Q.append((p[0],int(p[1]) if len(p)>1 else 3))
Q+= [(r[0],r[4]) for r in newc]
metadone=set()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    m=re.match(r'\{"id": "([\w-]{11})"',l)
    if m: metadone.add(m.group(1))
metadone|=load_ids(ROOT+'/meta_errors.tsv')
Q=[q for q in Q if q[0] not in metadone]
Q.sort(key=lambda x:x[1])
open(ROOT+'/queue.tmp','w').write(''.join(f'{a}\t{b}\n' for a,b in Q)); os.replace(ROOT+'/queue.tmp',ROOT+'/queue.txt')
# playlists/channels to list
stamp=time.strftime('%H%M%S')
npl=[(i,tr) for i,tr in pls.items() if 'https://www.youtube.com/playlist?list='+i not in listed]
if npl:
    with open(ROOT+f'/raw/tolist-playlists-{stamp}.tsv','w',encoding='utf8') as o:
        for i,tr in npl: o.write(f"https://www.youtube.com/playlist?list={i}\tplaylist {i} «{clean((plmeta.get(i) or {}).get('title') or '')[:70]}» (found via {clean(tr)[:90]})\n")
# channels: explicit leads + channel search hits that look Bahá'í + good_ch
if os.path.exists(ROOT+'/channel_leads.jsonl'):
    for l in open(ROOT+'/channel_leads.jsonl',encoding='utf8'):
        d=json.loads(l)
        if d.get('id','').startswith('UC') and BAHAI.search((d.get('title') or '')+' '+(d.get('desc') or '')): chs.setdefault('channel/'+d['id'],d.get('trace') or '')
for c in good_ch: chs.setdefault('channel/'+c,f'channel with >=3 Bahá’í-looking fetched videos ({chan_name.get(c)})')
nch=0
with open(ROOT+f'/raw/tolist-channels-{stamp}.tsv','w',encoding='utf8') as o:
    for c,tr in chs.items():
        base='https://www.youtube.com/'+c
        for tab in ('videos','shorts','streams','playlists'):
            u=base+'/'+tab
            if u not in listed: o.write(f"{u}\tchannel uploads ({tab}) of {c} — {clean(tr)[:110]}\n"); nch+=1
print('new candidates',len(newc),'unreviewed',len(newu),'queue',len(Q),'playlists to list',len(npl),'channel tabs to list',nch,'good_ch',len(good_ch))
