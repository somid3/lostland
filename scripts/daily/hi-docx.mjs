/**
 * The paragraphs of a Word document (.docx) of the Indian Bahá'í library,
 * for the Hindi reader: like lib.mjs's docxParagraphs, but footnote
 * numbers — set there as superscript runs of plain text — are left out.
 */
import { unzip } from './lib.mjs';

const XML_ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const xmlText = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (m) => XML_ENT[m]);

/** [{ t, bold, center }] in document order. */
export function hindiDocx(buf) {
  const xml = unzip(buf)['word/document.xml'].toString('utf8');
  const out = [];
  for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    const p = m[0];
    let t = '';
    for (const r of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) {
      if (/<w:vertAlign w:val="superscript"\/>/.test(r[0])) continue;
      for (const x of r[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br[^>]*\/>|<w:noBreakHyphen\/>/g)) {
        if (x[1] !== undefined) t += xmlText(x[1]);
        else if (x[0].startsWith('<w:noBreakHyphen')) t += '‑';
        else t += ' ';
      }
    }
    out.push({
      t: t.replace(/\s+/g, ' ').trim(),
      bold: /<w:b\/>|<w:b w:val="(1|true)"\/>/.test(p),
      center: /<w:jc w:val="center"\/>/.test(p),
    });
  }
  return out;
}
