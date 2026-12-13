"""
The text lines of a PDF with their place on the page, as JSON — for the
Greek reader (scripts/daily/el.mjs). The same as pdf-lines.py (whose output
and rules it copies), with four repairs for what Word and the PDF writer
leave in these books' text:

  * a space the PDF sets exactly over the next letter ("κα" + space drawn
    where "λ" starts: "κα λοσύνη" on the page reads "καλοσύνη") is left out;
    a space that is set apart from the next letter is a real space;
  * a footnote number set raised, as a digit of the line's own size, is left
    out (as pdf-lines.py leaves out small superscripts);
  * the micro sign µ (U+00B5), which the older books use for the Greek
    letter mu, is given as μ (U+03BC): the same letter on the page;
  * the Hidden Words print the Greek ano teleia (the raised dot) as a small
    full stop set higher on the line, which the layout takes for a line of
    its own; it is put back where it stands, as "·" (U+00B7).

    python el-pdf-lines.py <file.pdf> <out.json>

Output as pdf-lines.py: [{"page", "width", "height", "lines": [{"x0", "x1",
"top", "size", "font", "text"}, ...]}, ...]
"""
import json
import sys
from collections import Counter

from pdfminer.high_level import extract_pages
from pdfminer.layout import LAParams, LTAnno, LTChar, LTTextContainer, LTTextLine


def lines_of(element):
    if isinstance(element, LTTextLine):
        yield element
    elif isinstance(element, LTTextContainer) or hasattr(element, "__iter__"):
        for child in element:
            yield from lines_of(child)


def line_text(line, size):
    items = list(line)
    # a footnote number set as a raised digit of the line's own size (the Báb's Selections)
    ys = sorted(c.y0 for c in items if isinstance(c, LTChar) and c.get_text().strip())
    base = ys[len(ys) // 2] if ys else 0
    out = []
    for i, c in enumerate(items):
        if isinstance(c, LTAnno):
            out.append(c.get_text())
            continue
        if not isinstance(c, LTChar):
            continue
        if c.size < 0.8 * size:
            continue
        t = c.get_text()
        if t.isdigit() and c.y0 - base > 2.5:
            continue
        if t == " ":
            nxt = next((n for n in items[i + 1:] if isinstance(n, LTChar)), None)
            if nxt is not None and nxt.x0 < c.x0 + 0.6:
                # drawn over the next letter: no space on the page; its
                # inferred twin (an LTAnno right after it) goes too
                if i + 1 < len(items) and isinstance(items[i + 1], LTAnno) and items[i + 1].get_text() == " ":
                    items[i + 1] = LTAnno("")
                continue
        out.append("μ" if t == "µ" else t)
    return "".join(out).rstrip("\n")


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
            text = line_text(line, size)
            if not text.strip() and not (size <= 8.5 and line.get_text().strip() == "."):
                continue
            if not text.strip():
                text = "."  # a small full stop: kept for the raised dot below
            lines.append({
                "x0": round(line.x0, 1),
                "x1": round(line.x1, 1),
                "top": round(page.height - line.y1, 1),
                "size": size,
                "font": font,
                "text": text,
            })
        # raised dots: small ".", set between two pieces of a line
        dots = [l for l in lines if l["size"] <= 8.5 and l["text"].strip() == "."]
        for d in dots:
            lines.remove(d)
        for d in sorted(dots, key=lambda l: (l["top"], l["x0"])):
            left = [l for l in lines if l["size"] >= 10 and 0 <= l["top"] - d["top"] <= 14 and abs(l["x1"] - d["x0"]) <= 1.2]
            if len(left) != 1:
                raise SystemExit(f"{src} p{n}: a raised dot at x={d['x0']}, top={d['top']} with {len(left)} pieces before it")
            a = left[0]
            right = [l for l in lines if l is not a and abs(l["top"] - a["top"]) <= 1.0 and 0 <= l["x0"] - d["x1"] <= 3.5]
            a["text"] = a["text"].rstrip() + "·"
            a["x1"] = round(d["x1"], 1)
            if right:
                b = right[0]
                a["text"] += b["text"] if b["text"][:1].isspace() else " " + b["text"]
                a["x1"] = b["x1"]
                lines.remove(b)
        lines.sort(key=lambda l: (l["top"], l["x0"]))
        pages.append({"page": n, "width": round(page.width, 1), "height": round(page.height, 1), "lines": lines})
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pages, f, ensure_ascii=False)


if __name__ == "__main__":
    main(*sys.argv[1:3])
