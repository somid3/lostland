#!/usr/bin/env python3
"""related.py IDFILE [pause]: for each video id, read its watch page once (no media) and log the 'up next' / related videos
to listings.jsonl with src 'related:<id>' (so promote.py treats them like search hits needing a signal). Done ids -> raw/related.done."""
import sys,os,re,json,time,subprocess
sys.path.insert(0,os.path.dirname(__file__))
from common import *
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36'
def get(u): return subprocess.run(['curl','-sL','-m','30','--compressed','-A',UA,'-H','Accept-Language: en-US,en;q=0.8','-H','Cookie: CONSENT=YES+1; SOCS=CAI',u],capture_output=True).stdout.decode('utf8','replace')
def block(h,marker):
    i=h.find(marker)
    if i<0: return None
    i=h.find('{',i); depth=0; instr=False; esc=False
    for j in range(i,len(h)):
        c=h[j]
        if instr:
            if esc: esc=False
            elif c=='\\': esc=True
            elif c=='"': instr=False
        elif c=='"': instr=True
        elif c=='{': depth+=1
        elif c=='}':
            depth-=1
            if depth==0: return h[i:j+1]
def txt(x):
    if not x: return ''
    if isinstance(x,str): return x
    if 'simpleText' in x: return x['simpleText']
    if 'content' in x: return x['content']
    return ''.join(r.get('text','') for r in x.get('runs',[]))
def walk(o,out):
    if isinstance(o,dict):
        if 'compactVideoRenderer' in o:
            v=o['compactVideoRenderer']; out.append((v.get('videoId'),txt(v.get('title')),txt(v.get('longBylineText') or v.get('shortBylineText')),
               ((v.get('longBylineText') or {}).get('runs') or [{}])[0].get('navigationEndpoint',{}).get('browseEndpoint',{}).get('browseId')))
        elif 'lockupViewModel' in o:
            v=o['lockupViewModel']; i=v.get('contentId'); md=v.get('metadata',{}).get('lockupMetadataViewModel',{})
            t=txt(md.get('title')); ch=''
            try: ch=txt(md['metadata']['contentMetadataViewModel']['metadataRows'][0]['metadataParts'][0]['text'])
            except Exception: pass
            if i and len(i)==11: out.append((i,t,ch,None))
        for v in o.values(): walk(v,out)
    elif isinstance(o,list):
        for v in o: walk(v,out)
done=load_ids(ROOT+'/raw/related.done'); pause=float(sys.argv[2]) if len(sys.argv)>2 else 2
BLOCK=re.compile(r"not a bot|unusual traffic|captcha",re.I)
for l in open(sys.argv[1]):
    vid=l.strip().split('\t')[0]
    if not vid or vid in done: continue
    if os.path.exists(ROOT+'/STOP') or os.path.exists(ROOT+'/HALT'): break
    h=get('https://www.youtube.com/watch?v='+vid)
    if BLOCK.search(h[:20000]) and 'ytInitialData' not in h: open(ROOT+'/HALT','w').write('related.py bot check'); break
    b=block(h,'var ytInitialData') or block(h,'ytInitialData = ')
    out=[]
    if b:
        try: walk(json.loads(b).get('contents',{}).get('twoColumnWatchNextResults',{}).get('secondaryResults',{}),out)
        except Exception: pass
    with open(ROOT+'/listings.jsonl','a',encoding='utf8') as o:
        for i,t,ch,cid in out:
            if i: o.write(json.dumps({'id':i,'title':t,'channel':ch,'channel_id':cid,'src':'related:'+vid,'trace':'up-next/related of accepted video '+vid},ensure_ascii=False)+'\n')
    open(ROOT+'/raw/related.done','a').write(f'{vid}\t{len(out)}\t{TODAY}\n')
    time.sleep(pause)
