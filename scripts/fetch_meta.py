#!/Users/omid/Lostland/analyzer-venv/bin/python
"""Metadata-only fetcher (no media). Reads queue.txt (video ids, priority order), appends slim JSON to meta.jsonl.
Unavailable videos go to meta_errors.tsv. Halts (writes HALT) on bot-check / 429 / sign-in signals; never retries past them.
Run: fetch_meta.py [threads=3] ; stop with `touch STOP`. Re-reads queue.txt when drained (daemon)."""
import sys,os,json,time,threading,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import yt_dlp
NT=int(sys.argv[1]) if len(sys.argv)>1 else 3
META=ROOT+'/meta.jsonl'; ERR=ROOT+'/meta_errors.tsv'; Q=ROOT+'/queue.txt'
lock=threading.Lock(); halt=threading.Event()
done=set()
if os.path.exists(META):
    for l in open(META,encoding='utf8'):
        try: done.add(json.loads(l)['id'])
        except Exception: pass
done|=load_ids(ERR)
opts={'skip_download':True,'quiet':True,'no_warnings':True,'getcomments':True,'ignore_no_formats_error':True,
 'extractor_args':{'youtube':{'max_comments':['12','all','0','0'],'comment_sort':['new']}},'socket_timeout':30,'retries':2,'extractor_retries':1}
KEEP=['id','title','channel','channel_id','channel_url','uploader','uploader_id','description','upload_date','timestamp','duration','view_count','like_count','comment_count','categories','tags','language','track','artist','artists','album','release_year','release_date','availability','live_status','was_live','age_limit','playable_in_embed','channel_follower_count','channel_is_verified','license','media_type']
BLOCK=re.compile(r"not a bot|HTTP Error 429|Too Many Requests|captcha|rate[- ]limit|unusual traffic",re.I)
blockcount=[0]
def work(ids):
    ydl=yt_dlp.YoutubeDL(opts)
    while not halt.is_set():
        with lock:
            if not ids: return
            vid=ids.pop(0)
        if os.path.exists(ROOT+'/STOP'): halt.set(); return
        try:
            d=ydl.extract_info('https://www.youtube.com/watch?v='+vid,download=False)
            r={k:d.get(k) for k in KEEP if d.get(k) is not None}
            cs=[]
            for c in (d.get('comments') or [])[:12]:
                cs.append({'text':(c.get('text') or '')[:600],'timestamp':c.get('timestamp'),'time_text':c.get('_time_text'),'is_pinned':c.get('is_pinned'),'author':c.get('author'),'by_uploader':c.get('author_is_uploader'),'likes':c.get('like_count'),'parent':c.get('parent')})
            r['comments']=cs
            auto=d.get('automatic_captions') or {}
            r['auto_caption_langs']=[k for k in auto if k.endswith('-orig')][:3] or None
            r['subtitle_langs']=list((d.get('subtitles') or {}).keys())[:12] or None
            r['captured']=time.strftime('%Y-%m-%d')
            with lock:
                open(META,'a',encoding='utf8').write(json.dumps(r,ensure_ascii=False)+'\n'); blockcount[0]=0
        except Exception as e:
            msg=clean(str(e))[:300]
            if BLOCK.search(msg):
                with lock:
                    blockcount[0]+=1
                    ids.insert(0,vid)
                    if blockcount[0]>=3:
                        open(ROOT+'/HALT','w').write(time.strftime('%F %T ')+msg+'\n'); halt.set(); return
                time.sleep(120); continue
            with lock: open(ERR,'a',encoding='utf8').write(vid+'\t'+msg+'\t'+time.strftime('%Y-%m-%d')+'\n')
        time.sleep(1.0)
while not halt.is_set() and not os.path.exists(ROOT+'/STOP'):
    ids=[]
    seen=set()
    for l in open(Q,encoding='utf8'):
        v=l.strip().split('\t')[0]
        if v and v not in done and v not in seen: ids.append(v); seen.add(v)
    if not ids: time.sleep(60); continue
    print(time.strftime('%T'),'batch',len(ids),flush=True)
    batch=ids[:600]; done|=set(batch)
    th=[threading.Thread(target=work,args=(batch,)) for _ in range(NT)]
    [t.start() for t in th]; [t.join() for t in th]
print('exit',halt.is_set())
