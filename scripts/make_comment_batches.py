#!/usr/bin/env python3
"""Write Haiku batches for comment scoring: judge4/in/batch_NNN.txt, one song per block with its
top comments numbered. Usage: make_comment_batches.py <ids_file> <songs_per_batch>"""
import sys,os,json,csv
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ids=[l.strip() for l in open(sys.argv[1]) if l.strip()]; per=int(sys.argv[2]); want=set(ids)
title={}
for fn in ['site/songs.tsv','site/meditation-allahuabha.tsv']:
    for r in csv.DictReader(open(os.path.join(ROOT,fn)),delimiter='\t'): title[r['video_id']]=r['title']
top={}
for l in open(os.path.join(ROOT,'top_comments.jsonl'),encoding='utf8'):
    r=json.loads(l)
    if r['id'] in want: top[r['id']]=r
blocks=[]
for v in ids:
    r=top.get(v)
    if not r or not r['comments']: continue
    lines=[f"### {v} | {title.get(v,'')[:120]}"]
    for i,c in enumerate(r['comments'],1):
        t=' '.join(c['text'].split())[:280]
        lines.append(f"{i}. {t}")
    blocks.append('\n'.join(lines))
os.makedirs(os.path.join(ROOT,'judge4/in'),exist_ok=True)
for b in range(0,len(blocks),per):
    p=os.path.join(ROOT,f'judge4/in/batch_{b//per:03d}.txt')
    open(p,'w',encoding='utf8').write('\n\n'.join(blocks[b:b+per])+'\n')
print(len(blocks),'songs with comments in',(len(blocks)+per-1)//per,'batches')
