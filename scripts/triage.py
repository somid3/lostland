#!/usr/bin/env python3
"""Rule triage of fetched metadata before model judging. Writes judge/rule_decisions.jsonl (append, deduped by id).
Decides only clear cases; everything else is left for the model (make_batches skips ids decided here)."""
import sys,os,json,re,unicodedata
sys.path.insert(0,os.path.dirname(__file__))
from common import *
def norm(s):
    s=unicodedata.normalize('NFKD',s or ''); s=''.join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9\u0600-\u06ff\u0400-\u04ff\u0900-\u097f\u4e00-\u9fff]+",' ',s.lower()).strip()
INC=[]
for l in open(ROOT+'/leads/incipit-queries.tsv',encoding='utf8'):
    q=norm(re.sub(r'\b(song|sung|chant|chanted|prayer|music|cancion|cantada|oracion|chanson|lied|gebet)\b','',l.split('\t')[0],flags=re.I))
    if len(q.split())>=3 and len(q)>=12 or re.search(r'[\u0600-\u06ff\u4e00-\u9fff]',q) and len(q)>=8: INC.append(q)
INC=sorted(set(INC))
ART=set()
for l in open(ROOT+'/artists_leads.tsv',encoding='utf8'):
    for nm in l.split('\t')[0].split(' / '):
        k=norm(re.sub(r'\(.*?\)','',nm))
        if len(k)>=5: ART.add(k)
ART8=[a for a in ART if len(a)>=8]
# channels confirmed by model: >=2 videos bahai>=0.7 & music yes
import glob,collections
conf=collections.Counter(); meta_ch={}
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    m=re.search(r'"id": "([\w-]{11})".*?"channel_id": "([\w-]+)"',l)
    if m: meta_ch[m.group(1)]=m.group(2)
for f in glob.glob(ROOT+'/judge/out/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: r=json.loads(l)
        except: continue
        if (r.get('bahai') or 0)>=0.7 and r.get('music')=='yes' and r.get('id') in meta_ch: conf[meta_ch[r['id']]]+=1
CONF={c for c,n in conf.items() if n>=2}
open(ROOT+'/channels_confirmed.tsv','w').write(''.join(c+'\t'+str(n)+'\n' for c,n in conf.most_common() if n>=2))
trace={}
for l in open(ROOT+'/candidates.tsv',encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if len(p)>3 and p[0] not in trace: trace[p[0]]=p[3]
TALK=re.compile(r"\b(talk|interview|lecture|podcast|webinar|news|documentary|conversation|panel|q ?& ?a|explained|vlog|sermon|presentation|seminar|keynote|discussion|testimon|trailer|teaser|episode|ep\.? ?\d|reflections? on|introduction to|what is|who is|history of|study (circle|class)|deepening|summer school talk|unboxing|tutorial|how to)\b|entrevista|conferencia|charla|palestra|conférence|vortrag|интервью|лекция|سخنرانی|مصاحبه|گفتگو|کلاس|محاضرة|لقاء",re.I)
done=set()
if os.path.exists(ROOT+'/judge/rule_decisions.jsonl'):
    for l in open(ROOT+'/judge/rule_decisions.jsonl',encoding='utf8'): done.add(json.loads(l)['id'])
for f in glob.glob(ROOT+'/judge/out/*.jsonl'):
    for l in open(f,encoding='utf8'):
        try: done.add(json.loads(l)['id'])
        except: pass
batched=load_ids(ROOT+'/judge/batched.tsv')
out=open(ROOT+'/judge/rule_decisions.jsonl','a',encoding='utf8'); n=collections.Counter()
for l in open(ROOT+'/meta.jsonl',encoding='utf8'):
    try: d=json.loads(l)
    except: continue
    i=d['id']
    if i in done or i in batched: continue
    done.add(i)
    t=d.get('title') or ''; ch=d.get('channel') or ''; desc=d.get('description') or ''; tags=' '.join(d.get('tags') or [])
    full=t+' '+ch+' '+desc+' '+tags
    b=bool(BAHAI.search(full)); nt=' '+norm(t+' '+desc[:600])+' '; inc=any(q in nt for q in INC)
    ntt=' '+norm(t)+' '; art=norm(re.sub(r' - topic$','',ch,flags=re.I)) in ART or any(' '+a+' ' in ntt for a in ART8)
    conf_ch=d.get('channel_id') in CONF
    tr=trace.get(i,''); emb='embedded/linked on page' in tr or 'lead agent' in tr
    mus=bool(MUSIC.search(t+' '+desc[:400]+' '+tags)) or bool(d.get('track')) or (d.get('categories') or [''])[0]=='Music'
    dec=None
    if not (b or inc or art or conf_ch or emb):
        dec=('not_bahai','rule R1: no Bahá’í word, prayer incipit, known artist, confirmed channel or Bahá’í-site link anywhere in title/channel/description/tags')
    elif TALK.search(t) and not mus and not inc and not conf_ch:
        dec=('not_music','rule R2: title reads as a talk/interview/news/class item and no music word, music category or prayer incipit')
    elif (d.get('duration') or 0) and d['duration']<20 and not mus:
        dec=('not_music','rule R3: under 20 seconds with no music signal')
    if dec:
        out.write(json.dumps({'id':i,'decision':dec[0],'reason':dec[1],'bahai_signal':b,'title':t,'channel':ch,'date':TODAY},ensure_ascii=False)+'\n'); n[dec[0]]+=1
    else: n['to_model']+=1
print(dict(n),'confirmed channels',len(CONF))
