/**
 * Persian — the Persian edition of the Bahá'í Reference Library
 * (bahai.org/fa/library). It gives the original texts, so a Persian year
 * holds texts in Persian and, where that is the language they were
 * revealed in, in Arabic — each marked with its own language.
 */
import { CREDIT, persianEdition } from './bahai-org-fa.mjs';
import { shareBabChapters } from './shared.mjs';

export const language = {
  code: 'fa',
  name: 'فارسی',
  dir: 'rtl',
  credit: 'bahai-org-fa',
  credits: { 'bahai-org-fa': CREDIT },
};

export async function load({ english }) {
  const texts = (await persianEdition()).map((t) => ({ ...t, credit: 'bahai-org-fa' }));
  const notes = shareBabChapters(texts, english, 'fa');
  // the prayers and meditations are prayers wherever English has no counterpart
  for (const t of texts) if (t.ref.w === 'prayers-meditations') t.kind = 'prayer';
  const langs = texts.reduce((o, t) => ((o[t.lang] = (o[t.lang] || 0) + 1), o), {});
  notes.push(`texts by language: ${JSON.stringify(langs)}`);
  return { texts, notes };
}
