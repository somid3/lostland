#!/usr/bin/env python3
"""crawl_site.py <sitemap-url> <slug> [pause]: walk a sitemap (index or urlset), fetch each page once (obeys robots Disallow list given
in code as none apply to posts), log every YouTube video/playlist/channel reference to site_youtube_refs.tsv, and pages done to raw/crawl-<slug>.done."""
import sys,re,os,time,subprocess,html
sys.path.insert(0,os.path.dirname(__file__))
from common import *
sm,slug=sys.argv[1],sys.argv[2]; pause=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
def get(u):
    return subprocess.run(['curl','-sL','-m','40','--compressed','-A',UA,u],capture_output=True).stdout.decode('utf8','replace')
def locs(u,depth=0):
    x=get(u); out=[]
    for m in re.findall(r'<loc>\s*(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?\s*</loc>',x):
        m=html.unescape(m.strip())
        if m.endswith('.xml') or 'sitemap' in m.rsplit('/',1)[-1]:
            if depth<3: time.sleep(pause); out+=locs(m,depth+1)
        else: out.append(m)
    return out
lf=ROOT+f'/raw/crawl-{slug}.urls'
if not os.path.exists(lf):
    L=list(dict.fromkeys(locs(sm))); open(lf,'w').write('\n'.join(L)+'\n')
L=[l.strip() for l in open(lf) if l.strip()]
SKIP=re.compile(r'\.(jpg|jpeg|png|gif|pdf|mp3|webp)$|/(tag|author|category)/',re.I)
done=load_ids(ROOT+f'/raw/crawl-{slug}.done')
V=re.compile(r'(?:youtube(?:-nocookie)?\.com/(?:embed/|watch\?(?:[^"\'<> ]*?&(?:amp;)?)?v=|v/|shorts/|live/)|youtu\.be/|ytimg\.com/vi/|data-(?:video-?id|youtube-id|id)=["\'])([\w-]{11})(?![\w-])')
P=re.compile(r'[?&;]list=((?:PL|OL|UU|FL)[\w-]{10,})')
C=re.compile(r'youtube\.com/((?:channel/UC[\w-]{22})|(?:@[\w.-]+)|(?:c/[\w%.-]+)|(?:user/[\w.-]+))')
n=0
for u in L:
    if u in done or SKIP.search(u): continue
    if os.path.exists(ROOT+'/STOP'): break
    h=get(u); t=re.search(r'<title[^>]*>(.*?)</title>',h,re.S); t=clean(html.unescape(t.group(1))) if t else ''
    vs=set(V.findall(h)); ps=set(P.findall(h)); cs=set(C.findall(h))
    with open(ROOT+'/site_youtube_refs.tsv','a',encoding='utf8') as o:
        for v in vs: o.write(f'video\t{v}\t{u}\t{t}\t{TODAY}\n')
        for p in ps: o.write(f'playlist\t{p}\t{u}\t{t}\t{TODAY}\n')
        for c in cs: o.write(f'channel\t{c}\t{u}\t{t}\t{TODAY}\n')
    open(ROOT+f'/raw/crawl-{slug}.done','a').write(f'{u}\t{len(h)}\t{len(vs)}\n'); n+=1
    time.sleep(pause)
print('done',n)
