#!/usr/bin/env python3
"""Builds the deliverables from meta.jsonl + judge outputs + rule decisions + listings.
catalog.tsv / catalog.jsonl : accepted (bahai >= ACCEPT and music yes|unsure)
rejected.tsv               : judged and not accepted (model or rule), with reason
playlists.tsv, channels.tsv, artists.tsv, progress numbers to stdout (json)."""
import sys,os,json,re,glob,collections,datetime
sys.path.insert(0,os.path.dirname(__file__))
from common import *
ACCEPT=0.6
# judge model per batch
def model_for(b):
    n=int(re.search(r'(\d+)',b).group(1))
    for l in open(ROOT+'/judge/models.tsv'):
        r,m,_=l.rstrip('\n').split('\t'); a,z=[int(x) for x in re.findall(r'\d+',r)]
        if a<=n<=z: return m
    for l in open(ROOT+'/judge/models.tsv'):
        pass
    return 'model'
V={}
for f in sorted(glob.glob(ROOT+'/judge/out/*.jsonl')):
    m=model_for(os.path.basename(f))
    for l in open(f,encoding='utf8'):
        try: r=json.loads(l)
        except: continue
        r['judged_by']=m; r.setdefault('why',r.pop('music_reason','') if 'music_reason' in r else '')
        V[r['id']]=r
# escalations override
for f in sorted(glob.glob(ROOT+'/judge/escalated/*.jsonl')):
    for l in open(f,encoding='utf8'):
        try: r=json.loads(l)
        except: continue
        r['judged_by']='escalated: '+r.get('judged_by','claude-opus-5-5'); r.setdefault('why',r.pop('music_reason','') if 'music_reason' in r else '')
        if r.get('id') in V: r['first_pass']={k:V[r['id']].get(k) for k in('bahai','music','kind')}
        V[r['id']]=r
RULE={}
if os.path.exists(ROOT+'/judge/rule_decisions.jsonl'):
    for l in open(ROOT+'/judge/rule_decisions.jsonl',encoding='utf8'):
        r=json.loads(l); RULE[r['id']]=r
TR=collections.defaultdict(list); CAND_T={}
for l in open(ROOT+'/candidates.tsv',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>3:
        if p[3] not in TR[p[0]]: TR[p[0]].append(p[3])
        CAND_T.setdefault(p[0],(p[1],p[2]))
def ts(x):
    try: return datetime.datetime.utcfromtimestamp(x).strftime('%Y-%m-%d')
    except: return ''
cols=['url','video_id','title','channel','channel_url','upload_date','duration_s','views','likes','comments','latest_comment_date','pinned_comment','languages','genre','kind','is_music','music_reason','bahai_text','artist','bahai_confidence','judged_by','found_by','captured','description']
cat=[];rej=[];chan=collections.defaultdict(lambda:{'acc':0,'rej':0,'name':'','url':''}); seen=set()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except: continue
    i=d['id']
    if i in seen: continue
    seen.add(i)
    cs=d.get('comments') or []
    lat=max([c.get('timestamp') or 0 for c in cs] or [0])
    pin=[c for c in cs if c.get('is_pinned')]
    ud=d.get('upload_date') or ''
    base={'url':'https://www.youtube.com/watch?v='+i,'video_id':i,'title':clean(d.get('title')),'channel':clean(d.get('channel')),
      'channel_url':d.get('channel_url') or '','upload_date':(ud[:4]+'-'+ud[4:6]+'-'+ud[6:]) if ud else '','duration_s':d.get('duration') or '',
      'views':d.get('view_count') if d.get('view_count') is not None else '','likes':d.get('like_count') if d.get('like_count') is not None else '',
      'comments':d.get('comment_count') if d.get('comment_count') is not None else '','latest_comment_date':ts(lat) if lat else '',
      'pinned_comment':clean(pin[0]['text']) if pin else '','found_by':' || '.join(TR.get(i,[]))[:600],'captured':d.get('captured') or '',
      'description':d.get('description') or ''}
    c=d.get('channel_id') or ''
    chan[c]['name']=base['channel']; chan[c]['url']=base['channel_url']
    v=V.get(i)
    if v:
        row=dict(base,languages=','.join(v.get('lang') or []),genre=v.get('genre',''),kind=v.get('kind',''),is_music=v.get('music',''),
          music_reason=v.get('why',''),bahai_text=v.get('text',''),artist=v.get('artist',''),bahai_confidence=v.get('bahai',''),judged_by=v.get('judged_by',''),note=v.get('note',''))
        b=v.get('bahai') or 0
        if b>=ACCEPT and v.get('music') in('yes','unsure') and v.get('kind') not in('talk',): cat.append(row); chan[c]['acc']+=1
        else:
            row['reject_reason']=('not Bahá’í (confidence %.2f)'%b) if b<ACCEPT else ('not music: '+(v.get('why') or v.get('kind') or ''))
            rej.append(row); chan[c]['rej']+=1
    elif i in RULE:
        r=RULE[i]; row=dict(base,is_music='no' if r['decision']=='not_music' else '',bahai_confidence='',judged_by='rule',reject_reason=r['reason'])
        rej.append(row); chan[c]['rej']+=1
# write
def wtsv(path,rows,cs):
    with open(path,'w',encoding='utf8') as o:
        o.write('\t'.join(cs)+'\n')
        for r in rows: o.write('\t'.join(clean(str(r.get(k,''))) for k in cs)+'\n')
cat.sort(key=lambda r:(-float(r['bahai_confidence'] or 0),r['channel'].lower()))
wtsv(ROOT+'/catalog.tsv',cat,cols+['note'])
with open(ROOT+'/catalog.jsonl','w',encoding='utf8') as o:
    for r in cat: o.write(json.dumps(r,ensure_ascii=False)+'\n')
wtsv(ROOT+'/rejected.tsv',rej,['video_id','url','title','channel','channel_url','reject_reason','bahai_confidence','is_music','kind','judged_by','found_by','captured'])
# channels
with open(ROOT+'/channels.tsv','w',encoding='utf8') as o:
    o.write('channel\tchannel_url\tchannel_id\taccepted_videos\trejected_videos\tuploads_listed\n')
    listed=load_ids(ROOT+'/listed.tsv')
    for c,x in sorted(chan.items(),key=lambda kv:-kv[1]['acc']):
        if not c or x['acc']==0: continue
        lst='yes' if any(f'https://www.youtube.com/channel/{c}/videos'==u for u in [f'https://www.youtube.com/channel/{c}/videos'] if u in listed) else 'no'
        o.write(f"{x['name']}\t{x['url']}\t{c}\t{x['acc']}\t{x['rej']}\t{lst}\n")
# playlists
PM={}
for l in open(ROOT+'/playlist_leads.jsonl',encoding='utf8'):
    d=json.loads(l); PM.setdefault(d['id'],d)
acc_ids={r['video_id'] for r in cat}
plv=collections.defaultdict(set)
for l in open(ROOT+'/listings.jsonl',encoding='utf8'):
    m=re.search(r'"id": "([\w-]{11})".*"src": "https://www.youtube.com/playlist\?list=([\w-]+)"',l)
    if m: plv[m.group(2)].add(m.group(1))
with open(ROOT+'/playlists.tsv','w',encoding='utf8') as o:
    o.write('playlist_url\tplaylist_id\ttitle\towner\towner_channel_id\tvideo_count_listed\taccepted_videos_in_it\tfound_by\n')
    for l in open(ROOT+'/listed.tsv',encoding='utf8'):
        p=l.rstrip('\n').split('\t')
        if 'playlist?list=' not in p[0] or not p[-1].startswith('ok'): continue
        pid=p[0].split('list=')[1]; a=len(plv[pid]&acc_ids)
        if a==0: continue
        pm=PM.get(pid,{})
        o.write(f"{p[0]}\t{pid}\t{p[1]}\t{p[2]}\t{p[3]}\t{p[4]}\t{a}\t{clean(pm.get('trace',''))}\n")
st={'meta_fetched':len(seen),'model_judged':len(V),'rule_judged':len(RULE),'accepted':len(cat),'rejected':len(rej),
 'accepted_by_kind':collections.Counter(r['kind'] for r in cat).most_common(),
 'accepted_by_lang':collections.Counter(l for r in cat for l in (r['languages'] or 'unknown').split(',')).most_common(40),
 'accepted_music_unsure':sum(r['is_music']=='unsure' for r in cat),
 'channels_with_accepted':sum(1 for c,x in chan.items() if x['acc']),
 'accepted_without_bahai_word_in_title_or_channel':sum(1 for r in cat if not BAHAI.search(r['title']+' '+r['channel'])),'accepted_without_bahai_word_anywhere':sum(1 for r in cat if not BAHAI.search(r['title']+' '+r['channel']+' '+r['description']))}
json.dump(st,open(ROOT+'/raw/stats.json','w'),ensure_ascii=False,indent=1); print(json.dumps(st,ensure_ascii=False))
