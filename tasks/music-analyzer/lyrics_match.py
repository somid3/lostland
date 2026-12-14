"""Do the words heard in a recording resemble a text the catalog holds? Plain Python; nothing here touches audio or the network.

A speech recogniser's rough transcript of a song (made by whisper_worker.py) is compared with the texts of texts.json, and then
forgotten: only the SCORES are returned and stored (measurements.json), never the words. The transcript lives in memory for as long as
this comparison takes. Why: a sung text may be a prayer from the official library (public) or a lyric somebody owns; the catalog needs
to know only "this recording sings that text", not to keep what was heard.

How. Both sides are folded the way the catalog folds words (catalog_lib.fold: case, accents, Arabic and Persian letter variants,
marks) and cut into character 5-grams that run across word boundaries, so that a wrong ending or a different spelling costs a few
grams and not a whole word. The score of a text is the share of the transcript's distinct 5-grams that one stretch of the text also
has (0 to 1), where
  - each gram counts by how rare it is among the texts (log of texts / texts having it): "of the " is in every text and counts for
    nothing, "ightin" is in one and counts for much; a gram that no text has (a recogniser's slip) is not counted at all;
  - the stretch is a window of the text as long as the transcript (a song sings a few lines of a text, not all of it): without it
    a long text would contain any sentence by chance;
  - a transcript that repeats its chorus scores the same as one that sings it once (distinct grams).
On the catalog's own texts, with words dropped and garbled at random, a text sung with 40% of its words wrong scored about 0.8 and the
best other text about 0.12 (nonsense about 0.2): the line is drawn in between. Real recogniser errors on singing are worse than those
simulated ones; the first real run is for checking the numbers (measurement-rules.json, "lyrics").

  closest      the best scores among the texts of the language that was heard
  stated       the scores of the texts the record names (record['texts'])
  verdict      resembles   a text the record names is (about) the closest and reaches `resemblesFrom`
               differs     another text beats the record's by `beatsBy` or more and reaches `resemblesFrom`
               none        no text reaches `resemblesFrom`, or the words heard are in hardly any text (a poor transcript, or a text
                           the catalog does not hold)
               unclear     anything else (too little heard; or the record names no text, and the closest is only a lead)
It says which text the sung words look like, not that the song sings it."""
import collections, json, math, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'song-catalog'))
from catalog_lib import tokens  # noqa: E402

GRAM = 5
DEFAULTS = {'resemblesFrom': 0.35, 'beatsBy': 0.15, 'minGrams': 40, 'keep': 3}
MIN_WINDOW = 12


def words(text):
    """The folded words of a text, in order."""
    return [t[0] for t in tokens(text or '')]


def grams_of(word_list, n=GRAM):
    """The distinct character n-grams of words joined by single spaces."""
    s = ' '.join(word_list)
    return {s[i:i + n] for i in range(len(s) - n + 1)}


def text_key(ref):
    """The key of texts.json for a record's `texts` entry: 'en:selections-bab/7.33'."""
    return f"{ref['lang']}:{ref['work']}/{ref['section']}"


def text_of(entry):
    """The words of a texts.json entry: its paragraphs that are held (a paragraph the catalog does not hold is null there)."""
    return ' '.join(p for p in (entry.get('paras') or []) if isinstance(p, str))


def load_corpus(catalog_dir):
    """The Corpus of texts.json in a catalog folder. (The passages that Daily does not hold and that were read from the official library
    are in texts.json too: tasks/song-catalog/corpus.py merges library-texts.json into it, so one file is all there is to compare with.)"""
    with open(os.path.join(catalog_dir, 'texts.json'), encoding='utf-8') as f:
        return Corpus(json.load(f))


class Corpus:
    """texts.json, prepared for comparing: the words of every text and how rare each gram is among the texts."""

    def __init__(self, texts):
        self.texts = texts
        self.words = {k: words(text_of(v)) for k, v in texts.items()}
        df = collections.Counter(g for w in self.words.values() for g in grams_of(w))
        n = max(1, len(texts))
        self.weight = {g: math.log(n / c) for g, c in df.items()}

    def _score(self, heard, key, size):
        """The best weighted share of `heard` found in any window of `size` words of text `key`."""
        w = self.words[key]
        total = sum(self.weight[g] for g in heard)
        if not total:
            return 0.0
        step = max(1, size // 4)
        starts = [0] if len(w) <= size else sorted(set(list(range(0, len(w) - size, step)) + [len(w) - size]))
        best = 0.0
        for i in starts:
            held = grams_of(w[i:i + size])
            best = max(best, sum(self.weight[g] for g in heard if g in held) / total)
        return best

    def compare(self, transcript, record_texts=(), lang=None, rules=None):
        """{'grams', 'closest': [{'text', 'score'}], 'stated': {key: score}, 'verdict'} for a transcript, or None when no words were heard.
        `record_texts` is the record's own `texts` list; `lang` the language that was heard (None: every text is a candidate).
        Only keys and numbers are returned: never a word of the transcript."""
        r = {**DEFAULTS, **(rules or {})}
        heard_words = words(transcript)
        every = grams_of(heard_words)
        if not every:
            return None
        heard = {g for g in every if g in self.weight}                       # a gram no text has is a slip of the recogniser, not evidence
        size = max(MIN_WINDOW, int(len(set(heard_words)) * 1.6) + 8)
        stated_keys = [text_key(t) for t in record_texts if text_key(t) in self.texts]
        pool = [k for k, v in self.texts.items() if lang is None or v.get('lang') == lang]
        pool += [k for k in stated_keys if k not in pool]                     # a text the record names is compared even in another language
        scores = {k: self._score(heard, k, size) for k in pool}
        order = sorted(scores.items(), key=lambda kv: (-kv[1], kv[0]))
        out = {'grams': len(every), 'closest': [{'text': k, 'score': round(s, 3)} for k, s in order[:r['keep']] if s > 0],
               'stated': {k: round(scores[k], 3) for k in stated_keys}}
        best = order[0][1] if order else 0.0
        if len(every) < r['minGrams']:
            out['verdict'] = 'unclear'                                         # too little was sung or recognised to say anything
        elif len(heard) < r['minGrams'] or best < r['resemblesFrom']:
            out['verdict'] = 'none'                                            # enough was heard, but little of it is in any text (or none of it)
        elif stated_keys:
            mine = max(scores[k] for k in stated_keys)
            out['verdict'] = ('resembles' if mine >= r['resemblesFrom'] and best - mine < r['beatsBy'] else
                              'differs' if best - mine >= r['beatsBy'] else 'unclear')
        else:
            out['verdict'] = 'unclear'                     # a record that names no text: the closest is a lead for a person, not a verdict
        return out
