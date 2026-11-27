// Friday 27 November 2026 in one picture — a make.fun news-image entry.
// The program below paints the day's world news as a 1024x1024 front page and
// saves it to entry.png. It needs nothing but the Node 22 standard library:
// no network, no fonts on disk, no files besides this one. A hand-rolled PNG
// writer keeps repeated runs byte-identical.

import fs from 'node:fs';
import zlib from 'node:zlib';

// The day, as the wires reported it on 27 November 2026: a lead, two features
// and thirty-six short items on six desks — 39 stories in total.
const lead = {
  kicker: 'NORTH KOREA  |  PYONGYANG',
  title: 'KIM JONG UN VOWS TO EXPAND NUCLEAR ARSENAL',
  deck: 'Kim Jong Un tours nuclear plants and orders more warheads and wider deployment of tactical nuclear arms, days after Donald Trump renewed outreach to Pyongyang.',
  tint: [92, 32, 92] as const,
};

const features = [
  {
    kicker: 'EUROPE  |  BRUSSELS',
    title: 'EU LEADERS PUSH FOR $1.7TN BUDGET DEAL AND UKRAINE AID',
    deck: "Leaders meet in Brussels aiming to agree the bloc's long-term budget and fresh support for Ukraine by December, as Poland presses for unity.",
    tint: [30, 80, 160] as const,
  },
  {
    kicker: 'GAZA  |  MIDDLE EAST',
    title: 'ISRAELI STRIKES KILL SEVEN IN GAZA, INCLUDING MINISTER',
    deck: 'Israeli strikes and gunfire kill seven Palestinians in Gaza City, including a deputy education minister, as Israel warns of an operation that could displace a million people.',
    tint: [176, 32, 32] as const,
  },
];

const desk = [
  // War and conflict
  ['WAR', [176, 32, 32], 'US authorises $622m sale of F-16 equipment to Ukraine'],
  ['WAR', [176, 32, 32], 'Russia says Su-34 jet base hit in Volgograd region'],
  ['WAR', [176, 32, 32], 'Ukrainian drones strike power plant in Nevinnomyssk'],
  ['WAR', [176, 32, 32], 'Kremlin agrees Europeans can join December talks'],
  ['WAR', [176, 32, 32], 'Houthis claim strikes on Saudi port of Jizan'],
  ['WAR', [176, 32, 32], 'Iran drone attack on Kuwait steel plant kills two Italians'],
  // Politics and diplomacy
  ['POLITICS', [30, 80, 160], 'Trump defends tariffs as a weapon to preserve US power'],
  ['POLITICS', [30, 80, 160], 'Trump floats 17% tariff on India; Brazil condemns plan'],
  ['POLITICS', [30, 80, 160], 'Vietnam races to seal US trade deal after new tariffs'],
  ['POLITICS', [30, 80, 160], 'Myanmar rejects parts of UN genocide ruling as improper'],
  ['POLITICS', [30, 80, 160], 'Iraq jails eight French nationals for life over ISIS links'],
  ['POLITICS', [30, 80, 160], 'Final New Zealand results confirm parliament make-up'],
  // Markets and money
  ['MARKETS', [168, 128, 18], 'Global stocks rally into Black Friday; Wall St set to gain'],
  ['MARKETS', [168, 128, 18], 'Nvidia swings from 9% down to a gain as Huang returns'],
  ['MARKETS', [168, 128, 18], 'Anthropic shares jump 12% after record IPO last week'],
  ['MARKETS', [168, 128, 18], 'Tokyo core inflation accelerates in November'],
  ['MARKETS', [168, 128, 18], 'OPEC allies face tough calls as oil surplus builds'],
  ['MARKETS', [168, 128, 18], 'ECB saw need for another rate hike unless inflation eased'],
  // Disaster and society
  ['DISASTER', [138, 88, 28], 'Cairo fuel truck fire kills more than 30 on highway'],
  ['DISASTER', [138, 88, 28], '14 dead, 12 missing in flooding at Indonesia gold mine'],
  ['DISASTER', [138, 88, 28], 'Hong Kong marks first anniversary of deadly tower fire'],
  ['DISASTER', [138, 88, 28], 'Blast at Thai oil refinery injures seven, four seriously'],
  ['DISASTER', [138, 88, 28], 'London Tube drivers start first of eight strike days'],
  ['DISASTER', [138, 88, 28], 'Sudanese return to Khartoum to find homes in ruins'],
  // Technology
  ['TECH', [0, 118, 168], 'US closes loophole letting China reach Nvidia AI chips'],
  ['TECH', [0, 118, 168], 'DOJ inquiry into Jensen Huang opened before his return'],
  ['TECH', [0, 118, 168], 'Samsung and SK Hynix adopt China YMTC memory chips'],
  ['TECH', [0, 118, 168], 'Huawei under scrutiny after US conviction over Iran ties'],
  ['TECH', [0, 118, 168], 'Musk to donate another SpaceX share to US kids each year'],
  ['TECH', [0, 118, 168], 'French cyber chief warns of unprecedented cyber threat'],
  // Culture and daily life
  ['CULTURE', [148, 58, 88], "Macy's parade postponed by weather, first time in 100 years"],
  ['CULTURE', [148, 58, 88], "Two held over burglary at William and Kate's country home"],
  ['CULTURE', [148, 58, 88], 'Jolie and Pitt settle French winery lawsuit'],
  ['CULTURE', [148, 58, 88], 'US winter weather threatens Thanksgiving travel'],
  ['CULTURE', [148, 58, 88], 'Samay Raina sets YouTube first with million-strong audience'],
  ['CULTURE', [148, 58, 88], 'Trump thanks Uzbekistan for cultural gifts to America'],
] as const;

const figures = [
  ['30+', 'killed in Cairo fuel-truck fire'],
  ['$622m', 'F-16 equipment sale to Ukraine approved'],
  ['$1.7tn', 'EU budget leaders aim to agree by December'],
  ['100 yrs', 'first Macy parade postponement in a century'],
] as const;

// Letterforms, four to a line: seven rows of five cells each, '#' inked.
// A tiny hand-set face so the page needs no font file.
const face: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'], G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'], J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'], K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'], O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'], S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'], W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'], X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'], a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'], b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'],
  c: ['.....', '.....', '.###.', '#....', '#....', '#...#', '.###.'], d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####'], e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'], f: ['.##..', '#..#.', '#...#', '#####', '#....', '#....', '#....'],
  g: ['.....', '.....', '.####', '#...#', '#...#', '.####', '....#'], h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#'], i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'], j: ['...#.', '.....', '..##.', '...#.', '...#.', '#..#.', '.##..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'], l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'], m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'], n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'], p: ['.....', '.....', '####.', '#...#', '#...#', '####.', '#....'], q: ['.....', '.....', '.####', '#...#', '#...#', '.####', '....#'], r: ['.....', '.....', '#.##.', '##..#', '#....', '#....', '#....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'], t: ['.#...', '.#...', '#####', '.#...', '.#...', '.#..#', '..##.'], u: ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#'], v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  w: ['.....', '.....', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'], x: ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#'], y: ['.....', '.....', '#...#', '#...#', '.####', '....#', '.###.'], z: ['.....', '.....', '#####', '...#.', '..#..', '.#...', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'], '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'], '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'], '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'], ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'], '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'], ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'], ';': ['.....', '.##..', '.##..', '.....', '.##..', '..#..', '.#...'], '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'], "'": ['..#..', '..#..', '...#.', '.....', '.....', '.....', '.....'], '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'], '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '...#.', '...#.', '...#.', '..#..', '...#.'], ')': ['.#...', '..#..', '.#...', '.#...', '.#...', '..#..', '.#...'], '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'], '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '&': ['.##..', '#..#.', '#.#..', '..#..', '#.#.#', '#..#.', '.##.#'], '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'], '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'], $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'], '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'], '@': ['.###.', '#...#', '#.###', '#.#.#', '#.##.', '#....', '.###.'], '<': ['...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'], _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'], '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.'], ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.'],
  '|': ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
};

// A sheet of pixels and the verbs that paint on it, built by a factory so no
// class syntax is needed anywhere in this file.
function makeSheet() {
  const SIDE = 1024;
  const buf = new Uint8Array(SIDE * SIDE * 3);
  const base: [number, number, number] = [248, 243, 233];
  let p = 0;
  while (p < SIDE * SIDE) {
    buf[p * 3] = base[0];
    buf[p * 3 + 1] = base[1];
    buf[p * 3 + 2] = base[2];
    p++;
  }
  type Triple = readonly [number, number, number];
  const put = (x: number, y: number, c: Triple): void => {
    if (x < 0 || y < 0 || x >= SIDE || y >= SIDE) return;
    const at = (y * SIDE + x) * 3;
    buf[at] = c[0];
    buf[at + 1] = c[1];
    buf[at + 2] = c[2];
  };
  const fill = (x: number, y: number, w: number, h: number, c: Triple): void => {
    let yy = y;
    while (yy < y + h) {
      let xx = x;
      while (xx < x + w) {
        put(xx, yy, c);
        xx++;
      }
      yy++;
    }
  };
  const glyph = (ch: string, x: number, y: number, s: number, c: Triple): number => {
    const rows = face[ch] ?? face['?'];
    rows.forEach((row, r) => {
      [...row].forEach((cell, col) => {
        if (cell !== '#') return;
        let dy = 0;
        while (dy < s) {
          let dx = 0;
          while (dx < s) {
            put(x + col * s + dx, y + r * s + dy, c);
            dx++;
          }
          dy++;
        }
      });
    });
    return 6 * s;
  };
  const widthOf = (text: string, s: number): number => text.length * 6 * s - s;
  const draw = (x: number, y: number, text: string, s: number, c: Triple): number => {
    let pen = x;
    for (const ch of text) pen += glyph(ch, pen, y, s, c);
    return pen;
  };
  const centred = (cx: number, y: number, text: string, s: number, c: Triple): void => {
    draw(cx - Math.floor(widthOf(text, s) / 2), y, text, s, c);
  };
  const wrap = (text: string, s: number, maxW: number): string[] => {
    const lines: string[] = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const trial = cur ? cur + ' ' + word : word;
      if (widthOf(trial, s) <= maxW || cur === '') cur = trial;
      else {
        lines.push(cur);
        cur = word;
      }
    }
    if (cur !== '') lines.push(cur);
    return lines;
  };
  const block = (x: number, y: number, text: string, s: number, maxW: number, c: Triple, cap = 99): number => {
    const rows = wrap(text, s, maxW).slice(0, cap);
    rows.forEach((row, i) => draw(x, y + i * (7 * s + 3), row, s, c));
    return y + rows.length * (7 * s + 3);
  };
  return { buf, fill, draw, centred, block, widthOf };
}

// CRC32 one bit at a time — no table, nothing to share with any other file.
function crc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (const b of bytes) {
    crc ^= b;
    let k = 0;
    while (k < 8) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
      k++;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function frame(kind: string, payload: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(payload.length, 0);
  const body = Buffer.concat([Buffer.from(kind, 'ascii'), payload]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, sum]);
}

function toPNG(sheet: ReturnType<typeof makeSheet>): Buffer {
  const SIDE = 1024;
  const raw = Buffer.alloc(SIDE * (1 + SIDE * 3));
  let y = 0;
  while (y < SIDE) {
    raw[y * (1 + SIDE * 3)] = 0;
    raw.set(sheet.buf.subarray(y * SIDE * 3, (y + 1) * SIDE * 3), y * (1 + SIDE * 3) + 1);
    y++;
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIDE, 0);
  ihdr.writeUInt32BE(SIDE, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    frame('IHDR', ihdr),
    frame('IDAT', zlib.deflateSync(raw, { level: 9 })),
    frame('IEND', Buffer.alloc(0)),
  ]);
}

// The front page itself: nameplate, lead, features, desk grid, figures, source.
function paint(): Buffer {
  const sheet = makeSheet();
  const ink: [number, number, number] = [24, 24, 28];
  const deep: [number, number, number] = [16, 30, 58];
  const gilt: [number, number, number] = [196, 158, 36];
  const soft: [number, number, number] = [92, 90, 82];
  const hair: [number, number, number] = [202, 194, 176];
  const pale: [number, number, number] = [247, 242, 232];
  const dim: [number, number, number] = [202, 206, 222];
  const snow: [number, number, number] = [255, 255, 255];
  const edge = 24;
  const span = 1024 - edge * 2;

  sheet.fill(0, 0, 1024, 100, deep);
  sheet.fill(0, 100, 1024, 3, gilt);
  sheet.centred(512, 18, 'THE WORLD IN ONE DAY', 4, pale);
  sheet.centred(512, 54, 'FRIDAY  -  27 NOVEMBER 2026', 2, gilt);
  sheet.centred(512, 78, '39 stories from every region and desk, in one picture', 1, dim);

  let y = 116;
  sheet.fill(edge, y, span, 4, lead.tint);
  sheet.draw(edge, y + 13, lead.kicker, 1, lead.tint);
  y += 32;
  y = sheet.block(edge, y, lead.title, 3, span, ink, 2);
  y += 5;
  y = sheet.block(edge, y, lead.deck, 2, span, soft, 3);
  y += 9;
  sheet.fill(edge, y, span, 2, hair);
  y += 11;

  const half = Math.floor((span - 24) / 2);
  const top = y;
  let deepest = top;
  for (const [i, story] of features.entries()) {
    const x = edge + i * (half + 24);
    sheet.fill(x, top, half, 3, story.tint);
    sheet.draw(x, top + 9, story.kicker, 1, story.tint);
    let yy = sheet.block(x, top + 26, story.title, 2, half, ink, 3);
    yy += 2;
    yy = sheet.block(x, yy, story.deck, 1, half, soft, 4);
    if (yy > deepest) deepest = yy;
  }
  y = deepest + 11;
  sheet.fill(edge, y, span, 2, hair);
  y += 11;

  const cell = Math.floor((span - 2 * 20) / 3);
  const step = 44;
  for (const [i, item] of desk.entries()) {
    const [tag, tint, title] = item;
    const x = edge + (i % 3) * (cell + 20);
    const gy = y + Math.floor(i / 3) * step;
    const chip = sheet.widthOf(tag, 1) + 10;
    sheet.fill(x, gy, chip, 11, tint as [number, number, number]);
    sheet.draw(x + 5, gy + 2, tag, 1, snow);
    sheet.block(x, gy + 15, title, 1, cell, ink, 2);
  }
  y += 12 * step + 7;

  const strip = 46;
  sheet.fill(edge, y, span, strip, deep);
  const fourth = Math.floor(span / 4);
  for (const [i, pair] of figures.entries()) {
    const [big, small] = pair;
    const x = edge + i * fourth + 12;
    sheet.draw(x, y + 6, big, 2, gilt);
    sheet.block(x, y + 25, small, 1, fourth - 24, [222, 226, 234], 2);
  }
  y += strip + 7;

  sheet.fill(edge, y, span, 2, hair);
  sheet.centred(512, y + 9, 'Sources: Reuters, AP, BBC, MarketWatch and other wires  -  All events first reported 27 November 2026', 1, soft);
  sheet.centred(512, y + 24, 'THE WORLD IN ONE DAY  -  make.fun news-image-20261127', 1, soft);
  return toPNG(sheet);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
fs.mkdirSync(outDir, { recursive: true });
const png = paint();
fs.writeFileSync(outDir + '/entry.png', png);
console.log(`wrote entry.png: ${png.length} bytes, 1024x1024`);
