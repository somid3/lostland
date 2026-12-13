/**
 * The paragraphs of a Word document (.docx) of the Dutch Bahá'í library
 * (bahai-referentiebibliotheek.nl), for the Dutch reader: like lib.mjs's
 * docxParagraphs, but it also tells whether a paragraph is set wholly in
 * italics (the books set notes and interludes so) and which endnotes it
 * points to (the prayer book names the source of some prayers there).
 * Footnote and endnote marks carry no text, so none is left in `t`.
 */
import { unzip } from './lib.mjs';

const XML_ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const xmlText = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (m) => XML_ENT[m]);
const on = (rpr, tag) => new RegExp(`<w:${tag}/>|<w:${tag} w:val="(1|true|on)"/>`).test(rpr);

/** The text of a run: its <w:t>, tabs and breaks as spaces, soft hyphens dropped. */
function runText(r) {
  let t = '';
  for (const x of r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br[^>]*\/>|<w:noBreakHyphen\/>|<w:softHyphen\/>/g)) {
    if (x[1] !== undefined) t += xmlText(x[1]);
    else if (x[0].startsWith('<w:noBreakHyphen')) t += '‑';
    else if (x[0].startsWith('<w:softHyphen')) t += '';
    else t += ' ';
  }
  return t;
}

/** [{ style, t, bold, center, italic, endnotes }] in document order. */
export function dutchDocx(buf) {
  const xml = unzip(buf)['word/document.xml'].toString('utf8');
  const out = [];
  for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    const p = m[0];
    const style = (p.match(/<w:pStyle w:val="([^"]+)"/) || [, ''])[1];
    let t = '';
    let letters = 0;
    let italicLetters = 0;
    let bold = false;
    for (const r of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) {
      const rpr = (r[0].match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [''])[0];
      const s = runText(r[0]);
      const n = (s.match(/\p{L}/gu) || []).length;
      letters += n;
      if (on(rpr, 'i')) italicLetters += n;
      if (n && on(rpr, 'b')) bold = true;
      t += s;
    }
    out.push({
      style,
      t: t.replace(/\s+/g, ' ').trim(),
      bold,
      center: /<w:jc w:val="center"\/>/.test(p),
      italic: letters > 0 && italicLetters === letters,
      endnotes: [...p.matchAll(/<w:endnoteReference w:id="(\d+)"\/>/g)].map((x) => x[1]),
    });
  }
  return out;
}

/** The endnotes of a Word document, by id: their text. */
export function dutchEndnotes(buf) {
  const file = unzip(buf)['word/endnotes.xml'];
  if (!file) return {};
  const xml = file.toString('utf8');
  const out = {};
  for (const m of xml.matchAll(/<w:endnote [^>]*w:id="(\d+)"[^>]*>([\s\S]*?)<\/w:endnote>/g)) {
    out[m[1]] = [...m[2].matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)].map((r) => runText(r[0])).join('').replace(/\s+/g, ' ').trim();
  }
  return out;
}
