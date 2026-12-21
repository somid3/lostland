"""The owner's rule for the site lists (2026-12-20), shared by site_lists.py and make_writing_batches.py:
only songs that set a Bahá'í quote or prayer, or Yá Bahá'u'l-Abhá; Alláh-u-Abhá goes to a separate
Meditation list. Nothing checks lyrics: we hold metadata only, so a text is what a judge recognised
from the title, description and comments."""
import re,unicodedata
def norm(s):
    s=unicodedata.normalize('NFKD',s)
    s=''.join(ch for ch in s if not unicodedata.combining(ch)).lower()
    return re.sub(r"[\s'’ʼ‘`\-_.]+",'',s)
AA=re.compile(r'all?ah?u?abh?a|اللهابهی|اللّهابهی|اللهأبهى|اللهابهى')
YA=re.compile(r'yabahaul?abh?a|yabahaiulabha|یابهاءالابهی|یابهاالابهی|يابهاءالأبهى')
WRIT={'sung_prayer','sung_quote','hidden_word','recitation','recited_with_music'}
SAY=re.compile(r"prayer|hidden words?|tablet|writings?|words of (bah|.abdu|the b)|quot|verse|lawh|munaj|monaj"
               r"|مناجات|دعا|لوح|کلمات مکنونه|كلمات مكنونه|آثار|ادعیه|ادعية|oraci|prière|priere|gebet|preghiera|oração|doa",re.I)
g=lambda r,k:(r.get(k) or '').strip()
named=lambda t: bool(t) and not t.lower().startswith('original')
def classify(r,writing=None):
    """-> (list, reason): list is 'songs', 'meditation' or None. writing: {id: verdict} from judge2."""
    k=g(r,'kind'); t=g(r,'bahai_text'); title=g(r,'title'); nt=norm(title); ntx=norm(t)
    if k=='instrumental': return None,'instrumental'
    if YA.search(nt) or YA.search(ntx): return 'songs',"Greatest Name (Yá Bahá'u'l-Abhá)"
    if AA.search(nt) or AA.search(ntx): return 'meditation','Alláh-u-Abhá'
    if k in WRIT and named(t): return 'songs','Writing named: '+t
    if k in WRIT and SAY.search(title+' '+g(r,'description')[:2000]): return 'songs','title/description says prayer or Writing'
    v=(writing or {}).get(g(r,'video_id'))
    if v and v.get('writing'):
        if v.get('greatest_name')=='allahuabha': return 'meditation','Alláh-u-Abhá (second check)'
        return 'songs','second check: '+(v.get('text') or t)
    return None,'no Writing'
def unclear(r):
    """Not settled by the rules above, but the judge named a text: worth the narrow second check."""
    l,why=classify(r)
    return l is None and why=='no Writing' and named(g(r,'bahai_text'))
