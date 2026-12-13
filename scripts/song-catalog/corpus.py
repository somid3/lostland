"""Read every text Daily shows, in every language, into one lookup: .cache/song-catalog/corpus.json, keyed lang:work/section.
SONG_CATALOG_DAILY: the checkout to read (default: this one)."""
import json,glob,os,collections
import sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
ML=os.environ.get('SONG_CATALOG_DAILY',ROOT)   # a checkout with public/data/daily/<lang>/month-NN.json
OUT=os.path.join(os.environ.get('SONG_CATALOG_CACHE',os.path.join(ROOT,'.cache','song-catalog')),'corpus.json')
corpus={}  # key lang:work/section -> dict(paras, author, source, p?, lang)
dups=collections.Counter()
for lang in sorted(d for d in os.listdir(f'{ML}/public/data/daily') if os.path.isdir(f'{ML}/public/data/daily/{d}')):
    for f in sorted(glob.glob(f'{ML}/public/data/daily/{lang}/*.json')):
        d=json.load(open(f))
        for day in d['days']:
            texts=[]
            if day.get('quote'): texts.append(('quote',day['quote']))
            for k,v in (day.get('prayers') or {}).items(): texts.append(('prayer-'+k,v))
            if day.get('first'): pass
            for kind,t in texts:
                ref=t.get('ref')
                if not ref: continue
                tl=t.get('lang') or lang
                key=f"{tl}:{ref['w']}/{ref['s']}"
                ent={'paras':t['paras'],'author':t.get('author'),'source':t.get('source'),'ref':ref,'kind':kind,'cr':t.get('cr'),'yearLang':lang}
                if key in corpus:
                    dups[key]+=1
                    # the longer (whole) version wins; when equal, the copy from the text's own language's year
                    score=lambda e:(sum(map(len,e['paras'])),e['yearLang']==tl)
                    if score(ent)>score(corpus[key]): corpus[key]=ent
                else: corpus[key]=ent
os.makedirs(os.path.dirname(OUT),exist_ok=True)
json.dump(corpus,open(OUT,'w'),ensure_ascii=False)
print(len(corpus))
c=collections.Counter(k.split(':')[0] for k in corpus); print(c)
c=collections.Counter(k.split(':')[1].split('/')[0] for k in corpus if k.startswith('en:')); print(c)
