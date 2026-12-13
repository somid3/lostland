"""
Daily — the "free" illuminated initial: a letter written with a broad pen.

    python3 scripts/build-free-initials.py [preview.png]

Writes src/data/free-initials.ts: every Latin capital (A–Z) and the
accents that sit on them, as the pen's path — the centre line the middle
of a broad, square-cut nib travels, stroke by stroke in writing order and
direction, with each stroke's length so the page can pace the pen.

The drawing is our own (no font is used): Roman capitals as a scribe
writes them with an edged pen held at a fixed angle. The page draws each
path several times, shifted along the nib's edge, so a vertical comes out
broad and a horizontal thin, as real ink does (src/components/FreeInitial).

Coordinates: capital height 100, the top of a capital at y=0 and the
baseline at y=100 (y runs down); accents above y=0, a cedilla below 100.
Accents are drawn around x=0 and set over each letter's ANCHOR (its middle
unless given). Each letter also says where its small gold sprig (the leaf
of the cards' gilt corners) roots: just right of its top. With a file name, also renders every letter and accent to a
contact sheet (needs Pillow) for checking the shapes.
"""
import json
import math
import os
import re
import sys

OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'free-initials.ts')

NIB = 15      # nib width, capital-height units (a capital is ~6.7 nib widths tall)
ANGLE = 30    # nib angle from the horizontal, degrees


def stem(x, y0=2, y1=98, top=True, foot=True):
    """A downstroke with a small hooked entry and a flick out to the right."""
    d = f'M{x - 7} {y0 + 5} Q{x} {y0 - 1} {x} {y0 + 10}' if top else f'M{x} {y0}'
    if foot:
        d += f' L{x} {y1 - 10} Q{x} {y1 + 1} {x + 8} {y1 - 1}'
    else:
        d += f' L{x} {y1}'
    return d


# width (centre-line box), strokes in writing order
LETTERS = {
    'A': (92, [
        'M47 1 L9 93 Q6 99 0 99',
        'M47 1 L84 92 Q87 99 94 98',
        'M26 64 L69 64',
    ]),
    'B': (66, [
        stem(8, foot=False),
        'M8 2 L34 2 C52 2 59 11 59 24 C59 38 49 47 30 47 L8 47',
        'M8 47 L37 47 C57 47 66 58 66 72 C66 89 53 98 34 98 L8 98',
    ]),
    'C': (86, [
        'M84 24 C77 9 65 2 50 2 C22 2 4 24 4 50 C4 78 24 98 52 98 C67 98 78 91 86 79',
    ]),
    'D': (88, [
        stem(8, foot=False),
        'M8 2 L38 2 C69 2 88 22 88 50 C88 78 69 98 38 98 L8 98',
    ]),
    'E': (60, [
        stem(8, foot=False),
        'M8 2 L54 2 Q58 3 59 10',
        'M8 49 L46 49',
        'M8 98 L56 98 Q60 97 61 89',
    ]),
    'F': (58, [
        stem(8),
        'M8 2 L54 2 Q58 3 59 10',
        'M8 50 L46 50',
    ]),
    'G': (90, [
        'M84 24 C77 9 65 2 50 2 C22 2 4 24 4 50 C4 78 24 98 52 98 C66 98 78 93 86 86',
        'M60 58 L86 58 L86 94',
    ]),
    'H': (82, [
        stem(8),
        stem(74),
        'M8 50 L74 50',
    ]),
    'I': (18, [
        'M9 2 L9 98',
        'M0 2 L18 2',
        'M0 98 L18 98',
    ]),
    'J': (48, [
        'M30 5 Q38 0 38 10 L38 74 C38 91 29 100 16 100 C8 100 3 96 0 90',
    ]),
    'K': (76, [
        stem(8),
        'M70 2 L10 58',
        'M30 38 L68 92 Q72 99 78 98',
    ]),
    'L': (60, [
        stem(8, foot=False),
        'M8 98 L56 98 Q60 97 61 88',
    ]),
    'M': (110, [
        'M10 3 L4 98',
        'M10 3 L55 98',
        'M55 98 L100 3',
        'M100 3 L104 88 Q105 99 112 97',
    ]),
    'N': (84, [
        'M9 3 L7 98',
        'M9 3 L76 98',
        'M76 98 L76 2',
    ]),
    'O': (98, [
        'M49 2 C21 2 3 24 3 50 C3 78 21 98 49 98',
        'M49 2 C77 2 95 24 95 50 C95 78 77 98 49 98',
    ]),
    'P': (64, [
        stem(8),
        'M8 2 L34 2 C55 2 63 12 63 28 C63 44 53 54 32 54 L8 54',
    ]),
    'Q': (98, [
        'M49 2 C21 2 3 24 3 50 C3 78 21 98 49 98',
        'M49 2 C77 2 95 24 95 50 C95 78 77 98 49 98',
        'M50 92 Q68 112 100 114',
    ]),
    'R': (72, [
        stem(8),
        'M8 2 L34 2 C54 2 61 12 61 26 C61 41 50 51 30 51 L8 51',
        'M30 51 L64 92 Q68 99 75 98',
    ]),
    'S': (64, [
        'M60 15 C53 6 43 2 32 2 C16 2 6 11 6 26 C6 42 22 46 34 50 C49 54 61 60 61 76 C61 92 49 98 30 98 C18 98 8 94 2 84',
    ]),
    'T': (84, [
        'M3 4 Q4 2 10 2 L74 2 Q80 2 81 4',
        stem(42, top=False),
    ]),
    'U': (82, [
        'M1 7 Q8 0 8 12 L8 64 C8 86 22 98 40 98 C56 98 68 90 72 76',
        'M74 2 L74 88 Q74 99 82 97',
    ]),
    'V': (90, [
        'M2 2 L45 98',
        'M88 2 L45 98',
    ]),
    'W': (130, [
        'M2 2 L35 98',
        'M65 6 L35 98',
        'M65 6 L96 98',
        'M128 2 L96 98',
    ]),
    'X': (82, [
        'M4 2 L76 92 Q80 99 86 98',
        'M78 2 L4 98',
    ]),
    'Y': (84, [
        'M3 2 L42 52',
        'M81 2 L42 52',
        'M42 52 L42 98',
    ]),
    'Z': (72, [
        'M7 2 L67 2 L5 98 L69 98',
    ]),
    # more Latin letters (Danish, Norwegian, Icelandic)
    'Æ': (112, [
        'M54 1 L9 93 Q6 99 0 99',
        'M54 2 L54 98',
        'M54 2 L104 2 Q108 3 109 10',
        'M24 64 L54 64',
        'M54 49 L94 49',
        'M54 98 L106 98 Q110 97 111 89',
    ]),
    'Þ': (64, [
        stem(8),
        'M8 22 L34 22 C55 22 63 32 63 46 C63 62 53 72 32 72 L8 72',
    ]),
    # Greek capitals that are not shared with Latin (see ALIAS)
    'Γ': (60, [
        stem(8),
        'M8 2 L54 2 Q58 3 59 10',
    ]),
    'Δ': (92, [
        'M47 1 L6 97',
        'M47 1 L86 97',
        'M3 98 L91 98',
    ]),
    'Θ': (98, [
        'M49 2 C21 2 3 24 3 50 C3 78 21 98 49 98',
        'M49 2 C77 2 95 24 95 50 C95 78 77 98 49 98',
        'M30 50 L68 50',
    ]),
    'Λ': (92, [
        'M47 1 L9 93 Q6 99 0 99',
        'M47 1 L84 92 Q87 99 94 98',
    ]),
    'Ξ': (72, [
        'M8 2 L64 2',
        'M17 50 L55 50',
        'M5 98 L67 98',
    ]),
    'Π': (84, [
        'M4 2 L80 2',
        stem(12, top=False),
        stem(70, top=False),
    ]),
    'Σ': (72, [
        'M66 11 Q65 3 59 2 L6 2 L38 50 L4 98 L61 98 Q66 97 67 88',
    ]),
    'Φ': (100, [
        'M50 2 L50 98',
        'M50 18 C26 18 10 32 10 50 C10 68 26 82 50 82',
        'M50 18 C74 18 90 32 90 50 C90 68 74 82 50 82',
    ]),
    'Ψ': (96, [
        'M48 2 L48 98',
        'M4 5 Q10 1 10 12 L10 30 C10 50 26 62 48 62 C70 62 86 50 86 30 L86 12 Q86 1 92 5',
    ]),
    'Ω': (96, [
        'M4 98 L34 98 C14 86 6 70 6 50 C6 22 25 2 48 2',
        'M48 2 C71 2 90 22 90 50 C90 70 82 86 62 98 L92 98',
    ]),
    # Cyrillic capitals that are not shared with Latin or Greek (see ALIAS)
    'Б': (68, [
        stem(8, foot=False),
        'M8 2 L54 2 Q58 3 59 10',
        'M8 46 L36 46 C56 46 66 57 66 72 C66 89 53 98 34 98 L8 98',
    ]),
    'Д': (96, [
        'M28 2 C28 46 24 76 12 90',
        'M28 2 L76 2',
        'M76 2 L76 90',
        'M2 90 L92 90',
        'M4 90 L2 110',
        'M90 90 L92 110',
    ]),
    'Ж': (118, [
        'M59 2 L59 98',
        'M6 2 L56 52',
        'M34 40 L4 98',
        'M112 2 L62 52',
        'M84 40 L114 98',
    ]),
    'З': (64, [
        'M6 14 C12 6 22 2 32 2 C48 2 58 10 58 24 C58 38 46 46 30 47',
        'M30 47 C50 48 62 58 62 73 C62 90 48 98 30 98 C18 98 8 94 2 86',
    ]),
    'И': (84, [
        stem(8, foot=False),
        'M76 3 L9 98',
        stem(76),
    ]),
    'Л': (80, [
        'M28 2 C28 50 24 80 4 96',
        'M28 2 L74 2',
        stem(74, top=False),
    ]),
    'У': (84, [
        'M3 2 L42 56',
        'M81 2 L40 84 C34 96 24 100 12 98',
    ]),
    'Ц': (90, [
        stem(8, foot=False),
        stem(72, foot=False),
        'M8 98 L82 98 L84 112',
    ]),
    'Ч': (76, [
        'M1 7 Q8 0 8 12 L8 40 C8 54 18 60 34 60 C48 60 60 56 68 50',
        stem(68),
    ]),
    'Ш': (118, [
        stem(8, foot=False),
        stem(59, foot=False),
        stem(110, foot=False),
        'M8 98 L110 98',
    ]),
    'Щ': (124, [
        stem(8, foot=False),
        stem(59, foot=False),
        stem(110, foot=False),
        'M8 98 L116 98 L118 112',
    ]),
    'Я': (72, [
        stem(64),
        'M64 2 L38 2 C18 2 11 12 11 26 C11 41 22 51 42 51 L64 51',
        'M42 51 L8 92 Q4 99 -2 98',
    ]),
    'Є': (86, [
        'M84 24 C77 9 65 2 50 2 C22 2 4 24 4 50 C4 78 24 98 52 98 C67 98 78 91 86 79',
        'M6 50 L52 50',
    ]),
    'Э': (86, [
        'M2 24 C9 9 21 2 36 2 C64 2 82 24 82 50 C82 78 62 98 34 98 C19 98 8 91 0 79',
        'M32 50 L80 50',
    ]),
    'Ю': (126, [
        stem(8),
        'M8 50 L32 50',
        'M79 2 C56 2 38 24 38 50 C38 78 56 98 79 98',
        'M79 2 C102 2 120 24 120 50 C120 78 102 98 79 98',
    ]),
    'Ґ': (60, [
        stem(8),
        'M8 2 L52 2 L52 -16',
    ]),
}

# letters drawn exactly like another: Greek and Cyrillic capitals that
# share a Latin (or Greek) shape
ALIAS = {
    'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M', 'Ν': 'N', 'Ο': 'O', 'Ρ': 'P',
    'Τ': 'T', 'Υ': 'Y', 'Χ': 'X',
    'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H', 'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X',
    'І': 'I', 'Ј': 'J', 'Ѕ': 'S', 'Г': 'Γ', 'П': 'Π', 'Ф': 'Φ',
}

# opening signs that come before the first letter (Spanish ¡ and ¿, and
# quotation marks): written by the same pen just before the capital and
# raised to stand with it, inside the same square, as Spanish typesetters
# keep the sign with the capital instead of dropping it. Width, strokes.
SIGNS = {
    '¡': (16, ['M6 2 L10 9', 'M8 26 L8 80']),
    '¿': (52, ['M28 2 L32 9', 'M30 26 L30 40 C30 52 10 56 10 70 C10 82 20 90 32 90 C42 90 48 86 52 80']),
    '‘': (14, ['M13 0 C5 6 3 14 7 22']),
    '“': (32, ['M13 0 C5 6 3 14 7 22', 'M31 0 C23 6 21 14 25 22']),
    '«': (40, ['M22 24 L6 44 L22 64', 'M40 24 L24 44 L40 64']),
    '„': (32, ['M13 0 C5 6 3 14 7 22', 'M31 0 C23 6 21 14 25 22']),
}

# letters whose accent does not sit over their middle
ANCHOR = {'A': 47, 'J': 34, 'U': 41}

# accents (combining marks), drawn around x=0
MARKS = {
    '́': ['M-5 -11 L9 -29'],                                        # acute
    '̀': ['M-9 -29 L5 -11'],                                        # grave
    '̂': ['M-15 -10 L0 -27 L15 -10'],                                # circumflex
    '̃': ['M-18 -14 C-12 -26 -5 -24 0 -19 C5 -14 12 -12 18 -24'],    # tilde
    '̈': ['M-16 -23 L-12 -16', 'M12 -23 L16 -16'],                  # diaeresis
    '̊': ['M0 -45 C-9 -45 -14 -38 -14 -31 C-14 -24 -8 -18 0 -18 C9 -18 14 -24 14 -31 C14 -38 9 -45 0 -45'],  # ring
    '̄': ['M-15 -17 L15 -17'],                                       # macron
    '̇': ['M-1 -21 L1 -16'],                                         # dot above
    '̣': ['M-1 112 L1 117'],                                         # dot below
    '̧': ['M0 98 L2 106 C13 106 16 117 5 121 C-1 123 -7 122 -10 119'],  # cedilla
}
MARKS.update({
    '\u030C': ['M-15 -27 L0 -10 L15 -27'],                              # caron
    '\u030B': ['M-15 -11 L-3 -29', 'M5 -11 L17 -29'],                   # double acute
    '\u0306': ['M-15 -27 C-12 -13 12 -13 15 -27'],                      # breve
    '\u0326': ['M2 110 C4 114 2 120 -4 124'],                           # comma below
    '\u031B': ['M0 9 Q14 9 16 -6'],                                     # horn, at the top right
    'tonos': ['M-14 14 L-2 -6'],                                         # Greek accent, before the capital
})
# where a mark goes when not over the letter's anchor
MARK_PLACE = {'\u031B': 'right', 'tonos': 'left'}

# letters with no decomposition (or drawn otherwise): a base and extra
# strokes of their own
EXTRA = {
    'Ø': ('O', ['M88 0 L10 100']),
    'Đ': ('D', ['M-4 50 L24 50']),
    'Ð': ('D', ['M-4 50 L24 50']),
    'Ł': ('L', ['M-4 64 L26 40']),
    # a caron on a tall letter is a small stroke beside it, like an apostrophe
    'Ľ': ('L', ['M27 0 C31 6 31 14 25 22']),
    'Ď': ('D', ['M100 0 C104 6 104 14 98 22']),
    'Ť': ('T', ['M92 -2 C96 4 96 12 90 20']),
}

TOKEN = re.compile(r'[MLQC]|-?\d+(?:\.\d+)?')


def parse(d):
    """Absolute M/L/Q/C only. Returns a list of segments of points."""
    toks = TOKEN.findall(d)
    segs, i, cur, cmd = [], 0, None, None
    while i < len(toks):
        if toks[i] in 'MLQC':
            cmd = toks[i]
            i += 1
        n = {'M': 1, 'L': 1, 'Q': 2, 'C': 3}[cmd]
        pts = [(float(toks[i + 2 * k]), float(toks[i + 2 * k + 1])) for k in range(n)]
        i += 2 * n
        if cmd == 'M':
            cur = pts[0]
        else:
            segs.append([cur] + pts)
            cur = pts[-1]
    return segs


def point(seg, t):
    if len(seg) == 2:
        (a, b) = seg
        return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    if len(seg) == 3:
        a, b, c = seg
        u = 1 - t
        return tuple(u * u * a[k] + 2 * u * t * b[k] + t * t * c[k] for k in range(2))
    a, b, c, e = seg
    u = 1 - t
    return tuple(u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * e[k] for k in range(2))


def samples(d, step=64):
    out = []
    for seg in parse(d):
        n = 1 if len(seg) == 2 else step
        for j in range(n + 1):
            if out and j == 0:
                continue
            out.append(point(seg, j / n))
    return out


def length(d):
    pts = samples(d)
    return sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def bounds(paths, dx=0):
    pts = [p for d in paths for p in samples(d)]
    xs = [p[0] + dx for p in pts]
    ys = [p[1] for p in pts]
    return [min(xs), min(ys), max(xs), max(ys)]


def sprig_at(paths):
    """Where the gold sprig roots: just right of the ink across the top
    quarter of the letter, a little above the capital line."""
    top = max(p[0] for d in paths for p in samples(d) if p[1] < 25)
    return [round(top + NIB / 2 + 5, 1), -3]


def stroke_list(paths):
    return [{'d': d, 'len': round(length(d), 1)} for d in paths]


data = {
    'nib': NIB,
    'angle': ANGLE,
    'letters': {
        k: {'w': w, 'anchor': ANCHOR.get(k, w / 2), 'sprig': sprig_at(p), 'box': [round(v, 1) for v in bounds(p)], 'strokes': stroke_list(p)}
        for k, (w, p) in LETTERS.items()
    },
    'marks': {k: {'place': MARK_PLACE.get(k, 'top'), 'box': [round(v, 1) for v in bounds(p)], 'strokes': stroke_list(p)} for k, p in MARKS.items()},
    'signs': {k: {'w': w, 'box': [round(v, 1) for v in bounds(p)], 'strokes': stroke_list(p)} for k, (w, p) in SIGNS.items()},
    'alias': ALIAS,
    'extra': {k: {'base': b, 'box': [round(v, 1) for v in bounds(p)], 'strokes': stroke_list(p)} for k, (b, p) in EXTRA.items()},
}

with open(OUT, 'w') as f:
    f.write('/**\n * The "free" illuminated initial\'s pen paths — GENERATED by\n'
            ' * scripts/build-free-initials.py (our own drawing, no font). Edit the\n'
            ' * script, not this file.\n */\n')
    j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    f.write(f'export const FREE_INITIALS = {{\n  nib: {NIB},\n  angle: {ANGLE},\n')
    for group in ('letters', 'marks', 'extra', 'signs'):
        f.write(f'  {group}: {{\n')
        for k, v in data[group].items():
            f.write(f'    {j(k)}: {j(v)},\n')
        f.write('  },\n')
    f.write(f'  alias: {j(ALIAS)},\n')
    f.write('} as const;\n')
print('wrote', os.path.normpath(OUT))

if len(sys.argv) > 1:
    from PIL import Image, ImageDraw

    S = 2.4  # pixels per unit
    cell_w, cell_h = int(150 * S), int(175 * S)
    items = list(LETTERS) + ['Á', 'É', 'Í', 'Ó', 'Ú', 'Ñ', 'Ü', 'À', 'È', 'Ò', 'Ç', 'Â', 'Ê', 'Ô', 'Ã', 'Õ', 'Ä', 'Ö', 'Å', 'Ø', 'Ḥ', 'Ā']
    cols = 8
    rows = math.ceil(len(items) / cols)
    img = Image.new('RGB', (cols * cell_w, rows * cell_h), (250, 246, 238))
    draw = ImageDraw.Draw(img)
    a = math.radians(ANGLE)
    hx, hy = math.cos(a) * NIB / 2, -math.sin(a) * NIB / 2

    def pen(d, ox, oy, dx=0):
        pts = samples(d, 96)
        for i in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]
            poly = [(x0 + dx - hx, y0 - hy), (x0 + dx + hx, y0 + hy), (x1 + dx + hx, y1 + hy), (x1 + dx - hx, y1 - hy)]
            draw.polygon([(ox + px * S, oy + py * S) for px, py in poly], fill=(160, 52, 48))

    import unicodedata
    for n, ch in enumerate(items):
        ox = (n % cols) * cell_w + 18 * S
        oy = (n // cols) * cell_h + 40 * S
        base, marks, extra = ch, [], []
        if ch in EXTRA:
            base, extra = EXTRA[ch]
        else:
            nfd = unicodedata.normalize('NFD', ch)
            base, marks = nfd[0], list(nfd[1:])
        w, strokes = LETTERS[base]
        draw.line([(ox - 10, oy), (ox + 130 * S, oy)], fill=(220, 210, 200))
        draw.line([(ox - 10, oy + 100 * S), (ox + 130 * S, oy + 100 * S)], fill=(220, 210, 200))
        drawn = [(d, 0) for d in strokes + extra] + [(d, ANCHOR.get(base, w / 2)) for m in marks for d in MARKS[m]]
        for d, dx in drawn:
            pen(d, ox, oy, dx)
        for d, dx in drawn:  # the gold line down each stroke
            pts = [(ox + (px + dx) * S, oy + py * S) for px, py in samples(d, 96)]
            draw.line(pts, fill=(205, 160, 70), width=max(1, round(1.7 * S)))
        sx, sy = sprig_at(strokes)  # the sprig, as a dot, past any accent (as FreeInitial.logic does)
        for m in marks:
            b = bounds(MARKS[m], ANCHOR.get(base, w / 2))
            if b[3] < 20:
                sx = max(sx, b[2] + 13)
        draw.ellipse([ox + (sx - 4) * S, oy + (sy - 8) * S, ox + (sx + 4) * S, oy + sy * S], fill=(205, 160, 70))
    img.save(sys.argv[1])
    print('preview', sys.argv[1])
