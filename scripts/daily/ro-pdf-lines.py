"""
The text lines of a PDF with their place on the page, as JSON — for the
Romanian reader (scripts/daily/ro.mjs). The same as pdf-lines.py (whose
output and rules it copies), with one repair for a broken glyph map.

In the prayer book Rugăciuni Bahá’í (bahai.org.ro, 2011) the body font's
map from glyphs to letters (its ToUnicode) gives eleven capitals and six
accented capitals as small letters: the page prints "Dumnezeul", "Te",
"Ţie", the map says "dumnezeul", "te", "ţie". The map then names two
glyphs for one letter ("d" for the glyphs of D and d). Each such pair is
told apart by the font's own widths — a capital is wider than its small
letter (D 722, d 500) — and the wider glyph gets the capital back. For the
letters A–Z the glyph numbers confirm it (the font sets the capitals 29
before their code points: A is glyph 36, and the glyphs the map gets
right sit there too). Nothing else is changed.

    python ro-pdf-lines.py <file.pdf> <out.json> [<font to repair>]

Output: {"repairs": {font: {glyph: letter}}, "pages": [{"page": n,
"width": w, "height": h, "lines": [{"x0", "x1", "top", "size", "font",
"text"}, ...]}, ...]}
"""
import json
import sys
from collections import Counter, defaultdict

from pdfminer.converter import PDFPageAggregator
from pdfminer.layout import LAParams, LTChar, LTTextContainer, LTTextLine
from pdfminer.pdfdocument import PDFDocument
from pdfminer.pdffont import PDFCIDFont
from pdfminer.pdfinterp import PDFPageInterpreter, PDFResourceManager
from pdfminer.pdfpage import PDFPage
from pdfminer.pdfparser import PDFParser


class Repairing(PDFResourceManager):
    """Gives back the capitals a font's ToUnicode map turned into small letters."""

    def __init__(self, font_name):
        super().__init__(caching=True)
        self.font_name = font_name
        self.repairs = {}

    def get_font(self, objid, spec):
        font = super().get_font(objid, spec)
        name = getattr(font, "basefont", "") or ""
        if self.font_name and isinstance(font, PDFCIDFont) and name.split("+")[-1] == self.font_name and not getattr(font, "_repaired", False):
            font._repaired = True
            umap = getattr(font.unicode_map, "cid2unichr", None) or {}
            groups = defaultdict(list)
            for cid, u in umap.items():
                groups[u].append(cid)
            fixed = {}
            for u, cids in groups.items():
                if len(cids) != 2 or len(u) != 1 or u.upper() == u or u.upper() in groups:
                    continue
                a, b = sorted(cids, key=lambda c: font.char_width(c))
                if font.char_width(a) >= font.char_width(b):
                    raise SystemExit(f"{name}: glyphs {cids} for '{u}' have the same width")
                up = u.upper()
                if "A" <= up <= "Z" and b != ord(up) - 29:
                    raise SystemExit(f"{name}: glyph {b} for '{up}' is not where the font sets its capitals")
                umap[b] = up
                fixed[b] = up
            self.repairs[name] = {str(k): v for k, v in sorted(fixed.items())}
        return font


def lines_of(element):
    if isinstance(element, LTTextLine):
        yield element
    elif isinstance(element, LTTextContainer) or hasattr(element, "__iter__"):
        for child in element:
            yield from lines_of(child)


def main(src, out, font_name=None):
    rsrc = Repairing(font_name)
    device = PDFPageAggregator(rsrc, laparams=LAParams(line_margin=0.2, char_margin=2.0))
    interpreter = PDFPageInterpreter(rsrc, device)
    pages = []
    with open(src, "rb") as fp:
        doc = PDFDocument(PDFParser(fp))
        for n, pdfpage in enumerate(PDFPage.create_pages(doc), 1):
            interpreter.process_page(pdfpage)
            page = device.get_result()
            lines = []
            for line in lines_of(page):
                chars = [c for c in line if isinstance(c, LTChar)]
                if not chars or not line.get_text().strip():
                    continue
                size = Counter(round(c.size, 1) for c in chars).most_common(1)[0][0]
                font = Counter(c.fontname for c in chars).most_common(1)[0][0]
                # superscripts (footnote numbers) left out, as in pdf-lines.py
                text = "".join(
                    c.get_text() if not isinstance(c, LTChar) or c.size >= 0.8 * size else ""
                    for c in line
                ).rstrip("\n")
                if not text.strip():
                    continue
                lines.append({
                    "x0": round(line.x0, 1),
                    "x1": round(line.x1, 1),
                    "top": round(page.height - line.y1, 1),
                    "size": size,
                    "font": font,
                    "text": text,
                })
            lines.sort(key=lambda l: (l["top"], l["x0"]))
            pages.append({"page": n, "width": round(page.width, 1), "height": round(page.height, 1), "lines": lines})
    if font_name and not rsrc.repairs:
        raise SystemExit(f"{src}: no font {font_name} to repair")
    with open(out, "w", encoding="utf-8") as f:
        json.dump({"repairs": rsrc.repairs, "pages": pages}, f, ensure_ascii=False)


if __name__ == "__main__":
    main(*sys.argv[1:4])
