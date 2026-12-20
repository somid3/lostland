# Seeds candidates.tsv from youtube-raw/out and out2 (earlier keyword searches).
import os,re,glob,sys
sys.path.insert(0,os.path.dirname(__file__))
from common import *
md=open(os.path.join(NOTES,'music-counts-youtube.md'),encoding='utf8').read()
r1,r2=md.split('## Update (round 2)')
def qs(t): return {int(m.group(1)):m.group(2).strip() for m in re.finditer(r'^\| (\d+) \| (.+?) \| \d+ \|',t,re.M)}
Q={'out':qs(r1),'out2':qs(r2)}
seen={}
for d in ('out','out2'):
    for f in sorted(glob.glob(os.path.join(NOTES,'youtube-raw',d,'*.tsv'))):
        n=int(os.path.basename(f)[:3]); q=Q[d].get(n,'?')
        for l in open(f,encoding='utf8'):
            p=l.rstrip('\n').split('\t')
            if len(p)<3 or not re.fullmatch(r'[\w-]{11}',p[0]): continue
            if p[0] in seen: seen[p[0]][3].append(q); continue
            seen[p[0]]=[p[0],clean(p[1]),clean(p[2]),[q]]
with open(os.path.join(ROOT,'candidates.tsv'),'w',encoding='utf8') as o:
    for v in seen.values():
        tr='ytsearch500 (Dec 2026 count run): '+' | '.join(v[3][:6])
        o.write('\t'.join([v[0],v[1],v[2],tr,'2026-12-14'])+'\n')
print(len(seen))
