#!/usr/bin/env python3
"""Runs where Essentia is installed: in the Docker image (Dockerfile.essentia) or in a separate virtual environment. It is the only
code that imports Essentia; the analyzer starts it as a separate process and reads one line of JSON from it.

  essentia_worker.py --models DIR AUDIO.wav     listen to a 16 kHz mono WAV and print  ESSENTIA-RESULT {json}
  essentia_worker.py --models DIR --check       say whether Essentia, its algorithms and the model files are all here

The models are the ones of https://essentia.upf.edu/models.html, used the way its example code uses them: the Discogs-EffNet
embedding (discogs-effnet-bs64-1.pb, 400 Discogs styles) feeds five classification heads. The result is the mean of the model's
activations over the whole recording, per label of the model's own metadata file (<model>.json, "classes"):
  genres       genre_discogs400-discogs-effnet-1       400 styles, "Group---Style"
  instruments  mtg_jamendo_instrument-discogs-effnet-1  40 instruments
  mood         mtg_jamendo_moodtheme-discogs-effnet-1   56 moods and themes
  voice        voice_instrumental-discogs-effnet-1      instrumental / voice
  gender       gender-discogs-effnet-1                  female / male (of the singing voice)
Nothing here reads the catalog or opens the network."""
import argparse, json, os, sys, time

EMBEDDING = 'discogs-effnet-bs64-1'
HEADS = {
    'genres': ('genre_discogs400-discogs-effnet-1', {'input': 'serving_default_model_Placeholder', 'output': 'PartitionedCall:0'}),
    'instruments': ('mtg_jamendo_instrument-discogs-effnet-1', {}),
    'mood': ('mtg_jamendo_moodtheme-discogs-effnet-1', {}),
    'voice': ('voice_instrumental-discogs-effnet-1', {'output': 'model/Softmax'}),
    'gender': ('gender-discogs-effnet-1', {'output': 'model/Softmax'}),
}
ALGORITHMS = ('MonoLoader', 'TensorflowPredictEffnetDiscogs', 'TensorflowPredict2D')


def say(obj):
    print('ESSENTIA-RESULT ' + json.dumps(obj, ensure_ascii=False), flush=True)


def problems(models_dir):
    """Messages about what is missing: Essentia, an algorithm, a model file. Empty when all is here."""
    out = []
    try:
        import essentia.standard as es
    except Exception as e:                                         # noqa: BLE001 (any import failure is the same answer)
        return [f'essentia cannot be imported: {e}'], None
    for a in ALGORITHMS:
        if not hasattr(es, a):
            out.append(f'this Essentia build has no {a} (it needs essentia-tensorflow)')
    for stem in [EMBEDDING] + [h[0] for h in HEADS.values()]:
        for ext in ('.pb', '.json'):
            if not os.path.exists(os.path.join(models_dir, stem + ext)):
                out.append(f'missing model file {stem}{ext}')
    return out, es


def classes_of(models_dir, stem):
    with open(os.path.join(models_dir, stem + '.json'), encoding='utf-8') as f:
        return json.load(f)['classes']


def listen(es, models_dir, wav):
    import numpy as np
    audio = es.MonoLoader(filename=wav, sampleRate=16000, resampleQuality=4)()
    embed = es.TensorflowPredictEffnetDiscogs(graphFilename=os.path.join(models_dir, EMBEDDING + '.pb'), output='PartitionedCall:1')
    embeddings = embed(audio)
    result = {}
    for key, (stem, kwargs) in HEADS.items():
        head = es.TensorflowPredict2D(graphFilename=os.path.join(models_dir, stem + '.pb'), **kwargs)
        act = np.mean(np.asarray(head(embeddings)), axis=0)
        classes = classes_of(models_dir, stem)
        if len(classes) != len(act):
            raise RuntimeError(f'{stem}: the model gives {len(act)} numbers but its metadata names {len(classes)} classes')
        result[key] = {'model': stem, 'labels': {c: round(float(a), 4) for c, a in zip(classes, act)}}
    return result


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--models', required=True)
    ap.add_argument('--check', action='store_true')
    ap.add_argument('audio', nargs='?')
    a = ap.parse_args()
    found, es = problems(a.models)
    if a.check:
        version = getattr(sys.modules.get('essentia'), '__version__', None)
        say({'ok': not found, 'essentia': version, 'problems': found})
        return 0 if not found else 3
    if found:
        print('; '.join(found), file=sys.stderr)
        return 3
    if not a.audio or not os.path.exists(a.audio):
        print('no audio file given', file=sys.stderr)
        return 2
    t0 = time.time()
    models = listen(es, a.models, a.audio)
    import essentia
    say({'essentia': essentia.__version__, 'seconds': round(time.time() - t0, 1), 'models': models})
    return 0


if __name__ == '__main__':
    sys.exit(main())
