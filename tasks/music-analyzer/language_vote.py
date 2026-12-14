"""The arithmetic of listening for a language, with no audio library in it: which stretches of a recording to ask about, and how the answers
about the stretches become one answer. Used by whisper_worker.py (in the environment of the speech model) and by the analyzer.

A speech model is asked, for a stretch of about 30 seconds, which language it hears and with what probability; a stretch with no singing in it
(an introduction, an instrumental verse) gets an answer that means nothing. So each stretch also says how many seconds of it hold a voice, and
only stretches with at least MIN_VOICE seconds of voice take part in the vote.

The speech model chooses among about a hundred languages. A catalog uses a few dozen, and the model is much surer among a few dozen than
among a hundred (the same model scores 94.6% on a 30-language subset of FLEURS and 64.5% on all of them), so the vote can be restricted to
the languages the catalog uses: each stretch's answer is cut down to them and rescaled. A stretch whose answer lies mostly outside them
(less than MIN_SHARE of its probability inside) does not vote: rescaling a sliver would make noise look sure. The vote without the cut is
kept beside the restricted one (`open`), so "the model hears a language the catalog does not have" stays visible."""

LENGTH = 30.0       # seconds of one stretch: what the speech model listens to at a time
COUNT = 5           # stretches asked about
MIN_VOICE = 5.0     # seconds of voice a stretch needs for its answer to count
MIN_SHARE = 0.3     # of a stretch's probability, the share that must lie in the languages allowed for it to vote when the vote is restricted


def plan_windows(seconds, count=COUNT, length=LENGTH):
    """[(start, length)] in seconds: `count` stretches of `length` seconds spread over the middle of a recording (the first and last tenth are
    left out: introductions, fade-outs, applause). A recording no longer than 1.2 stretches is one stretch, whole; a short one gets fewer
    stretches (one per `length` seconds), so that the stretches do not overlap much."""
    if not seconds or seconds <= 0:
        return []
    if seconds <= length * 1.2:
        return [(0.0, round(float(seconds), 1))]
    n = max(1, min(count, int(seconds // length)))
    lo, hi = seconds * 0.1, max(seconds * 0.1, seconds * 0.9 - length)
    return [(round(lo + (hi - lo) * (i / (n - 1) if n > 1 else 0.5), 1), float(length)) for i in range(n)]


def _tally(answers):
    """(ranked [(code, mean probability)], detected, confidence, agreement) of a list of {code: probability}: the mean is over all the answers
    (a language an answer does not name counts 0 there); agreement is the share of answers whose likeliest language is the winner."""
    mean = {}
    for a in answers:
        for code, p in a.items():
            mean[code] = mean.get(code, 0.0) + float(p) / len(answers)
    ranked = sorted(mean.items(), key=lambda kv: (-kv[1], kv[0]))
    detected, confidence = ranked[0]
    tops = [min(a.items(), key=lambda kv: (-float(kv[1]), kv[0]))[0] for a in answers]
    return ranked, detected, confidence, tops.count(detected) / len(answers)


def vote(windows, min_voice=MIN_VOICE, candidates=None, min_share=MIN_SHARE):
    """One answer from the answers about the stretches. `windows` is a list of {'voice': seconds of voice, 'probs': {language code: probability}}
    (every language the model gave more than a sliver to). Returns {'windows', 'voiced', 'languages', 'detected', 'confidence', 'agreement'}:
      windows      how many stretches were asked about
      voiced       how many of them held at least min_voice seconds of voice (only those vote)
      languages    the five likeliest languages by their mean probability over the stretches that voted (those under 1% left out)
      detected     the likeliest of them, or None when no stretch held a voice
      confidence   its mean probability over the stretches that voted
      agreement    the share of the stretches that voted in which it is the likeliest.
    With `candidates` (the language codes allowed) the answers are first cut down to them and rescaled, and a stretch with under `min_share`
    of its probability in them does not vote; the result then also has
      voted        how many stretches voted (voiced, and with enough of the probability among the candidates)
      open         {'detected', 'confidence'} of the vote without the cut, over all the voiced stretches
      restrictedTo the candidates, sorted.
    `detected` is None when no stretch voted: with a voice but no vote, the model hears something outside the candidates (see `open`)."""
    voiced = [w for w in windows if (w.get('voice') or 0) >= min_voice and w.get('probs')]
    out = {'windows': len(windows), 'voiced': len(voiced)}
    if candidates is not None:
        out['voted'] = 0
    out.update(languages={}, detected=None, confidence=0.0, agreement=0.0)
    allowed = None if candidates is None else set(candidates)
    if allowed is not None:
        out['restrictedTo'] = sorted(allowed)
    if not voiced:
        return out
    answers = [w['probs'] for w in voiced]
    if allowed is not None:
        _, open_detected, open_confidence, _ = _tally(answers)
        out['open'] = {'detected': open_detected, 'confidence': round(open_confidence, 3)}
        answers = []
        for w in voiced:
            cut = {c: float(p) for c, p in w['probs'].items() if c in allowed}
            total = sum(cut.values())
            if total > 0 and total >= min_share:
                answers.append({c: p / total for c, p in cut.items()})
        out['voted'] = len(answers)
        if not answers:
            return out
    ranked, detected, confidence, agreement = _tally(answers)
    out.update(languages={c: round(p, 3) for c, p in ranked[:5] if p >= 0.01}, detected=detected, confidence=round(confidence, 3),
               agreement=round(agreement, 3))
    return out
