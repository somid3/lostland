import re, os, json, time
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES=os.path.dirname(ROOT)
TODAY=time.strftime('%Y-%m-%d')
BAHAI=re.compile(r"bah[aá]['’ʼ`´‘]?[iíì]|bahaull|bah[aá]['’ʼ`´‘]?u['’ʼ`´‘]?ll[aá]h|abdu['’ʼ`´‘]?l[- ]?bah[aá]|بهائ|بهایی|بهائي|بهاءالله|بهاء الله|عبدالبها|عبد البهاء|бахаи|бахаулл|बहाई|बहाउल्लाह|巴哈伊|巴哈欧拉|バハイ|바하이|ridv[aá]n|naw[- ]?r[uú]z|ayy[aá]m[- ]i[- ]h[aá]|shoghi|ruhi (book|institute)|junior youth|all[aá]h[- ]?[uo']*[- ]?abh[aá]|y[aá] bah[aá]|alláh-u-abhá|الله ابهی|یا بهاء|bahá|baha'u|tahirih|t[aá]hirih|the b[aá]b\b|hidden words|kalim[aá]t[- ]i[- ]makn[uú]nih|کلمات مکنونه|مناجات", re.I)
MUSIC=re.compile(r"song|music|sing|sung|choir|chor|chant|munajat|mon[aā]j[aā]t|cover|album|melody|hymn|lyric|acoustic|guitar|piano|remix|feat\.|ft\.|official video|live at|studio session|canci[oó]n|m[uú]sica|canto|coro|chanson|musique|chant|lied|musik|песн|музык|آهنگ|مناجات|ترانه|موسیقی|سرود|نغمه|أنشودة|ترنيم|गीत|भजन|歌|nyimbo|wimbo|kanta|awit|lagu|waiata|pese", re.I)
def load_ids(path, col=0):
    s=set()
    if os.path.exists(path):
        for l in open(path, encoding='utf8'):
            p=l.rstrip('\n').split('\t')
            if p and p[0]: s.add(p[col])
    return s
def clean(s): return re.sub(r'[\t\r\n]+',' ',s or '').strip()

# Unicode-normalising wrappers: titles often store accents/hamza as combining marks (e.g. "a\u0301", "\u064a\u0654").
import unicodedata as _ud
class _NRe:
    def __init__(s,r): s.r=r
    def _n(s,t): return _ud.normalize('NFC',t or '').replace('\u0301','').replace('\u0300','')
    def search(s,t): return s.r.search(s._n(t))
    def findall(s,t): return s.r.findall(s._n(t))
BAHAI=_NRe(BAHAI); MUSIC=_NRe(MUSIC)
