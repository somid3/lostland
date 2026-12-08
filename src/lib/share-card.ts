/**
 * Share card — draws a passage as a picture (and a short looping video)
 * entirely in the browser: the month's pastel scene on top, the words on a
 * paper panel beneath, with author, source and the required notice.
 * Nothing is uploaded; the result goes to the phone's own share sheet.
 */

export interface ShareContent {
  text: string;
  author: string;
  source: string;
  /** Scene image URL (a deck cover SVG); null → a plain pastel sky. */
  art: string | null;
  /** Small print under the citation, e.g. the copyright notice. */
  notice: string;
}

const W = 1080;
const BAND = 500; // height of the scene on top
const PAD = 84;
const MIN_H = 1350; // 4:5 — the tallest shape feeds show in full
const SERIF = 'Georgia, "Iowan Old Style", "Times New Roman", serif';
const SANS = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const PAPER = '#fffdf8';
const INK = '#2f3550';
const SOFT = '#7b8098';

/** Sparkles that twinkle over the scene in the video. */
const SPARKS = [
  [130, 96, 0.0], [320, 210, 0.35], [560, 70, 0.6], [790, 180, 0.15],
  [960, 90, 0.8], [220, 330, 0.5], [880, 340, 0.25], [480, 290, 0.9],
] as const;

async function loadArt(url: string): Promise<HTMLImageElement | null> {
  try {
    // give the SVG a real pixel size, or canvases draw it at a tiny default
    const svg = (await (await fetch(url)).text()).replace('<svg ', '<svg width="900" height="1440" ');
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

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split(/\n+/)) {
    let line = '';
    for (const word of para.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line, ''); // blank line between paragraphs
  }
  lines.pop();
  return lines;
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  ctx.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  ctx.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  ctx.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  ctx.fill();
  ctx.restore();
}

export interface ShareCard {
  canvas: HTMLCanvasElement;
  /** Redraw at animation phase 0…1 (0 = the still picture). */
  draw: (phase: number) => void;
}

/** Lay the card out once; `draw` can then repaint it for each video frame. */
export async function createShareCard(content: ShareContent): Promise<ShareCard> {
  const art = content.art ? await loadArt(content.art) : null;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;

  // type shrinks as the passage grows, so short quotes feel generous
  const n = content.text.length;
  const size = n < 160 ? 58 : n < 320 ? 50 : n < 600 ? 42 : n < 1000 ? 36 : 31;
  const lead = Math.round(size * 1.5);
  ctx.font = `${size}px ${SERIF}`;
  const lines = wrap(ctx, content.text, W - PAD * 2);
  const textH = lines.reduce((h, l) => h + (l ? lead : lead * 0.55), 0);
  const citeH = 150;
  const footH = 96;
  const need = BAND + 150 + textH + citeH + footH;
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
      const zoom = 1.04 + 0.03 * wave;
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
    for (const [x, y, offset] of SPARKS) {
      const tw = 0.5 + 0.5 * Math.sin((phase + offset) * Math.PI * 2);
      sparkle(ctx, x, y, 9 + 11 * tw, 0.25 + 0.7 * tw);
    }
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
    ctx.fillStyle = '#e6d9c8';
    ctx.textAlign = 'center';
    ctx.font = `170px ${SERIF}`;
    ctx.fillText('“', W / 2, BAND + 132);

    // the words
    ctx.fillStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${size}px ${SERIF}`;
    let y = top + size;
    for (const line of lines) {
      if (line) {
        ctx.fillText(line, PAD, y);
        y += lead;
      } else y += lead * 0.55;
    }

    // citation
    y += 22;
    ctx.fillStyle = '#e6d9c8';
    ctx.fillRect(W - PAD - 120, y - size, 120, 3);
    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = `38px ${SERIF}`;
    ctx.fillText(content.author, W - PAD, y + 30);
    ctx.fillStyle = SOFT;
    ctx.font = `26px ${SANS}`;
    ctx.fillText(content.source, W - PAD, y + 72);

    // small print
    ctx.textAlign = 'center';
    ctx.font = `22px ${SANS}`;
    ctx.fillStyle = SOFT;
    ctx.fillText(content.notice, W / 2, H - 44);
  };

  draw(0);
  return { canvas, draw };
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
  card.draw(0);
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

/** Record one seamless loop of the animated card (about four seconds). */
export function cardToVideo(card: ShareCard, seconds = 4): Promise<{ blob: Blob; ext: string }> {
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
      card.draw(0);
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
