#!/Users/omid/Lostland/analyzer-venv/bin/python
"""Flat listing (no media, one light request per page of results). Input file lines: URL<TAB>trace  (URL may be a channel tab,
playlist, 'ytsearch200:query', 'plsearch:query' (playlist search) or 'chsearch:query').
Appends video rows to listings.jsonl, playlist rows to playlist_leads.jsonl, channel rows to channel_leads.jsonl; logs done URLs in listed.tsv."""
import sys,os,json,time,re,urllib.parse
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import yt_dlp
inp=sys.argv[1]; pause=float(sys.argv[2]) if len(sys.argv)>2 else 3
done=load_ids(ROOT+'/listed.tsv')
ydl=yt_dlp.YoutubeDL({'extract_flat':True,'quiet':True,'no_warnings':True,'skip_download':True,'socket_timeout':30,'ignoreerrors':False,'playlistend':6000})
BLOCK=re.compile(r"not a bot|HTTP Error 429|Too Many Requests|captcha|unusual traffic",re.I)
def flat(e,out):
    for x in e.get('entries') or []:
        if not x: continue
        if x.get('entries') is not None or x.get('_type')=='playlist': flat(x,out)
        else: out.append(x)
for l in open(inp,encoding='utf8'):
    p=l.rstrip('\n').split('\t')
    if not p[0] or p[0] in done: continue
    url=p[0]; trace=p[1] if len(p)>1 else url; real=url
    if url.startswith('plsearch:'): real='https://www.youtube.com/results?search_query='+urllib.parse.quote(url[9:])+'&sp=EgIQAw%3D%3D'
    if url.startswith('chsearch:'): real='https://www.youtube.com/results?search_query='+urllib.parse.quote(url[9:])+'&sp=EgIQAg%3D%3D'
    if os.path.exists(ROOT+'/STOP') or os.path.exists(ROOT+'/HALT'): break
    try:
        d=ydl.extract_info(real,download=False,process=True)
        es=[]; flat(d,es) if d.get('entries') is not None else es.append(d)
        nv=npl=nch=0
        with open(ROOT+'/listings.jsonl','a',encoding='utf8') as fv, open(ROOT+'/playlist_leads.jsonl','a',encoding='utf8') as fp, open(ROOT+'/channel_leads.jsonl','a',encoding='utf8') as fc:
            for x in es:
                u=x.get('url') or ''; i=x.get('id') or ''
                if 'list=' in u or (x.get('ie_key')=='YoutubeTab' and i[:2] in('PL','OL','UU','RD','FL')):
                    fp.write(json.dumps({'id':i,'url':u,'title':x.get('title'),'owner':x.get('channel') or x.get('uploader'),'owner_id':x.get('channel_id'),'count':x.get('playlist_count'),'trace':trace},ensure_ascii=False)+'\n'); npl+=1
                elif x.get('ie_key')=='YoutubeTab' or '/channel/' in u or '/@' in u:
                    fc.write(json.dumps({'id':i,'url':u,'title':x.get('title') or x.get('channel'),'subs':x.get('channel_follower_count'),'desc':x.get('description'),'trace':trace},ensure_ascii=False)+'\n'); nch+=1
                elif re.fullmatch(r'[\w-]{11}',i):
                    fv.write(json.dumps({'id':i,'title':x.get('title'),'channel':x.get('channel') or x.get('uploader') or d.get('channel'),'channel_id':x.get('channel_id') or d.get('channel_id'),'duration':x.get('duration'),'views':x.get('view_count'),'desc':(x.get('description') or '')[:300],'src':url,'src_title':d.get('title'),'trace':trace},ensure_ascii=False)+'\n'); nv+=1
        open(ROOT+'/listed.tsv','a',encoding='utf8').write('\t'.join([url,clean(d.get('title') or ''),clean(d.get('channel') or d.get('uploader') or ''),str(d.get('channel_id') or ''),str(nv),str(npl),str(nch),TODAY,'ok'])+'\n')
        print(nv,npl,nch,url,flush=True)
    except Exception as e:
        m=clean(str(e))[:200]
        if BLOCK.search(m): open(ROOT+'/HALT','w').write(m); print('HALT',m); break
        open(ROOT+'/listed.tsv','a',encoding='utf8').write('\t'.join([url,'','','','0','0','0',TODAY,'ERR '+m])+'\n'); print('ERR',url,m,flush=True)
    time.sleep(pause)
