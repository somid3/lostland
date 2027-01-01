/**
 * The friends on Daily: twelve animals on one jointed body, so every one of
 * them can play every scene. Feet stand at 0,0 and y is negative going up.
 * Each joint is a pair of groups: the outer one places it, the inner one
 * (named by data-j) turns, moves or stretches about its own 0,0.
 * Plain ESM: the page and scripts/deal-daily-friends.mjs share it.
 */
export const INK = '#3a2a24';
export const J = (name, x, y, inner) => `<g transform="translate(${x} ${y})"><g data-j="${name}">${inner}</g></g>`;
export const both = (f) => f(-1) + f(1);
export const el_ = (x, y, rx, ry, fill, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;
export const line = (d, c, w = 1, more = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;

/* faces: eyes and mouths are all drawn, and the activity shows the one it needs */
const eyes = (
  x,
  y,
  r = 1.95,
) => `<g data-j="eyes"><g data-j="eo">${both((m) => `<circle cx="${m * x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${m * x + 0.7}" cy="${y - 0.8}" r="${r * 0.36}" fill="#fff"/>`)}</g>
  <g data-j="ew">${both((m) => `<circle cx="${m * x}" cy="${y}" r="${r * 1.45}" fill="${INK}"/><circle cx="${m * x + 0.8}" cy="${y - 1}" r="${r * 0.6}" fill="#fff"/><circle cx="${m * x - 0.9}" cy="${y + 1}" r="${r * 0.28}" fill="#fff"/>`)}</g>
  <g data-j="ec">${both((m) => line(`M${m * x - 2.4} ${y}q2.400 2.400 4.800 0`, INK, 1.25))}</g>
  <g data-j="eh">${both((m) => line(`M${m * x - 2.4} ${y + 0.9}q2.400-3.400 4.800 0`, INK, 1.4))}</g></g>`;
const cheeks = (x, y, c = '#f2788a', o = 0.5) => both((m) => el_(m * x, y, 2.5, 1.6, c, `opacity="${o}"`));
const maw = (x, y, rx, ry) => `${el_(x, y, rx, ry, '#7c323e')}${el_(x, y + ry * 0.45, rx * 0.66, ry * 0.45, '#f08a94')}`;
const mouths = (smile, open, oh) => `<g data-j="ms">${smile}</g><g data-j="mo">${open}</g><g data-j="mw">${oh}</g>`;
const snout = (y, nose, w = 1.9) =>
  mouths(line(`M-2.700 ${y + 2}Q-1.350 ${y + 3.9} 0 ${y + 2} 1.350 ${y + 3.9} 2.700 ${y + 2}`, INK, 1.05), maw(0, y + 3.9, 2.5, 2.4), maw(0, y + 4.4, 2.9, 3.5)) +
  `<path d="M${-w} ${y - 0.9}Q0 ${y - 1.7} ${w} ${y - 0.9} ${w * 0.8} ${y + 1.1} 0 ${y + 1.3} ${-w * 0.8} ${y + 1.1} ${-w} ${y - 0.9}Z" fill="${nose}"/>`;
const beak = (y, c, c2, w = 2.6, h = 3.6) =>
  mouths(
    `<path d="M${-w} ${y}Q0 ${y - 1.8} ${w} ${y}L0 ${y + h}Z" fill="${c}"/>`,
    `<path d="M${-w} ${y + 0.6}L0 ${y + h + 2.6} ${w} ${y + 0.6}Z" fill="${c2}"/>${el_(0, y + 1.5, w * 0.72, 1.7, '#7c323e')}<path d="M${-w} ${y - 0.4}Q0 ${y - 3.4} ${w} ${y - 0.4}L0 ${y + 1.3}Z" fill="${c}"/>`,
    `<path d="M${-w} ${y + 1}L0 ${y + h + 4} ${w} ${y + 1}Z" fill="${c2}"/>${el_(0, y + 2, w * 0.78, 2.5, '#7c323e')}<path d="M${-w} ${y - 0.8}Q0 ${y - 4.2} ${w} ${y - 0.8}L0 ${y + 0.6}Z" fill="${c}"/>`,
  );

const spikes = (cx, cy, rx, ry, n, out, from, to, c) => {
  let d = '';
  for (let i = 0; i <= n * 2; i++) {
    const a = ((from + ((to - from) * i) / (n * 2)) * Math.PI) / 180,
      k = i % 2 ? out : 1;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  }
  return `<path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="1" stroke-linejoin="round"/>`;
};
const ear = (m, x, y, inner) => J(m < 0 ? 'earL' : 'earR', m * x, y, m < 0 ? inner : `<g transform="scale(-1 1)">${inner}</g>`);

export const KINDS = {
  cat: {
    name: 'cat',
    s: 0.98,
    c: '#f3ae66',
    paw: '#fff1dc',
    belly: '#fff1dc',
    tail: line('M0 0C8 1 12-4 9-10 8-13 10-15 12-15', '#f3ae66', 4.4) + line('M9.300-13.500C9.600-14.700 10.700-15 12-15', '#fff1dc', 4.4),
    tailAt: [7, -5],
    ears: (m) =>
      ear(
        m,
        8,
        -18,
        '<path d="M-2.600 3L-1.800-7.200 5-1.500Z" fill="#f3ae66" stroke="#f3ae66" stroke-width="2.600" stroke-linejoin="round"/><path d="M-1.600 .6L-1.100-4.700 2.800-1.600Z" fill="#f7a8a0"/>',
      ),
    marks: line('M0-21.500V-17.500M-3.600-20.900L-2.900-18M3.600-20.900L2.900-18', '#dd8d3f', 1.7) + el_(0, -5.4, 5.4, 3.9, '#fff1dc'),
    face:
      eyes(5.3, -10.6) +
      cheeks(8.9, -6.2) +
      snout(-7.2, '#e8788a', 1.5) +
      line('M-9-7.500L-14.500-8.600M-9-5.400L-14.300-4.700M9-7.500L14.500-8.600M9-5.400L14.300-4.700', '#c98a52', 0.7),
  },
  elephant: {
    name: 'elephant',
    s: 1.07,
    wide: 4,
    c: '#a9bfe2',
    paw: '#c4d4ee',
    belly: '#c4d4ee',
    tail: line('M0 0C5 0 6-4 9-3', '#8fa8d2', 1.8),
    tailAt: [9, -8],
    ears: (m) => ear(m, 10.5, -12, `${el_(-5, 1, 7.2, 9.2, '#98b0d8')}${el_(-4.7, 1.6, 4.6, 6.2, '#f0b9c4')}`),
    marks: '',
    face:
      eyes(6, -11.4) +
      cheeks(9, -6) +
      mouths(
        line('M-4.600-2.600Q-3 -1 -1.400-2', INK, 1.05) +
          line('M0-7.300C.200-2 .8 2 4.600 2.800', '#93acd7', 5.6) +
          line('M-1.700-4.200L2-4.500M-1.200-1.600L2.500-2.300', '#7f9aca', 0.8),
        maw(0, -2.6, 3, 2.8) + line('M0-7.600C.500-6 6-4.600 8.600-8.600 10-11 9-13.500 11-15', '#93acd7', 4.8),
        maw(0, -2.2, 3.4, 3.8) + line('M0-7.600C.500-6 6-4.600 8.600-8.600 10-11 9-13.500 11-15', '#93acd7', 4.8),
      ),
  },
  mouse: {
    name: 'mouse',
    s: 0.84,
    c: '#cdb5a4',
    paw: '#f6c9c4',
    belly: '#f4e8dd',
    tail: line('M0 0C9 2 12-4 9-8 7-11 10-14 14-13', '#eaa9a4', 1.7),
    tailAt: [7, -3],
    ears: (m) => ear(m, 9.5, -18.5, `${el_(-1, -2.5, 7.2, 7.2, '#cdb5a4')}${el_(-0.8, -2, 4.7, 4.7, '#f3b6b2')}`),
    marks: el_(0, -5.2, 5, 3.6, '#f4e8dd'),
    face: eyes(5, -10.4) + cheeks(8.6, -6) + snout(-7.4, '#e8788a', 1.6) + line('M-8.500-6.500L-13-7.200M8.500-6.500L13-7.200', '#a98e7c', 0.7),
  },
  bear: {
    name: 'bear',
    s: 1.08,
    c: '#b98358',
    paw: '#a46f47',
    belly: '#e6c49c',
    tail: '',
    tailAt: [0, 0],
    ears: (m) => ear(m, 9, -18.6, `${el_(-0.8, -1.4, 4.8, 4.8, '#b98358')}${el_(-0.6, -1, 2.7, 2.7, '#e6b48f')}`),
    marks: el_(0, -5.4, 6, 4.7, '#f0d6b4'),
    face: eyes(5.4, -11) + cheeks(9.2, -6.4) + snout(-7.4, '#4b332a', 2.1),
  },
  rabbit: {
    name: 'rabbit',
    s: 0.94,
    c: '#e4d2bf',
    paw: '#fbf4ec',
    belly: '#fbf4ec',
    tail: el_(0, 0, 4, 3.8, '#fff'),
    tailAt: [9.5, -6],
    ears: (m) => ear(m, 5, -19, `<g transform="rotate(-9)">${el_(0, -8, 3.7, 10.5, '#e4d2bf')}${el_(0, -7.4, 1.9, 7.6, '#f5b9bb')}</g>`),
    marks: el_(0, -5, 4.8, 3.5, '#fbf4ec'),
    face: eyes(5.2, -10.6) + cheeks(8.8, -6) + snout(-7.2, '#e8788a', 1.4),
  },
  hedgehog: {
    name: 'hedgehog',
    s: 0.88,
    c: '#f1d3ac',
    paw: '#e3b98c',
    belly: '#fbe9cf',
    tail: '',
    tailAt: [0, 0],
    behind: spikes(0, -12, 13, 13, 13, 1.16, 150, 390, '#8b6448'),
    headBehind: spikes(0, -11, 14, 13.4, 15, 1.17, 155, 385, '#8b6448'),
    ears: (m) => ear(m, 9, -16, `${el_(0, -1, 3.1, 3.1, '#e3b98c')}`),
    skull: '<path d="M-11.500-9C-12-15-7-19.500-3.500-17.500-1.500-16 1.500-16 3.500-17.500 7-19.500 12-15 11.500-9 11-2.500 6 1 0 1-6 1-11-2.500-11.500-9Z" fill="#f1d3ac"/>',
    marks: '',
    face: eyes(5, -9.6) + cheeks(8.2, -5) + snout(-6.4, '#4b332a', 2),
  },
  fox: {
    name: 'fox',
    s: 1,
    c: '#ee8c4c',
    paw: '#5d4038',
    belly: '#fff3e4',
    tail: '<path d="M0 0C8 3 17-1 16-10 15.500-15 12-17 10-18 11-13 8-11 4-8Z" fill="#ee8c4c"/><path d="M16-10C15.500-15 12-17 10-18 10.800-14.500 9.500-12.500 7.500-11 10-9 13-9 16-10Z" fill="#fff3e4"/>',
    tailAt: [6, -4],
    ears: (m) =>
      ear(
        m,
        8.4,
        -17.6,
        '<path d="M-2.400 3.400L-1.600-9 5.400-1.600Z" fill="#ee8c4c" stroke="#ee8c4c" stroke-width="2" stroke-linejoin="round"/><path d="M-1.800-6L-1.600-9 .5-6.700Z" fill="#5d4038" stroke="#5d4038" stroke-width="2" stroke-linejoin="round"/>',
      ),
    marks: '<path d="M-12.800-8.500C-9-9.500-3.500-8.500 0-5 3.500-8.500 9-9.500 12.800-8.500 12.300-2 7 2 0 2-7 2-12.300-2-12.800-8.500Z" fill="#fff3e4"/>',
    face: eyes(5.4, -11) + cheeks(9, -5.6) + snout(-6.2, '#4b332a', 1.9),
  },
  panda: {
    name: 'panda',
    s: 1.05,
    c: '#f2efe9',
    paw: '#57525c',
    limb: '#57525c',
    belly: '#fbfaf7',
    edge: '#dcd7cd',
    tail: '',
    tailAt: [0, 0],
    ears: (m) => ear(m, 9.2, -18.8, el_(-0.8, -1.2, 4.9, 4.9, '#57525c')),
    marks: both((m) => `<ellipse cx="${m * 5.6}" cy="-10" rx="3.900" ry="4.500" fill="#57525c" transform="rotate(${m * 24} ${m * 5.6} -10)"/>`),
    light: 1,
    face: eyes(5.3, -10.6).replaceAll(INK, '#1d1a20') + cheeks(9.4, -5.4) + snout(-6.8, '#3a3338', 1.9),
  },
  robin: {
    name: 'robin',
    bird: 1,
    s: 0.9,
    c: '#9c6f4a',
    belly: '#fff2df',
    wing: '#845a3b',
    leg: '#a8693b',
    tail: '<path d="M-3 0L-4.500 6 0 5 4.500 6 3 0Z" fill="#7a5236"/>',
    tailAt: [0, -5],
    marks: '<path d="M-10.500-9C-10-14-5-15.500 0-13 5-15.500 10-14 10.500-9 11-3 6.500 2.600 0 2.600-6.500 2.600-11-3-10.500-9Z" fill="#ef7f45"/>',
    bib: el_(0, -17.5, 8.6, 5.4, '#ef7f45'),
    face: eyes(5, -8.8) + cheeks(8, -5, '#d9482f', 0.35) + beak(-6.4, '#5b4a3f', '#48392f', 2.1, 3),
  },
  bluetit: {
    name: 'blue tit',
    bird: 1,
    s: 0.89,
    c: '#f7d862',
    belly: '#fdeb9d',
    wing: '#5d93d6',
    leg: '#6c7c99',
    head: '#fdfbf4',
    tail: '<path d="M-3 0L-4.500 6 0 5 4.500 6 3 0Z" fill="#4c7fc0"/>',
    tailAt: [0, -5],
    marks:
      '<path d="M-10.800-12C-9.500-17.500-5-19.700 0-19.700S9.500-17.500 10.800-12C7-14.500 3-15 0-15S-7-14.500-10.800-12Z" fill="#5d93d6"/>' +
      line('M-11.300-8.600H-7.500M7.500-8.600H11.300', '#3f5f92', 1.9) +
      el_(0, 1.2, 4.5, 2, '#3f5f92'),
    face: eyes(5, -8.8) + cheeks(8, -4.8) + beak(-6.6, '#4a5570', '#39425a', 1.9, 2.7),
  },
  hoopoe: {
    name: 'hoopoe',
    bird: 1,
    s: 0.94,
    c: '#f0b27e',
    belly: '#fbe3c8',
    wing: '#4a4148',
    leg: '#8a7467',
    wingMore: line('M-4.400 2.500H4.400M-3.800 6.500H3.800M-2.400 10.300H2.400', '#fff6e8', 1.9),
    tail: '<path d="M-3 0L-4.500 7 0 6 4.500 7 3 0Z" fill="#4a4148"/>',
    tailAt: [0, -5],
    crest: [-44, -24, -6, 12, 30]
      .map(
        (r) =>
          `<g transform="rotate(${r} 0 -14)"><path d="M0-15C-2.600-20-2.200-26 0-29 2.200-26 2.600-20 0-15Z" fill="#ee9f62"/><path d="M-1.700-25.400C-1.300-27 -.700-28 0-29 .700-28 1.300-27 1.700-25.400Z" fill="#3b3238"/></g>`,
      )
      .join(''),
    marks: '',
    face: eyes(5, -8.8) + cheeks(8, -5) + beak(-6.6, '#5b4a46', '#48392f', 1.7, 7),
  },
  duckling: {
    name: 'duckling',
    bird: 1,
    s: 0.9,
    c: '#f9d75f',
    belly: '#fdeaa0',
    wing: '#efc23f',
    leg: '#f08a2c',
    tail: el_(0, 1, 4, 3, '#efc23f'),
    tailAt: [0, -6],
    crest: line('M0-19C-1-22-3-22.500-4-22M.500-19C1-22.500 2.500-23.500 4-23', '#efc23f', 1.6),
    marks: '',
    face:
      eyes(5.1, -9.6) +
      cheeks(8.4, -5.4) +
      mouths(
        `<path d="M-4.600-5.800C-3-8 3-8 4.600-5.800 5.200-3.800 2.500-2.600 0-2.600S-5.200-3.800-4.600-5.800Z" fill="#f4933a"/>${line('M-3.400-4.900Q0-3.500 3.400-4.900', '#c96a1c', 0.8)}`,
        `${el_(0, -2.6, 3.6, 2.8, '#e07f28')}${el_(0, -3.2, 2.9, 1.9, '#7c323e')}<path d="M-4.600-6.400C-3-9 3-9 4.600-6.400 4-4.600 2-4.500 0-4.500S-4-4.600-4.600-6.400Z" fill="#f4933a"/>`,
        `${el_(0, -2, 3.7, 3.6, '#e07f28')}${el_(0, -2.8, 3, 2.7, '#7c323e')}<path d="M-4.600-7C-3-9.600 3-9.600 4.600-7 4-5.200 2-5.200 0-5.200S-4-5.200-4.600-7Z" fill="#f4933a"/>`,
      ),
  },
};

/* one animal as markup. Shoulders are 8.5 out and 19 up; the neck is 20 up */
export const SHOULDER = 8.6,
  SHY = 19,
  REACH = 11.4;
export const draw = (kind) => {
  const k = KINDS[kind],
    B = k.bird,
    limb = k.limb || k.c,
    edge = k.edge ? `stroke="${k.edge}" stroke-width=".8"` : '';
  const arm = (m) =>
    J(
      m < 0 ? 'armL' : 'armR',
      m * (B ? 9.4 : SHOULDER),
      -(B ? 18 : SHY),
      (B
        ? `<path d="M-4.600-1C-5.300 6-3 12 0 14.200 3 12 5.300 6 4.600-1 3.400-4.600-3.400-4.600-4.600-1Z" fill="${k.wing}"/>${k.wingMore || ''}`
        : line('M0 0V8.600', limb, 6.2) + line('M0 8.400V8.800', k.paw, 6.2)) + `<g transform="translate(0 ${REACH})"><g data-j="${m < 0 ? 'handL' : 'handR'}"></g></g>`,
    );
  const leg = (m) =>
    J(
      m < 0 ? 'legL' : 'legR',
      m * (B ? 4 : 5.2),
      B ? -4 : -3.5,
      B ? line('M0 0V3.400M-2.400 4H2.600', k.leg, 1.7) : `${line('M0-2V0', limb, 7)}${el_(m * 0.7, 1.3, 4.5, 2.6, k.paw)}`,
    );
  const body = B ? el_(0, -13, 11.6, 11.2, k.c) + el_(0, -10.4, 8, 7.8, k.belly) + (k.bib || '') : el_(0, -12, 10.6, 11.4, k.c, edge) + el_(0, -10.2, 7, 8.2, k.belly);
  const skull = k.skull || (B ? el_(0, -8, 11.6, 11.2, k.head || k.c, k.head ? 'stroke="#d9d3c2" stroke-width=".700"' : '') : el_(0, -9.8, 13, 11.9, k.c, edge));
  const ears = k.ears ? both(k.ears) : '';
  return J(
    'walk',
    0,
    0,
    J(
      'hop',
      0,
      0,
      J(
        'torso',
        0,
        0,
        `${J('tail', ...k.tailAt, k.tail)}${k.behind || ''}${both(leg)}${body}<g data-j="chest"></g>${J(
          'head',
          0,
          -20,
          `${k.headBehind || ''}${ears}${J('crest', 0, 0, k.crest || '')}${skull}<g data-j="face">${k.marks}${k.face}</g><g data-j="hat"></g>`,
        )}<g data-j="lap"></g>${both(arm)}`,
      ),
    ),
  );
};
