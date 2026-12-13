"""
The text lines of a PDF with their place on the page, as JSON — for the
Bulgarian reader (scripts/daily/bg.mjs). The same as pdf-lines.py (whose
output and rules it copies), with the letters of the old fonts read back.

The books of bahai.bg are set in old Cyrillic fonts (MSTT31…, Timok…) that
carry no map from glyphs to letters: each glyph's code is the letter's byte
in windows-1251 ("а" is 0xE0). Those codes are read as windows-1251, with
the three places where these fonts set another glyph than the code page
says: 0xAD is a dash ("сметище – светът"; a soft hyphen in the code page),
0xA6 a long dash when the glyph is a wide one ("Перото Си — глас"), and
0xBA the pronoun "ѝ" ("Ние ѝ отговорихме"). The prayer book makes that
"ѝ" by printing a grave accent (0x60) over an "и": the two are read as
the one letter. A glyph printed twice on the same spot (bold made by
printing over: "1111." for "1.") is read once. Nothing else is changed.

    python -I bg-pdf-lines.py <file.pdf> <out.json>
"""
import json
import sys
from collections import Counter

from pdfminer.converter import PDFPageAggregator
from pdfminer.layout import LAParams, LTChar, LTTextContainer, LTTextLine
from pdfminer.pdffont import PDFCIDFont
from pdfminer.pdfinterp import PDFPageInterpreter, PDFResourceManager
from pdfminer.pdfpage import PDFPage

OLD = ("MSTT31", "Timok")


class Reading(PDFPageAggregator):
    def render_char(self, matrix, font, fontsize, scaling, rise, cid, ncs, graphicstate):
        name = (getattr(font, "basefont", "") or "").split("+")[-1]
        if isinstance(font, PDFCIDFont) or not name.startswith(OLD) or cid > 255:
            return super().render_char(matrix, font, fontsize, scaling, rise, cid, ncs, graphicstate)
        width = font.char_width(cid)
        if cid == 0xAD:
            text = "–"
        elif cid == 0xA6 and width > 0.9:
            text = "—"
        elif cid == 0xBA:
            text = "ѝ"
        else:
            text = bytes([cid]).decode("cp1251", errors="strict")
        item = LTChar(matrix, font, fontsize, scaling, rise, text, width, font.char_disp(cid), ncs, graphicstate)
        last = self.cur_item._objs[-1] if self.cur_item._objs else None
        if text == "`" and isinstance(last, LTChar) and last.get_text() in ("и", "И") and last.x0 - 0.5 <= item.x0 and item.x1 <= last.x1 + 0.5:
            last._text = "ѝ" if last.get_text() == "и" else "Ѝ"  # the accent printed over the letter
            return item.adv
        if isinstance(last, LTChar) and last.get_text() == text and abs(last.x0 - item.x0) < 1 and abs(last.y0 - item.y0) < 1:
            return item.adv  # the same glyph printed over itself
        self.cur_item.add(item)
        return item.adv


def lines_of(element):
    if isinstance(element, LTTextLine):
        yield element
    elif isinstance(element, LTTextContainer) or hasattr(element, "__iter__"):
        for child in element:
            yield from lines_of(child)


def main(src, out):
    rm = PDFResourceManager(caching=True)
    device = Reading(rm, laparams=LAParams(line_margin=0.2, char_margin=2.0))
    interpreter = PDFPageInterpreter(rm, device)
    pages = []
    with open(src, "rb") as f:
        for n, pdfpage in enumerate(PDFPage.get_pages(f), 1):
            interpreter.process_page(pdfpage)
            page = device.get_result()
            lines = []
            for line in lines_of(page):
                chars = [c for c in line if isinstance(c, LTChar)]
                if not chars or not line.get_text().strip():
                    continue
                size = Counter(round(c.size, 1) for c in chars).most_common(1)[0][0]
                font = Counter(c.fontname for c in chars).most_common(1)[0][0]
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
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pages, f, ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
