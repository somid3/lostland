"""Which Daily texts (in a language) does a page's description quote? Ranks by the share of the text's
word-triples found in the description."""
import json, sys, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from catalog_lib import tokens, words_only
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CACHE = os.environ.get('SONG_CATALOG_CACHE', os.path.join(os.path.dirname(os.path.abspath(__file__)), '.cache'))
corpus = json.load(open(os.path.join(CACHE, 'corpus.json')))

def trigrams(ws, n=3):
    return {tuple(ws[i:i+n]) for i in range(len(ws) - n + 1)}

_idx = {}
def index(lang):
    if lang in _idx: return _idx[lang]
    out = []
    for k, v in corpus.items():
        if not k.startswith(lang + ':'): continue
        ws = [t for p in v['paras'] for t in words_only(tokens(p))]
        out.append((k, trigrams(ws), len(ws)))
    _idx[lang] = out
    return out

def best(desc, lang, top=3, minwords=6):
    dw = words_only(tokens(desc or ''))
    dt = trigrams(dw)
    res = []
    for k, tg, n in index(lang):
        if not tg or n < minwords: continue
        c = len(tg & dt) / len(tg)
        if c > 0.1: res.append((round(c, 2), k, n))
    return sorted(res, reverse=True)[:top]

if __name__ == '__main__':
    import hashlib
    from harvest import norm
    for u in sys.argv[2:]:
        key = hashlib.sha1(norm(u).encode()).hexdigest()[:16]
        d = json.load(open(os.path.join(CACHE, 'pages', f'{key}.json')))
        print(u[-30:], '|', (d.get('title') or '')[:60], '|', best(d.get('description'), sys.argv[1]))
