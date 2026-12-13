"""Read every text Daily shows, in every language, into one lookup: tasks/song-catalog/.cache/corpus.json, keyed lang:work/section.
SONG_CATALOG_DAILY: the checkout to read (default: this one). Each text also gets `src` (the exact page it was downloaded from, the
day it was downloaded and the place in it), read from scripts/daily/sources/<lang>.json of that checkout, where Daily keeps them.
After Daily's texts come the passages cut from the official library for songs of passages Daily does not show (library-texts.json,
made by library.py). They carry `libraryFrom`: the first paragraph that was read from the library page and not taken from Daily
(0 = the whole text). A passage Daily shows under the same name keeps Daily's words; when Daily holds only the first paragraphs of a
section (Gleanings: the start of a long section) and those are word for word the start of the library's section, the rest is added."""
import json,glob,os,collections
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from catalog_lib import merge_library
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
ML=os.environ.get('SONG_CATALOG_DAILY',ROOT)   # a checkout with public/data/daily/<lang>/month-NN.json
OUT=os.path.join(os.environ.get('SONG_CATALOG_CACHE',os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache')),'corpus.json')
SOURCES = {}


def source_of(year_lang, text_lang, ref):
    """{url, fetched, at?} of one passage as Daily recorded it; None when Daily has no source file or no line for it."""
    for lang in (text_lang, year_lang):
        if lang not in SOURCES:
            fp = f'{ML}/scripts/daily/sources/{lang}.json'
            SOURCES[lang] = json.load(open(fp)) if os.path.exists(fp) else None
        data = SOURCES[lang]
        p = data and data['passages'].get(f"{ref['w']}/{ref['s']}")
        if p:
            out = {'url': p['url'], 'fetched': (data['files'].get(p['url']) or {}).get('fetched')}
            if p.get('at'):
                out['at'] = p['at']
            return out
    return None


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
                ent={'paras':t['paras'],'author':t.get('author'),'source':t.get('source'),'ref':ref,'kind':kind,'cr':t.get('cr'),'yearLang':lang,
                     'src':source_of(lang,tl,ref)}
                if key in corpus:
                    dups[key]+=1
                    # the longer (whole) version wins; when equal, the copy from the text's own language's year
                    score=lambda e:(sum(map(len,e['paras'])),e['yearLang']==tl)
                    if score(ent)>score(corpus[key]): corpus[key]=ent
                else: corpus[key]=ent
LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'library-texts.json')
held_by_library = extended = 0
if os.path.exists(LIB):
    held_by_library, extended = merge_library(corpus, json.load(open(LIB)))
print(held_by_library, 'passages from the official library (not shown by Daily);', extended, 'sections of Daily completed from the library')
os.makedirs(os.path.dirname(OUT),exist_ok=True)
json.dump(corpus,open(OUT,'w'),ensure_ascii=False)
print(len(corpus))
c=collections.Counter(k.split(':')[0] for k in corpus); print(c)
c=collections.Counter(k.split(':')[1].split('/')[0] for k in corpus if k.startswith('en:')); print(c)
