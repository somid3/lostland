#!/usr/bin/env python3
"""Runs where Essentia is installed: in the Docker image (Dockerfile.essentia) or in a separate virtual environment. It is the only
code that imports Essentia; the analyzer starts it as a separate process and reads one line of JSON from it.

  essentia_worker.py --models DIR AUDIO.wav     listen to a 16 kHz mono WAV and print  ESSENTIA-RESULT {json}
  essentia_worker.py --models DIR --check       say whether Essentia, its algorithms and the model files are all here

The models are the ones of https://essentia.upf.edu/models.html, used the way its example code uses them: an embedding model turns the audio
into a vector per patch of about two seconds, and a small classification head turns the vectors into labels. The result is the mean of the
head's activations over the whole recording, per label of the model's own metadata file (<model>.json, "classes").
The Discogs-EffNet embedding (discogs-effnet-bs64-1.pb) feeds five heads the analyzer needs (all five must be here):
  genres       genre_discogs400-discogs-effnet-1       400 styles, "Group---Style"
  instruments  mtg_jamendo_instrument-discogs-effnet-1  40 instruments
  mood         mtg_jamendo_moodtheme-discogs-effnet-1   56 moods and themes
  voice        voice_instrumental-discogs-effnet-1      instrumental / voice
  gender       gender-discogs-effnet-1                  female / male (of the singing voice)
and the optional heads below are asked for only when their files are here (fetch-models.sh brings them), each on its own: one that fails is
left out of the answer and named under "skipped", it never costs the others:
  acoustic          mood_acoustic-discogs-effnet-1       acoustic / non_acoustic
  danceability      danceability-discogs-effnet-1        danceable / not_danceable
  arousal_valence   deam-msd-musicnn-2                   valence and arousal, each from 1 to 9; it needs the MusiCNN embedding (msd-musicnn-1.pb)
The key of the music is found without a model, by Essentia's KeyExtractor with two key profiles (temperley, made for classical music, and
edma, made for electronic dance music); both answers go back, the analyzer decides what they say together.
Nothing here reads the catalog or opens the network."""
import argparse, json, os, sys, time

RATE = 16000
SOFTMAX = {'output': 'model/Softmax'}
# an embedding: key -> (file stem, Essentia algorithm, its arguments)
EMBEDDINGS = {
    'effnet': ('discogs-effnet-bs64-1', 'TensorflowPredictEffnetDiscogs', {'output': 'PartitionedCall:1'}),
    'musicnn': ('msd-musicnn-1', 'TensorflowPredictMusiCNN', {'output': 'model/dense/BiasAdd'}),
}
# a head: key -> (the embedding it needs, its file stem, the arguments of TensorflowPredict2D)
HEADS = {
    'genres': ('effnet', 'genre_discogs400-discogs-effnet-1', {'input': 'serving_default_model_Placeholder', 'output': 'PartitionedCall:0'}),
    'instruments': ('effnet', 'mtg_jamendo_instrument-discogs-effnet-1', {}),
    'mood': ('effnet', 'mtg_jamendo_moodtheme-discogs-effnet-1', {}),
    'voice': ('effnet', 'voice_instrumental-discogs-effnet-1', SOFTMAX),
    'gender': ('effnet', 'gender-discogs-effnet-1', SOFTMAX),
}
EXTRAS = {
    'acoustic': ('effnet', 'mood_acoustic-discogs-effnet-1', SOFTMAX),
    'danceability': ('effnet', 'danceability-discogs-effnet-1', SOFTMAX),
    'arousal_valence': ('musicnn', 'deam-msd-musicnn-2', {'output': 'model/Identity'}),
}
KEY_PROFILES = ('temperley', 'edma')
ALGORITHMS = ('MonoLoader', 'TensorflowPredictEffnetDiscogs', 'TensorflowPredict2D')


def say(obj):
    print('ESSENTIA-RESULT ' + json.dumps(obj, ensure_ascii=False), flush=True)


def _files(models_dir, stems):
    return [stem + ext for stem in stems for ext in ('.pb', '.json') if not os.path.exists(os.path.join(models_dir, stem + ext))]


def problems(models_dir):
    """Messages about what is missing: Essentia, an algorithm, a model file the analyzer needs. Empty when all is here."""
    out = []
    try:
        import essentia.standard as es
    except Exception as e:                                         # noqa: BLE001 (any import failure is the same answer)
        return [f'essentia cannot be imported: {e}'], None
    for a in ALGORITHMS:
        if not hasattr(es, a):
            out.append(f'this Essentia build has no {a} (it needs essentia-tensorflow)')
    out += [f'missing model file {f}' for f in _files(models_dir, [EMBEDDINGS['effnet'][0]] + [h[1] for h in HEADS.values()])]
    return out, es


def extras_here(es, models_dir):
    """(the keys of the optional heads that can be asked, {key: [what is missing]} of those that cannot)."""
    ready, missing = [], {}
    for key, (embedding, stem, _) in EXTRAS.items():
        lacking = _files(models_dir, [EMBEDDINGS[embedding][0], stem])
        if not hasattr(es, EMBEDDINGS[embedding][1]):
            lacking.append(f'the Essentia algorithm {EMBEDDINGS[embedding][1]}')
        if lacking:
            missing[key] = lacking
        else:
            ready.append(key)
    return ready, missing


def classes_of(models_dir, stem):
    with open(os.path.join(models_dir, stem + '.json'), encoding='utf-8') as f:
        return json.load(f)['classes']


def key_of(es, audio):
    """{profile: {'tonic', 'mode', 'strength'}} from Essentia's KeyExtractor, once per key profile. strength is Essentia's own number
    (the correlation of the recording's pitch-class profile with the key profile that won), kept between 0 and 1."""
    out = {}
    for profile in KEY_PROFILES:
        tonic, mode, strength = es.KeyExtractor(profileType=profile, sampleRate=RATE)(audio)
        out[profile] = {'tonic': str(tonic), 'mode': str(mode), 'strength': round(max(0.0, min(1.0, float(strength))), 3)}
    return out


def listen(es, models_dir, wav):
    """(models {key: {'model', 'labels'}}, key {profile: {...}} or None, skipped {name: why}) for one recording."""
    import numpy as np
    audio = es.MonoLoader(filename=wav, sampleRate=RATE, resampleQuality=4)()
    embedded = {}

    def embedding(which):
        if which not in embedded:
            stem, algorithm, kwargs = EMBEDDINGS[which]
            embedded[which] = getattr(es, algorithm)(graphFilename=os.path.join(models_dir, stem + '.pb'), **kwargs)(audio)
        return embedded[which]

    def run(which, stem, kwargs):
        head = es.TensorflowPredict2D(graphFilename=os.path.join(models_dir, stem + '.pb'), **kwargs)
        act = np.mean(np.asarray(head(embedding(which))), axis=0)
        classes = classes_of(models_dir, stem)
        if len(classes) != len(act):
            raise RuntimeError(f'{stem}: the model gives {len(act)} numbers but its metadata names {len(classes)} classes')
        return {'model': stem, 'labels': {c: round(float(a), 4) for c, a in zip(classes, act)}}

    models, skipped = {}, {}
    for key, (which, stem, kwargs) in HEADS.items():
        models[key] = run(which, stem, kwargs)             # these are what the analyzer needs: a failure here is the whole listening's
    ready, _ = extras_here(es, models_dir)
    for key in ready:
        which, stem, kwargs = EXTRAS[key]
        try:
            models[key] = run(which, stem, kwargs)
        except Exception as e:                              # noqa: BLE001  an optional head that fails must not cost the rest
            skipped[key] = f'{type(e).__name__}: {str(e)[:200]}'
    key = None
    try:
        key = key_of(es, audio)
    except Exception as e:                                  # noqa: BLE001
        skipped['key'] = f'{type(e).__name__}: {str(e)[:200]}'
    return models, key, skipped


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--models', required=True)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('audio', nargs='?')
    a = ap.parse_args()
    found, es = problems(a.models)
    if a.check:
        version = getattr(sys.modules.get('essentia'), '__version__', None)
        ready, missing = extras_here(es, a.models) if es is not None else ([], {})
        say({'ok': not found, 'essentia': version, 'problems': found, 'extras': ready, 'extrasMissing': missing,
             'key': bool(es is not None and hasattr(es, 'KeyExtractor'))})
        return 0 if not found else 3
    if found:
        print('; '.join(found), file=sys.stderr)
        return 3
    if not a.audio or not os.path.exists(a.audio):
        print('no audio file given', file=sys.stderr)
        return 2
    t0 = time.time()
    models, key, skipped = listen(es, a.models, a.audio)
    import essentia
    say({'essentia': essentia.__version__, 'seconds': round(time.time() - t0, 1), 'models': models, 'key': key, 'skipped': skipped})
    return 0


if __name__ == '__main__':
    sys.exit(main())
