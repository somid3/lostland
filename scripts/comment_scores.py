#!/usr/bin/env python3
"""Join Haiku labels (judge4/out/*.jsonl) with top_comments.jsonl into comment_scores.tsv:
video_id, praising, comments_read, score (praising/read), hearted, top_likes, labels, scored_by."""
import os,json,glob
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
top={}
for l in open(os.path.join(ROOT,'top_comments.jsonl'),encoding='utf8'):
    r=json.loads(l); top[r['id']]=r
out=['video_id\tpraising\tcomments_read\tscore\thearted\ttop_likes\tlabels\tscored_by']
for f in sorted(glob.glob(os.path.join(ROOT,'judge4/out/*.jsonl'))):
    for l in open(f,encoding='utf8'):
        r=json.loads(l); cs=top[r['id']]['comments']; p=r['p']
        if len(p)!=len(cs): continue
        k=p.count('1'); n=len(p)
        out.append('\t'.join(map(str,[r['id'],k,n,round(k/n,3),sum(1 for c in cs if c.get('hearted')),max((c.get('likes') or 0) for c in cs),p,'claude-haiku-5-5'])))
open(os.path.join(ROOT,'comment_scores.tsv'),'w',encoding='utf8').write('\n'.join(out)+'\n')
print(len(out)-1,'songs scored')
