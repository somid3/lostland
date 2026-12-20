/**
 * Share card — draws a passage as a picture (and a short looping video)
 * entirely in the browser: the month's pastel scene on top, the words on a
 * paper panel beneath, with author, source and the required notice.
 * Nothing is uploaded; the result goes to the phone's own share sheet.
 * Its paper and ink follow the light or dark mode the visitor is in
 * (lib/share-theme); the month's scene keeps its own colours, as on the page.
 */

import { initialOf, initialSrc, splitInitial } from './initials';
import type { InitialTint } from './initials';
import { drawSceneMotion } from './scene-motion';
import { modeOf, sceneArt } from './scene-mode';
import { sharePalette } from './share-theme';
import type { SharePalette } from './share-theme';

export interface ShareContent {
  text: string;
  author: string;
  source: string;
  /**
   * Scene image URL (a deck cover SVG); null → a plain pastel sky. A month
   * scene is drawn by night in dark mode (lib/scene-mode.ts), as on Daily.
   */
  art: string | null;
  /** Keep the day scene in both modes: Feast Cards show their covers by day, so their shares do too. */
  dayScene?: boolean;
  /** Small print under the citation, e.g. the copyright notice. */
  notice: string;
  /** Colour of the illuminated first letter, as on Daily; none → plain text. */
  tint?: InitialTint;
  /** The words' language (BCP 47) and direction; English, left to right, if unset. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
}

const W = 1080;
const BAND = 500; // height of the scene on top
const PAD = 84;
const MIN_H = 1350; // 4:5 — the tallest shape feeds show in full
const SERIF = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
/**
 * The words' typeface: the site's serif, or — for scripts it lacks — a
 * system face made for that script (no font is downloaded, as on the page).
 */
const SCRIPT_SERIF: Record<string, string> = {
  arab: '"Times New Roman", "Noto Naskh Arabic", "Geeza Pro", Tahoma, serif',
  deva: '"Kohinoor Devanagari", "Noto Serif Devanagari", "Nirmala UI", Mangal, serif',
  armn: 'Mshtakan, "Noto Serif Armenian", Sylfaen, serif',
  ethi: 'Kefa, "Noto Serif Ethiopic", Nyala, Ebrima, "Abyssinica SIL", serif',
  thai: 'Thonburi, "Noto Serif Thai", "Leelawadee UI", Tahoma, serif',
  jpan: '"Hiragino Mincho ProN", "Yu Mincho", YuMincho, "Noto Serif JP", "Noto Serif CJK JP", "MS Mincho", serif',
  kore: 'AppleMyungjo, "Noto Serif KR", "Noto Serif CJK KR", Batang, serif',
  hans: '"Songti SC", STSong, "Noto Serif SC", "Noto Serif CJK SC", SimSun, serif',
  hant: '"Songti TC", "Noto Serif TC", "Noto Serif CJK TC", PMingLiU, serif',
};
const ARABIC_SCRIPT = new Set(['ar', 'fa', 'ur', 'ps', 'ckb']);
const BY_LANGUAGE: Record<string, keyof typeof SCRIPT_SERIF> = {
  hi: 'deva', mr: 'deva', ne: 'deva', hy: 'armn', am: 'ethi', ti: 'ethi', th: 'thai', ja: 'jpan', ko: 'kore',
};
function serifFor(lang: string | undefined): string {
  const tag = (lang ?? 'en').toLowerCase();
  const base = tag.split('-')[0];
  if (ARABIC_SCRIPT.has(base)) return SCRIPT_SERIF.arab;
  if (base === 'zh') return SCRIPT_SERIF[/^zh-(hant|tw|hk|mo)(-|$)/.test(tag) ? 'hant' : 'hans'];
  return BY_LANGUAGE[base] ? SCRIPT_SERIF[BY_LANGUAGE[base]] : SERIF;
}
const SANS = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
/** The loop phase used for the still picture (mid-motion looks fuller). */
const STILL = 0.37;

async function loadSvg(url: string, width: number, height: number): Promise<HTMLImageElement | null> {
  try {
    // give the SVG a real pixel size, or canvases draw it at a tiny default
    const svg = (await (await fetch(url)).text()).replace('<svg ', `<svg width="${width}" height="${height}" `);
    const blobUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('art'));
      img.src = blobUrl;
    });
    return img;
  } catch {
    return null;
  }
}

/** Scripts written without spaces between words: lines break between words found by the browser. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/**
 * A paragraph cut where a line may end, each piece with the space after
 * it: at spaces, or — in a script without them — between words (with
 * the punctuation that follows a word kept on its line, and an opening
 * bracket or quotation mark kept with the word it opens).
 */
function breakable(para: string, lang: string | undefined): string[] {
  if (!UNSPACED.test(para)) return para.split(/\s+/).filter(Boolean).map((w) => `${w} `);
  const pieces: string[] = [];
  const segments =
    typeof Intl !== 'undefined' && 'Segmenter' in Intl
      ? [...new Intl.Segmenter(lang, { granularity: 'word' }).segment(para)].map((s) => ({ text: s.segment, word: s.isWordLike ?? true }))
      : [...para].map((ch) => ({ text: ch, word: /\p{L}/u.test(ch) })); // older browsers: any letter may end a line
  let opening = '';
  for (const s of segments) {
    if (!s.word && /^[\p{Ps}\p{Pi}]+$/u.test(s.text)) opening += s.text;
    else if (!s.word && pieces.length && !opening) pieces[pieces.length - 1] += s.text;
    else {
      pieces.push(opening + s.text);
      opening = '';
    }
  }
  if (opening) pieces.push(opening);
  return pieces;
}

interface Line {
  text: string;
  /** From the left margin: lines beside the illuminated letter move right. */
  x: number;
  /** Top of the line, from the top of the passage. */
  y: number;
}

interface Layout {
  lines: Line[];
  height: number;
  /** Where the illuminated letter sits (top, from the top of the passage). */
  tile: { y: number; edge: number } | null;
}

/**
 * Set the passage as lines. With an illuminated letter, as on Daily, the
 * tile is about two lines tall and the words wrap around it; a short
 * opening line ("O God!") sits beside it, centred, and the next paragraph
 * begins below.
 */
function setPassage(
  ctx: CanvasRenderingContext2D,
  paras: string[],
  size: number,
  tile: 'none' | 'wrap' | 'opening',
  leading = 1.5,
  lang?: string,
): Layout {
  const lead = Math.round(size * leading);
  const edge = Math.round(size * 2.6);
  const indent = tile === 'none' ? 0 : edge + Math.round(size * 0.6);
  let tileY = Math.round(size * 0.12); // level with the tops of the first letters
  const lines: Line[] = [];
  let y = 0;
  const besideTile = (top: number) => (tile !== 'none' && top < tileY + edge ? indent : 0);

  const setPara = (para: string, fixedX?: number): Line[] => {
    const first = lines.length;
    let line = '';
    let x = fixedX ?? besideTile(y);
    for (const piece of breakable(para, lang)) {
      const next = line + piece;
      if (line.trim() && ctx.measureText(next.trimEnd()).width > W - PAD * 2 - x) {
        lines.push({ text: line.trimEnd(), x, y });
        y += lead;
        line = piece.trimStart();
        x = fixedX ?? besideTile(y);
      } else line = next;
    }
    lines.push({ text: line.trimEnd(), x, y });
    y += lead;
    return lines.slice(first);
  };

  paras.forEach((para, i) => {
    if (i > 0) y += lead * 0.55; // space between paragraphs
    if (i > 0 || tile !== 'opening') {
      setPara(para);
      return;
    }
    // centre the opening line(s) on the tile, or the tile on them
    const row = setPara(para, indent);
    const capTop = row[0].y + size * 0.31;
    const baseline = row[row.length - 1].y + size;
    const shift = Math.round(tileY + edge / 2 - (capTop + baseline) / 2);
    if (shift > 0) row.forEach((l) => (l.y += shift));
    else tileY -= shift;
    y = Math.max(y + Math.max(shift, 0), tileY + edge);
  });

  return {
    lines,
    height: tile === 'none' ? y : Math.max(y, tileY + edge),
    tile: tile === 'none' ? null : { y: tileY, edge },
  };
}

export interface ShareCard {
  canvas: HTMLCanvasElement;
  /** Redraw at animation phase 0…1 (0 = the still picture). */
  draw: (phase: number) => void;
}

/**
 * Lay the card out once; `draw` can then repaint it for each video frame.
 * The palette defaults to the mode on screen now.
 */
export async function createShareCard(content: ShareContent, palette: SharePalette = sharePalette()): Promise<ShareCard> {
  const { paper: PAPER, ink: INK, soft: SOFT, mark: MARK } = palette;
  // the month scene by day in light mode, by night in dark mode, as on the page
  const scene = content.art ? sceneArt(content.art, content.dayScene ? 'day' : modeOf(palette.theme)) : null;
  const art = scene ? await loadSvg(scene, 900, 1440) : null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

  // the illuminated first letter, as on Daily — but a selection that starts
  // mid-sentence (small letter) keeps its own words
  const paras = content.text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const first = paras[0] ?? '';
  const letter = content.tint && /^\p{Lu}/u.test(first) ? initialOf(first) : null;
  const tile = letter && content.tint ? await loadSvg(initialSrc(letter, content.tint), 360, 360) : null;
  if (tile) paras[0] = splitInitial(first)[1];

  // type shrinks as the passage grows, so short quotes feel generous
  const n = content.text.length;
  const size = n < 160 ? 58 : n < 320 ? 50 : n < 600 ? 42 : n < 1000 ? 36 : 31;
  const rtl = content.dir === 'rtl';
  const serif = serifFor(content.lang);
  // Arabic script carries its vowel marks above and below: a little more room
  // scripts with marks above and below the line, or dense characters, need more room
  const leading = serif === SCRIPT_SERIF.arab || serif === SCRIPT_SERIF.thai ? 1.75 : serif === SERIF ? 1.5 : 1.65;
  canvas.lang = content.lang ?? 'en';
  canvas.dir = rtl ? 'rtl' : 'ltr';
  await document.fonts?.load(`${size}px ${serif}`, first.slice(0, 40)).catch(() => undefined);
  ctx.font = `${size}px ${serif}`;
  const passage = setPassage(ctx, paras, size, !tile ? 'none' : paras.length > 1 && first.length <= 60 ? 'opening' : 'wrap', leading, content.lang);
  const citeH = 150;
  const footH = 96;
  const need = BAND + 150 + passage.height + citeH + footH;
  const H = Math.max(MIN_H, Math.ceil(need));
  const top = BAND + 150 + (H - need) / 2; // centre short passages
  canvas.width = W;
  canvas.height = H;

  const draw = (phase: number) => {
    const wave = Math.sin(phase * Math.PI * 2);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, W, H);

    // the scene, slowly breathing in and out
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, BAND);
    ctx.clip();
    if (art) {
      const zoom = 1.05 + 0.04 * wave;
      const dw = W * zoom;
      const dh = (dw * art.height) / art.width;
      ctx.drawImage(art, (W - dw) / 2, (BAND - dh) * 0.5, dw, dh);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, BAND);
      sky.addColorStop(0, '#eaf3ff');
      sky.addColorStop(1, '#ffe6d6');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, BAND);
    }
    // the month's own moving layer (the same one that plays on Daily)
    drawSceneMotion(ctx, scene, W, BAND, phase);
    ctx.restore();

    // paper rises over the scene in a soft curve
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(0, BAND + 2);
    ctx.lineTo(0, BAND - 46);
    ctx.quadraticCurveTo(W / 2, BAND - 96, W, BAND - 46);
    ctx.lineTo(W, BAND + 2);
    ctx.fill();

    // opening quotation mark
    ctx.fillStyle = MARK;
    ctx.textAlign = 'center';
    ctx.font = `170px ${SERIF}`;
    ctx.fillText('“', W / 2, BAND + 132);

    // the illuminated first letter, with the soft shadow it has on Daily
    if (tile && passage.tile) {
      ctx.save();
      ctx.shadowColor = palette.shadow;
      ctx.shadowBlur = Math.round(size * 0.22);
      ctx.shadowOffsetY = Math.round(size * 0.05);
      ctx.drawImage(tile, PAD, top + passage.tile.y, passage.tile.edge, passage.tile.edge);
      ctx.restore();
    }

    // the words — set from the right for a right-to-left language
    ctx.fillStyle = INK;
    ctx.direction = rtl ? 'rtl' : 'ltr';
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${size}px ${serif}`;
    for (const line of passage.lines) ctx.fillText(line.text, rtl ? W - PAD - line.x : PAD + line.x, top + line.y + size);
    let y = top + size + passage.height;

    // citation, at the end of the lines (the left, in a right-to-left language)
    y += 22;
    ctx.fillStyle = MARK;
    ctx.fillRect(rtl ? PAD : W - PAD - 120, y - size, 120, 3);
    ctx.textAlign = rtl ? 'left' : 'right';
    const end = rtl ? PAD : W - PAD;
    ctx.fillStyle = INK;
    ctx.font = `38px ${serif}`;
    ctx.fillText(content.author, end, y + 30);
    ctx.fillStyle = SOFT;
    ctx.font = `26px ${SANS}`;
    ctx.fillText(content.source, end, y + 72);
    ctx.direction = 'ltr';

    // small print
    ctx.textAlign = 'center';
    ctx.font = `22px ${SANS}`;
    ctx.fillStyle = SOFT;
    ctx.fillText(smallPrint(content.notice), W / 2, H - 44);
  };

  draw(STILL);
  return { canvas, draw };
}

/** The notice as drawn: a passage's source and copyright, without the
 *  site's own address (passages saved before kept it in their notice). A
 *  notice that is only the address, as a Feast Card question's, stays. */
export function smallPrint(notice: string): string {
  const parts = notice.split(' · ');
  const kept = parts.filter((part) => !/^lostland\.com$/i.test(part.trim()));
  return kept.length ? kept.join(' · ') : notice;
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

/** Hand a file to the phone's share sheet; fall back to a download. */
export async function shareFile(blob: Blob, filename: string, title: string): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return 'shared';
    } catch (err) {
      if ((err as Error).name === 'AbortError') return 'cancelled';
      // any other failure: fall through to a download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

export function cardToPng(card: ShareCard): Promise<Blob> {
  card.draw(STILL);
  return new Promise((resolve, reject) =>
    card.canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png'))), 'image/png'),
  );
}

/** The video format this browser can record (MP4 preferred), or null. */
export function videoFormat(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === 'undefined' || !('captureStream' in HTMLCanvasElement.prototype)) return null;
  const options = [
    { mime: 'video/mp4;codecs=avc1', ext: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm' },
    { mime: 'video/webm', ext: 'webm' },
  ];
  return options.find((o) => MediaRecorder.isTypeSupported(o.mime)) ?? null;
}

/** Record one seamless loop of the animated card (about six seconds). */
export function cardToVideo(card: ShareCard, seconds = 6): Promise<{ blob: Blob; ext: string }> {
  const format = videoFormat();
  if (!format) return Promise.reject(new Error('unsupported'));
  return new Promise((resolve, reject) => {
    const stream = card.canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: format.mime, videoBitsPerSecond: 5_000_000 });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.onerror = () => reject(new Error('record'));
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      card.draw(STILL);
      resolve({ blob: new Blob(chunks, { type: format.mime.split(';')[0] }), ext: format.ext });
    };
    const start = performance.now();
    const frame = (now: number) => {
      const t = (now - start) / (seconds * 1000);
      card.draw(Math.min(t, 1));
      if (t < 1) requestAnimationFrame(frame);
      else recorder.stop();
    };
    recorder.start();
    requestAnimationFrame(frame);
  });
}
