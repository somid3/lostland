#!/Users/omid/Lostland/analyzer-venv/bin/python
"""Top-comments fetcher (metadata only, no media). For each video id in the given list file, asks YouTube
for its comments sorted by "Top" and keeps up to 20 top-level ones (text, likes, hearted, pinned) in
top_comments.jsonl. Honors HALT (written on bot-check / 429 signals, never retried past) and STOP_TOP.
The general STOP file is for the catalog jobs; this job runs only when the owner asks for it.
Run: fetch_top_comments.py <ids_file> [threads=4]"""
import sys,os,json,time,threading,re
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import yt_dlp
IDS=sys.argv[1]; NT=min(int(sys.argv[2]) if len(sys.argv)>2 else 4,5)
OUT=ROOT+'/top_comments.jsonl'; ERR=ROOT+'/top_comments_errors.tsv'
lock=threading.Lock(); halt=threading.Event()
done=set()
if os.path.exists(OUT):
    for l in open(OUT,encoding='utf8'):
        try: done.add(json.loads(l)['id'])
        except Exception: pass
done|=load_ids(ERR)
opts={'skip_download':True,'quiet':True,'no_warnings':True,'getcomments':True,'ignore_no_formats_error':True,
 'extractor_args':{'youtube':{'max_comments':['20','20','0','0'],'comment_sort':['top']}},'socket_timeout':30,'retries':2,'extractor_retries':1}
BLOCK=re.compile(r"not a bot|HTTP Error 429|Too Many Requests|captcha|rate[- ]limit|unusual traffic|sign in to confirm",re.I)
blockcount=[0]
def stopped(): return halt.is_set() or os.path.exists(ROOT+'/HALT') or os.path.exists(ROOT+'/STOP_TOP')
def work(ids):
    ydl=yt_dlp.YoutubeDL(opts)
    while not stopped():
        with lock:
            if not ids: return
            vid=ids.pop(0)
        try:
            d=ydl.extract_info('https://www.youtube.com/watch?v='+vid,download=False)
            cs=[]
            for c in (d.get('comments') or []):
                if c.get('parent') not in (None,'root'): continue
                cs.append({'text':(c.get('text') or '')[:600],'likes':c.get('like_count'),'hearted':c.get('is_favorited'),
                           'pinned':c.get('is_pinned'),'by_uploader':c.get('author_is_uploader'),'author':c.get('author'),'timestamp':c.get('timestamp')})
                if len(cs)>=20: break
            r={'id':vid,'view_count':d.get('view_count'),'like_count':d.get('like_count'),'comments':cs,'sort':'top','captured':time.strftime('%Y-%m-%d')}
            with lock:
                open(OUT,'a',encoding='utf8').write(json.dumps(r,ensure_ascii=False)+'\n'); blockcount[0]=0
        except Exception as e:
            msg=clean(str(e))[:300]
            if BLOCK.search(msg):
                with lock:
                    blockcount[0]+=1; ids.insert(0,vid)
                    if blockcount[0]>=3:
                        open(ROOT+'/HALT','w').write(time.strftime('%F %T ')+msg+'\n'); halt.set(); return
                time.sleep(120); continue
            with lock: open(ERR,'a',encoding='utf8').write(vid+'\t'+msg+'\t'+time.strftime('%Y-%m-%d')+'\n')
        time.sleep(1.0)
ids=[]
for l in open(IDS,encoding='utf8'):
    v=l.strip().split('\t')[0]
    if v and v not in done and v not in ids: ids.append(v)
print(time.strftime('%T'),'to fetch',len(ids),flush=True)
t0=time.time()
th=[threading.Thread(target=work,args=(ids,)) for _ in range(NT)]
[t.start() for t in th]; [t.join() for t in th]
print(time.strftime('%T'),'exit halt=',stopped(),'secs',int(time.time()-t0),flush=True)
