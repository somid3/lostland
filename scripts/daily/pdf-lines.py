"""
The text lines of a PDF with their place on the page, as JSON — for
scripts/daily/lib.mjs (pdfLines). Needs pdfminer.six.

    python pdf-lines.py <file.pdf> <out.json>

Output: [{"page": n, "width": w, "height": h, "lines": [
  {"x0", "x1", "top", "size", "font", "text"}, ...]}, ...]
Lines are in reading order (top to bottom); `top` is measured from the
top of the page; `size` and `font` are those of most of the line's letters.
Superscripts (footnote numbers) are left out of the text.
"""
import json
import sys
from collections import Counter

from pdfminer.high_level import extract_pages
from pdfminer.layout import LAParams, LTChar, LTTextContainer, LTTextLine


def lines_of(element):
    if isinstance(element, LTTextLine):
        yield element
    elif isinstance(element, LTTextContainer) or hasattr(element, "__iter__"):
        for child in element:
            yield from lines_of(child)


def main(src, out):
    pages = []
    for n, page in enumerate(extract_pages(src, laparams=LAParams(line_margin=0.2, char_margin=2.0)), 1):
        lines = []
        for line in lines_of(page):
            chars = [c for c in line if isinstance(c, LTChar)]
            if not chars or not line.get_text().strip():
                continue
            size = Counter(round(c.size, 1) for c in chars).most_common(1)[0][0]
            font = Counter(c.fontname for c in chars).most_common(1)[0][0]
            # the line's text without superscripts (footnote numbers): letters
            # much smaller than most of the line's are left out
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
