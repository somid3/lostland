#!/usr/bin/env python3
"""See, or strike off, everything in the song catalog that came from one website or page.

  python3 tasks/song-catalog/by-source.py <domain or address>                   list it
  python3 tasks/song-catalog/by-source.py <domain or address> --remove "why"    strike it off

<domain>   soundcloud.com   the site and every address under it (www. and other subdomains too)
<address>  https://soundcloud.com/bahai-blog/some-song   one page, or the pages below it

Every recording keeps the pages it was learned from (`sources`) and each text keeps the official page it was read from
(`url`). The list has three parts:
  only from it    every source of the recording is on it, or it sings a text whose page is on it. --remove takes these out.
  partly from it  something else stands next to what came from it (another site's page for the same recording). Never changed
                  by this script; the parts that rest on it are shown so that a person decides.
  texts           texts.json entries whose page is on it (they leave together with the recordings that sing them).

--remove also writes the strike to tasks/song-catalog/excluded-sources.json, so that the next build of a batch leaves the same
things out. To undo: delete that entry and rebuild the batches (build.py), which restores everything from the entries.
After --remove: node tasks/song-catalog/check-song-catalog.mjs --review   (it fails while anything struck off is left)"""
import argparse, datetime, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from catalog_lib import dump_records, dump_texts, text_keys_of, prune_texts  # noqa: E402
from provenance import classify, load_excluded, EXCLUDED, matches  # noqa: E402

CATALOG = os.path.join(HERE, '..', '..', 'src', 'data', 'song-catalog')


def read_files(catalog):
    rec_dir = os.path.join(catalog, 'recordings')
    files = {}
    for name in sorted(os.listdir(rec_dir)):
        if name.endswith('.json'):
            with open(os.path.join(rec_dir, name), encoding='utf8') as f:
                files[name] = json.load(f)
    with open(os.path.join(catalog, 'texts.json'), encoding='utf8') as f:
        texts = json.load(f)
    return files, texts


def heard(r):
    return r.get('popularity') or 0


def report(match, found, excluded):
    only, partly, keys = found['only'], found['partly'], found['texts']
    out = [f'source: {match}']
    mine = [e for e in excluded if e['match'] == match]
    if mine:
        out.append(f"  already struck off on {mine[0].get('added', '?')}: {mine[0].get('reason', '')}")
    out.append(f'  recordings only from it: {len(only)} ({sum(heard(r) for _, r, _ in only):,} plays and views in all)')
    for name, r, why in only:
        out.append(f"    {r['id']}  [{name}]  {r.get('title', '')} — {why}")
    out.append(f'  recordings partly from it: {len(partly)} (other sources stand; not changed by --remove)')
    for name, r, parts in partly:
        out.append(f"    {r['id']}  [{name}]  {r.get('title', '')}")
        for what, url, detail in parts:
            out.append(f'        {what}: {url}  ({detail})')
    out.append(f'  texts from it: {len(keys)}')
    for k in keys:
        out.append(f'    {k}')
    return '\n'.join(out)


def remove(match, why, catalog, excluded_path, today=None):
    """Take the 'only from it' recordings and the texts of the source out of the generated files, and write the strike."""
    files, texts = read_files(catalog)
    found = classify(files, texts, match)
    gone = {(name, r['id']) for name, r, _ in found['only']}
    kept = {name: [r for r in recs if (name, r['id']) not in gone] for name, recs in files.items()}
    rec_dir = os.path.join(catalog, 'recordings')
    for name, recs in kept.items():
        if len(recs) != len(files[name]):
            with open(os.path.join(rec_dir, name), 'w', encoding='utf8') as f:
                f.write(dump_records(recs))
    keep_keys = text_keys_of([r for recs in kept.values() for r in recs])
    left = {k: v for k, v in prune_texts(texts, keep_keys).items() if not matches(v.get('url'), match)}
    if left != texts:
        with open(os.path.join(catalog, 'texts.json'), 'w', encoding='utf8') as f:
            f.write(dump_texts(left))
    excluded = load_excluded(excluded_path)
    if not any(e['match'] == match for e in excluded):
        excluded.append({'match': match, 'reason': why, 'added': today or datetime.date.today().isoformat()})
        with open(excluded_path, 'w', encoding='utf8') as f:
            json.dump(excluded, f, ensure_ascii=False, indent=2)
            f.write('\n')
    return found, len(texts) - len(left)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('match', help='a domain (soundcloud.com) or the address of a page')
    ap.add_argument('--remove', metavar='WHY', help='strike the source off; WHY is kept with the strike')
    ap.add_argument('--dir', default=CATALOG, help='the catalog folder (default: src/data/song-catalog)')
    ap.add_argument('--excluded', default=EXCLUDED, help='the file of strikes (default: tasks/song-catalog/excluded-sources.json)')
    a = ap.parse_args(argv)
    if a.remove is not None and not a.remove.strip():
        ap.error('--remove needs a reason: say why the source is struck off')
    files, texts = read_files(a.dir)
    found = classify(files, texts, a.match)
    print(report(a.match, found, load_excluded(a.excluded)))
    if a.remove is None:
        if found['only'] or found['texts']:
            print('\nto strike them off:  python3 tasks/song-catalog/by-source.py', a.match, '--remove "why"')
        return 0
    found, n_texts = remove(a.match, a.remove.strip(), a.dir, a.excluded)
    print(f"\nstruck off: {len(found['only'])} recordings, {n_texts} texts removed from the catalog; the strike is in {os.path.basename(a.excluded)}")
    if found['partly']:
        print(f"{len(found['partly'])} recordings partly from it were left as they are (listed above): look at them by hand")
    print('next: node tasks/song-catalog/check-song-catalog.mjs --review')
    return 0


if __name__ == '__main__':
    sys.exit(main())
