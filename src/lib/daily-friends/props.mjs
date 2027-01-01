/** What the friends hold, play with and watch: each drawn at its real size, standing or held at 0,0. */
import { el_, line } from './cast.mjs';

const petal = (n, rx, ry, out, c, turn = 0) =>
  Array.from({ length: n }, (_, i) => `<ellipse cy="${-out}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${turn + (i * 360) / n})"/>`).join('');
export const PINK = '#f2789a',
  GOLD = '#f4b93f',
  SKY = '#6fb1e6',
  LEAF = '#6cab57',
  RED = '#ea6a5c',
  LILAC = '#a98be0',
  MINT = '#63c0a4';
export const COLORS = [PINK, GOLD, SKY, MINT, LILAC, RED];
/** Chance that always falls the same way: the same number for the same n, 0 to 1. */
export const rnd = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

export const P = {
  heart: (c = '#ee6f86', k = 1) =>
    `<path transform="scale(${k})" d="M0 4.200C-6 .2-5.400-4.600-2.600-4.600-1.200-4.600-.3-3.700 0-2.700 .3-3.700 1.200-4.600 2.600-4.600 5.400-4.600 6 .2 0 4.200Z" fill="${c}"/>`,
  bloom: (c = PINK, r = 1) => `<g transform="scale(${r})">${petal(6, 2.3, 3.1, 3.5, c)}<circle r="2.300" fill="#ffd45e"/></g>`,
  flower: (c = PINK) =>
    `${line('M0 3C.8-2 .2-7-.2-11', LEAF, 1.6)}<path d="M.4-3.600C3-7 5.500-6.500 6-6.200 5-3.600 3-2.600 .4-3.600Z" fill="${LEAF}"/><g transform="translate(0 -13.500)">${P.bloom(c, 0.95)}</g>`,
  z: (k = 1) => line('M-3-3.300H3L-3 3.300H3', '#8c93c4', 1.7 / k, `transform="scale(${k})"`),
  note: (c = '#8a6fd0') =>
    `<g fill="${c}"><ellipse cx="-2.200" cy="3.200" rx="2.500" ry="1.900" transform="rotate(-18 -2.200 3.200)"/><path d="M-.9 3.200V-5.500C1-4.600 3.600-4 3.200-.6 2.600-2.200 1.300-2.500 .2-2.700V3.200Z"/></g>`,
  spark: (c = GOLD) => line('M0-6V-9.500M4.600-4L7.200-6.400M-4.600-4L-7.200-6.400M6-.2H9.200M-6-.2H-9.200', c, 1.7),
  tea: () =>
    `${el_(0, 3.6, 5.4, 1.5, '#fff', 'stroke="#d8cfc0" stroke-width=".700"')}<path d="M-3.300-5.500C-3.100-3-2-2.400-2.100-1-2.200.6-3 1-2.700 2.400-2.400 3.600 2.400 3.600 2.700 2.400 3 1 2.200.6 2.100-1 2-2.400 3.100-3 3.300-5.500Z" fill="#c8622f" opacity=".92"/><path d="M-3.300-5.500H3.300L3.100-4.200H-3.100Z" fill="#f4dfc8"/>${line('M-3.400-5.700H3.400', '#e2b04a', 0.9)}`,
  steam: () => line('M0 0C-1.800-2 1.800-3.500 0-6', '#b9b3ac', 1.2),
  melon: () =>
    `<g><path d="M-8-4H8A8 8 0 0 1-8-4Z" fill="#4fa45c"/><path d="M-6.900-4H6.900A6.900 6.900 0 0 1-6.900-4Z" fill="#f7f3d8"/><path d="M-6-4H6A6 6 0 0 1-6-4Z" fill="#ef5f62"/>${[[-3, -2.3], [0, -1.2], [3, -2.3]]
      .map(([x, y]) => el_(x, y, 0.55, 0.85, '#4b2a2a'))
      .join('')}</g>`,
  cookie: () =>
    `<circle r="6.200" fill="#d9a05b"/><circle r="5.200" fill="#e6b36f"/>${[[-2, -2.4], [2, -1.2], [-1.2, 2], [2.4, 2.4]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.050" fill="#6b4029"/>`)
      .join('')}`,
  half: (m) =>
    `<g><path d="M0-6.200A6.200 6.200 0 0 ${m < 0 ? 0 : 1} 0 6.200L${m * 1.1} 3.600 ${-m * 0.3} 1.400 ${m * 1.2}-1.400 ${-m * 0.1}-3.600Z" fill="#e0aa64"/>${[[2.6, -2.2], [3.2, 2]]
      .map(([x, y]) => `<circle cx="${m * x}" cy="${y}" r="1.050" fill="#6b4029"/>`)
      .join('')}</g>`,
  book: (c = '#c4574f') =>
    `<path d="M0 1.200C-4-1.200-9-1.400-12.500 0V-10C-9-11.400-4-11.200 0-8.800 4-11.200 9-11.400 12.500-10V0C9-1.400 4-1.200 0 1.200Z" fill="${c}"/><path d="M0-8.800C-3.500-11.800-8-12.200-11.500-11.200L-11.500-9.800C-8-10.800-3.800-10.400 0-7.800 3.800-10.400 8-10.800 11.500-9.800V-11.200C8-12.200 3.500-11.800 0-8.800Z" fill="#fffaf0" stroke="#d9cdb8" stroke-width=".500"/>${line('M0-8V.8', '#00000030', 1)}<g transform="translate(6.300 -5)">${P.heart('#ffffff90', 0.55)}</g>`,
  brush: (c = RED) => `${line('M0 5L0-3', '#b98a52', 1.8)}${line('M0-3V-4.200', '#9aa0a8', 2.6)}<path d="M-1.700-4.600C-2-7-.6-8 0-9.600 .6-8 2-7 1.700-4.600Z" fill="${c}"/>`,
  drum: () =>
    `<path d="M-10.500-12V-2.500C-10.500 .8 10.500 .8 10.500-2.500V-12Z" fill="#e0685c"/>${line('M-10.300-10.500L-5-.9 0-9.400 5-.9 10.300-10.500', '#ffe2a8', 1.2)}${el_(0, -12, 10.5, 3.3, '#fff6e6', 'stroke="#f0c15f" stroke-width="1.300"')}`,
  stick: () => `${line('M0 3L0-7', '#a87748', 1.6)}<circle cy="-7.600" r="1.900" fill="#8a5d36"/>`,
  wand: () => `${line('M0 4V-4.500', LILAC, 1.6)}<circle cy="-8" r="3.500" fill="#dff1ff80" stroke="${LILAC}" stroke-width="1.500"/>`,
  bubble: (r) =>
    `<circle r="${r}" fill="#cfe9ff" fill-opacity=".38" stroke="#7fbdea" stroke-width=".900"/>${line(`M${-r * 0.55} ${-r * 0.2}A${r * 0.62} ${r * 0.62} 0 0 1 ${-r * 0.05} ${-r * 0.6}`, '#fff', 1.1)}`,
  seed: () =>
    `${line('M0 3.400V-.4M0-.4L-2.600-3M0-.4V-3.800M0-.4L2.600-3M0-.4L-3.400-1.300M0-.4L3.400-1.300', '#a9a397', 0.75)}<ellipse cy="3.600" rx=".700" ry="1.300" fill="#8a7a5f"/>`,
  puff: () => `<g>${petal(14, 0.5, 2.6, 3.6, '#c9c3b6')}${petal(14, 0.9, 0.9, 5.9, '#dad5ca', 8)}<circle r="1.700" fill="#a89a7c"/></g>`,
  can: () =>
    `<path d="M-5-5H4.500L5.300 5H-5.600Z" fill="#5fb3b0"/><path d="M4.600 1.500L11.500-4.600 12.800-3.200 5.200 4.400Z" fill="#4d9f9c"/>${line('M10.800-5.800L14-2.400', '#4d9f9c', 1.8)}${line('M-5-3.600C-11-4-11 4-5.500 3.600', '#4d9f9c', 1.7)}`,
  drop: () => '<path d="M0-2.600C1.600-.4 1.800.4 1.800 1.100A1.800 1.800 0 0 1-1.800 1.100C-1.800.4-1.600-.4 0-2.600Z" fill="#62b4ea"/>',
  pot: () => `<path d="M-6.500-8H6.500L5 0H-5Z" fill="#d97f55"/><path d="M-7.300-9.800H7.300V-6.800H-7.300Z" fill="#c76e46"/>`,
  ball: (r = 5, a = RED, b = '#fff3dc') =>
    `<circle r="${r}" fill="${a}"/><path d="M${-r * 0.96} ${-r * 0.28}Q0 ${r * 0.5} ${r * 0.96} ${-r * 0.28}L${r * 0.9} ${r * 0.42}Q0 ${r * 1.15} ${-r * 0.9} ${r * 0.42}Z" fill="${b}"/>`,
  kite: () => `<path d="M0-9L7 0 0 11-7 0Z" fill="${RED}"/><path d="M0-9L7 0H0ZM0 11L-7 0H0Z" fill="${GOLD}"/>`,
  plane: () =>
    '<path d="M10 0L-9-6.500-5-.3-9 4.500Z" fill="#ffd978" stroke="#ffd978" stroke-width=".800" stroke-linejoin="round"/><path d="M10 0L-5-.3-6.500 5.800-2.800 1.600Z" fill="#eda93a" stroke="#eda93a" stroke-width=".800" stroke-linejoin="round"/>',
  balloon: (c = RED) =>
    `${line('M0 0C2-5-2-10 0-16', '#9a938a', 0.9)}<path d="M0-16C-8-20-8.500-32 0-32S8-20 0-16Z" fill="${c}"/><path d="M-1.600-14.600L0-16.400 1.600-14.600Z" fill="${c}"/>${line('M-4-27.500C-3.600-29-2.600-29.700-1.400-30', '#ffffffb0', 1.3)}`,
  wing: (c, c2) =>
    `<ellipse cx="4.200" cy="-3" rx="4.300" ry="3.600" fill="${c}" transform="rotate(-28 4.200 -3)"/><ellipse cx="3.200" cy="2.600" rx="3" ry="2.600" fill="${c2}"/>`,
  feather: () => `<path d="M-8 2C-5-4 3-5.500 8-2.500 4 2.500-3 4-8 2Z" fill="#8fc6e8"/>${line('M-10 3C-4 1.200 2-.5 7-2.300', '#fff', 0.9)}`,
  box: () => `<path d="M-9-11.500H9V0H-9Z" fill="#6db2e2"/><path d="M-2-11.500H2V0H-2Z" fill="#ffe08a"/>`,
  lid: () =>
    `<path d="M-10.300-3.600H10.300V1H-10.300Z" fill="#559fd4"/><path d="M-2-3.600H2V1H-2Z" fill="#ffd05a"/><path d="M0-3.600C-7-4-6.500-10.500 0-4.400 6.500-10.500 7-4 0-3.600Z" fill="none" stroke="#ffd05a" stroke-width="1.900"/>`,
  crown: () =>
    `${line('M-10 1.400C-5 4.400 5 4.400 10 1.400', LEAF, 2)}${[[-9, 0.6, GOLD], [-4.6, 2.6, PINK], [0, 3.2, SKY], [4.6, 2.6, PINK], [9, 0.6, GOLD]]
      .map(([x, y, c]) => `<g transform="translate(${x} ${y})">${P.bloom(c, 0.52)}</g>`)
      .join('')}`,
  candle: () => `<path d="M-2.600-9H2.600V3H-2.600Z" fill="#fff3da" stroke="#e5d0a4" stroke-width=".700"/>${el_(0, 3.4, 5, 1.7, '#d9a544')}${line('M0-9V-10.800', '#5a463a', 0.9)}`,
  flame: () =>
    '<path d="M0-8C3-4.500 3.200-2.600 3.200-1.400A3.200 3.200 0 0 1-3.200-1.400C-3.200-2.600-3-4.500 0-8Z" fill="#f9a63a"/><path d="M0-4.500C1.500-2.800 1.700-1.800 1.700-1A1.700 1.700 0 0 1-1.700-1C-1.700-1.800-1.500-2.800 0-4.500Z" fill="#ffe79a"/>',
  glow: (r) => `<circle r="${r}" fill="url(#friends-glow)"/>`,
  cap: () =>
    '<path d="M-11-14.500C-9-22-3-26 3-26 9-26 15-21 16-13 12-17 9-18 7.500-18 9-16.500 10-15.500 10.800-14.300 5-17.500-5-17.500-11-14.500Z" fill="#7f8fd8"/><circle cx="16" cy="-12" r="2.700" fill="#fff" stroke="#cfd4f0" stroke-width=".600"/><path d="M-11.800-12.800C-6-17-5-17 0-17.200 5-17 6-17 11.800-12.800L11-16C5-20-5-20-11-16Z" fill="#fff" stroke="#cfd4f0" stroke-width=".600"/>',
  blanket: (w) =>
    `<path d="M${-w}-9C${-w * 0.5}-13.500 ${w * 0.5}-13.500 ${w}-9L${w + 2.5} .3H${-w - 2.5}Z" fill="#f0a6ae"/>${Array.from({ length: Math.round(w / 5) }, (_, i) => `<circle cx="${-w + 5 + i * 10}" cy="${-5 - (i % 2) * 2.5}" r="1.300" fill="#fff" opacity=".85"/>`).join('')}`,
  dots: () => [-4, 0, 4].map((x) => `<circle cx="${x}" r="1.300" fill="#9a93a8"/>`).join(''),
  crumb: () => '<circle r="1" fill="#d9a05b"/>',
};
P.star = (c = '#f8c846', r = 1) =>
  `<path transform="scale(${r})" d="M0-6.500L1.900-2.300 6.300-1.900 3 1.100 4 5.400 0 3.100-4 5.400-3 1.100-6.300-1.900-1.900-2.300Z" fill="${c}" stroke="${c}" stroke-width="1.600" stroke-linejoin="round"/>`;
