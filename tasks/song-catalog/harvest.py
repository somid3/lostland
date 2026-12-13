"""Fetch the public page of each recording link and save what the page itself says
(title, uploader, description, date, length). Text only; no audio or video is fetched.
Pages are cached in tasks/song-catalog/.cache/pages (git-ignored; override with SONG_CATALOG_CACHE).
The pages also carry the platform's own count (YouTube views, SoundCloud plays): see refresh_counts.py.
Be gentle: YouTube answers a burst of requests with a CAPTCHA page ("unusual traffic"). It is never bypassed: the
reading stops, and goes on later. The command line below reads one page every few seconds."""
import re, json, sys, os, subprocess, html, time, hashlib
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
CACHE=os.path.join(os.environ.get('SONG_CATALOG_CACHE',os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache')),'pages')
os.makedirs(CACHE,exist_ok=True)
def get(u,lang='en-US,en;q=0.9'):
    r=subprocess.run(['curl','-sL','-m','30','-A',UA,'-H','Accept-Language: '+lang,'-H','Cookie: CONSENT=YES+1; SOCS=CAI','--compressed',u],capture_output=True)
    return r.stdout.decode('utf8','replace')
def blocked(h):
    """True when the answer is Google's CAPTCHA page ("unusual traffic") instead of the page asked for."""
    return 'unusual traffic' in h or 'google.com/sorry' in h
def norm(u):
    u=u.replace('m.youtube.com','www.youtube.com')
    m=re.search(r'[?&]v=([\w-]{11})',u) or re.search(r'youtu\.be/([\w-]{11})',u)
    if m: return 'https://www.youtube.com/watch?v='+m.group(1)
    return u.split('#')[0]
def jsonblock(h,marker):
    i=h.find(marker)
    if i<0: return None
    i=h.find('{',i)
    depth=0; j=i; instr=False; esc=False
    while j<len(h):
        c=h[j]
        if instr:
            if esc: esc=False
            elif c=='\\': esc=True
            elif c=='"': instr=False
        else:
            if c=='"': instr=True
            elif c=='{': depth+=1
            elif c=='}':
                depth-=1
                if depth==0: return h[i:j+1]
        j+=1
    return None
def yt(u):
    h=get(u)
    out={'url':u,'platform':'youtube'}
    b=jsonblock(h,'ytInitialPlayerResponse = ') or jsonblock(h,'var ytInitialPlayerResponse')
    if not b:
        out['error']='blocked' if blocked(h) else 'no player response'; out['len']=len(h); return out
    try: d=json.loads(b)
    except Exception as e:
        out['error']='json '+str(e); return out
    vd=d.get('videoDetails',{})
    mf=d.get('microformat',{}).get('playerMicroformatRenderer',{})
    out.update({'title':vd.get('title'),'author':vd.get('author'),'channelId':vd.get('channelId'),
      'lengthSeconds':vd.get('lengthSeconds'),'views':vd.get('viewCount'),
      'description':vd.get('shortDescription'),'publishDate':mf.get('publishDate'),'uploadDate':mf.get('uploadDate'),
      'category':mf.get('category'),'status':d.get('playabilityStatus',{}).get('status'),
      'isLive':vd.get('isLiveContent'),'keywords':vd.get('keywords')})
    cap=d.get('captions',{}).get('playerCaptionsTracklistRenderer',{}).get('captionTracks',[])
    out['captionTracks']=[{'lang':c.get('languageCode'),'kind':c.get('kind'),'name':(c.get('name') or {}).get('simpleText')} for c in cap]
    return out
def sc(u):
    h=get(u)
    out={'url':u,'platform':'soundcloud'}
    m=re.search(r'window\.__sc_hydration = (\[.*?\]);</script>',h,re.S)
    if not m:
        out['error']='no hydration'; out['len']=len(h); return out
    try: d=json.loads(m.group(1))
    except Exception as e:
        out['error']='json '+str(e); return out
    for item in d:
        if item.get('hydratable')=='sound':
            s=item['data']
            out.update({'title':s.get('title'),'user':(s.get('user') or {}).get('username'),'userPermalink':(s.get('user') or {}).get('permalink'),
              'description':s.get('description'),'created':s.get('created_at'),'display_date':s.get('display_date'),'durationMs':s.get('duration'),
              'genre':s.get('genre'),'tags':s.get('tag_list'),'playback_count':s.get('playback_count'),
              'publisher':s.get('publisher_metadata'),'label':s.get('label_name'),'release_date':s.get('release_date'),'permalink_url':s.get('permalink_url')})
    return out
def sp(u):
    h=get(u)
    out={'url':u,'platform':'spotify'}
    for k in ('og:title','og:description','og:type','music:musician_description','music:release_date','music:duration','og:url'):
        m=re.search(r'<meta property="%s" content="(.*?)"'%re.escape(k),h,re.S)
        if m: out[k]=html.unescape(m.group(1))
    m=re.search(r'<title>(.*?)</title>',h,re.S)
    if m: out['htmltitle']=html.unescape(m.group(1))
    if 'og:title' not in out: out['error']='no og'; out['len']=len(h)
    return out
def cache_path(u):
    return os.path.join(CACHE,hashlib.sha1(norm(u).encode()).hexdigest()[:16]+'.json')
def cached(u):
    """The page as last read, or None (a page that could not be read does not count)."""
    fp=cache_path(u)
    if os.path.exists(fp):
        d=json.load(open(fp))
        if 'error' not in d: return d
    return None
def fetch(u,refresh=False,save=True):
    """The page's data: from the cache, or read now. refresh=True reads it again even if cached (a page that cannot be
    read this time never replaces a good one). save=False leaves the cache as it is."""
    u=norm(u)
    old=cached(u)
    if old is not None and not refresh: return old
    if 'youtube.com' in u: d=yt(u)
    elif 'soundcloud.com' in u: d=sc(u)
    elif 'spotify.com' in u: d=sp(u)
    else: d={'url':u,'error':'unsupported'}
    d['fetched']=time.strftime('%Y-%m-%d')
    if save and not ('error' in d and old is not None):
        json.dump(d,open(cache_path(u),'w'),ensure_ascii=False,indent=1)
    return d
if __name__=='__main__':
    # python3 harvest.py urls.txt [--delay SECONDS]: one page at a time, a pause after each page read from the network
    args=sys.argv[1:]
    delay=8.0
    if '--delay' in args:
        k=args.index('--delay'); delay=float(args[k+1]); del args[k:k+2]
    urls=[l.strip() for l in open(args[0]) if l.strip()]
    read=0; bad=[]
    for u in urls:
        if cached(u) is not None: continue
        d=fetch(u); read+=1
        if d.get('error')=='blocked':
            print('YouTube asked for a CAPTCHA ("unusual traffic"): stopping here, not bypassing it. Try again in an hour or more; pages already read are cached.')
            break
        if 'error' in d: bad.append(d)
        time.sleep(delay)
    print(read,'read from the network;',len(bad),'could not be read')
    for r in bad: print(r['url'],r['error'])
