// "The World in One Day" — Friday 27 November 2026, for news-image-20261127.
// A self-contained Node 22 program: it paints a 1024x1024 newspaper front page
// from the day's real news and saves it as entry.png. Standard library only,
// no network, no files read besides this one. The picture is encoded with a
// small hand-rolled PNG writer, so repeated runs emit identical bytes.

import fs from 'node:fs';
import zlib from 'node:zlib';

const WIDTH = 1024;
const HEIGHT = 1024;

// Glyphs as seven rows of five cells, '#' = ink, '.' = blank. Hand-set so the
// page needs no font file at all. Only plain ASCII appears anywhere below.
const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.###.', '#...#', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  a: ['.....', '.....', '.###.', '....#', '.####', '#...#', '.####'],
  b: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '####.'],
  c: ['.....', '.....', '.###.', '#....', '#....', '#...#', '.###.'],
  d: ['....#', '....#', '.####', '#...#', '#...#', '#...#', '.####'],
  e: ['.....', '.....', '.###.', '#...#', '#####', '#....', '.###.'],
  f: ['.##..', '#..#.', '#...#', '#####', '#....', '#....', '#....'],
  g: ['.....', '.....', '.####', '#...#', '#...#', '.####', '....#'],
  h: ['#....', '#....', '####.', '#...#', '#...#', '#...#', '#...#'],
  i: ['..#..', '.....', '.##..', '..#..', '..#..', '..#..', '.###.'],
  j: ['...#.', '.....', '..##.', '...#.', '...#.', '#..#.', '.##..'],
  k: ['#....', '#....', '#..#.', '#.#..', '##...', '#.#..', '#..#.'],
  l: ['.##..', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  m: ['.....', '.....', '##.#.', '#.#.#', '#.#.#', '#.#.#', '#.#.#'],
  n: ['.....', '.....', '####.', '#...#', '#...#', '#...#', '#...#'],
  o: ['.....', '.....', '.###.', '#...#', '#...#', '#...#', '.###.'],
  p: ['.....', '.....', '####.', '#...#', '#...#', '####.', '#....'],
  q: ['.....', '.....', '.####', '#...#', '#...#', '.####', '....#'],
  r: ['.....', '.....', '#.##.', '##..#', '#....', '#....', '#....'],
  s: ['.....', '.....', '.####', '#....', '.###.', '....#', '####.'],
  t: ['.#...', '.#...', '#####', '.#...', '.#...', '.#..#', '..##.'],
  u: ['.....', '.....', '#...#', '#...#', '#...#', '#..##', '.##.#'],
  v: ['.....', '.....', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
  w: ['.....', '.....', '#...#', '#.#.#', '#.#.#', '#.#.#', '.#.#.'],
  x: ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  y: ['.....', '.....', '#...#', '#...#', '.####', '....#', '.###.'],
  z: ['.....', '.....', '#####', '...#.', '..#..', '.#...', '#####'],
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'],
  '3': ['#####', '...#.', '..#..', '...#.', '....#', '#...#', '.###.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'],
  '.': ['.....', '.....', '.....', '.....', '.....', '.##..', '.##..'],
  ',': ['.....', '.....', '.....', '.....', '.##..', '..#..', '.#...'],
  ':': ['.....', '.##..', '.##..', '.....', '.##..', '.##..', '.....'],
  ';': ['.....', '.##..', '.##..', '.....', '.##..', '..#..', '.#...'],
  '!': ['..#..', '..#..', '..#..', '..#..', '..#..', '.....', '..#..'],
  '?': ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'],
  "'": ['..#..', '..#..', '...#.', '.....', '.....', '.....', '.....'],
  '"': ['.#.#.', '.#.#.', '.....', '.....', '.....', '.....', '.....'],
  '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'],
  '(': ['...#.', '..#..', '...#.', '...#.', '...#.', '..#..', '...#.'],
  ')': ['.#...', '..#..', '.#...', '.#...', '.#...', '..#..', '.#...'],
  '/': ['....#', '...#.', '...#.', '..#..', '.#...', '.#...', '#....'],
  '%': ['##..#', '##.#.', '...#.', '..#..', '.#...', '#.##.', '#..##'],
  '&': ['.##..', '#..#.', '#.#..', '..#..', '#.#.#', '#..#.', '.##.#'],
  '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  $: ['..#..', '.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
  '#': ['.#.#.', '.#.#.', '#####', '.#.#.', '#####', '.#.#.', '.#.#.'],
  '*': ['.....', '#.#.#', '.###.', '#####', '.###.', '#.#.#', '.....'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.##.', '#....', '.###.'],
  '<': ['...#.', '..#..', '.#...', '#....', '.#...', '..#..', '...#.'],
  '>': ['.#...', '..#..', '...#.', '....#', '...#.', '..#..', '.#...'],
  _: ['.....', '.....', '.....', '.....', '.....', '.....', '#####'],
  '[': ['.###.', '.#...', '.#...', '.#...', '.#...', '.#...', '.###.'],
  ']': ['.###.', '...#.', '...#.', '...#.', '...#.', '...#.', '.###.'],
  '|': ['..#..', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
};

type Colour = [number, number, number];
const paper: Colour = [247, 242, 232];
const ink: Colour = [24, 24, 28];
const navy: Colour = [18, 32, 60];
const gold: Colour = [198, 160, 38];
const brick: Colour = [176, 32, 32];
const grey: Colour = [92, 90, 82];
const rule: Colour = [202, 194, 176];

// A blank sheet of pixels plus the few drawing verbs the page needs.
class Page {
  data = new Uint8Array(WIDTH * HEIGHT * 3);
  constructor() {
    for (let p = 0; p < WIDTH * HEIGHT; p++) {
      this.data[p * 3] = paper[0];
      this.data[p * 3 + 1] = paper[1];
      this.data[p * 3 + 2] = paper[2];
    }
  }
  dot(x: number, y: number, c: Colour): void {
    if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) return;
    const at = (y * WIDTH + x) * 3;
    this.data[at] = c[0];
    this.data[at + 1] = c[1];
    this.data[at + 2] = c[2];
  }
  box(x: number, y: number, w: number, h: number, c: Colour): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) this.dot(xx, yy, c);
    }
  }
  // One letter at scale s; returns how far the pen moves.
  char(ch: string, x: number, y: number, s: number, c: Colour): number {
    const rows = GLYPHS[ch] ?? GLYPHS['?'];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (rows[r][col] !== '#') continue;
        for (let dy = 0; dy < s; dy++) {
          for (let dx = 0; dx < s; dx++) this.dot(x + col * s + dx, y + r * s + dy, c);
        }
      }
    }
    return 6 * s;
  }
  measure(text: string, s: number): number {
    return text.length * 6 * s - s;
  }
  line(x: number, y: number, text: string, s: number, c: Colour): number {
    let pen = x;
    for (const ch of text) pen += this.char(ch, pen, y, s, c);
    return pen;
  }
  centre(cx: number, y: number, text: string, s: number, c: Colour): void {
    this.line(cx - Math.floor(this.measure(text, s) / 2), y, text, s, c);
  }
  // Split a sentence into lines no wider than maxW at scale s.
  wrapText(text: string, s: number, maxW: number): string[] {
    const out: string[] = [];
    let current = '';
    for (const word of text.split(' ')) {
      const next = current ? current + ' ' + word : word;
      if (this.measure(next, s) <= maxW || !current) current = next;
      else {
        out.push(current);
        current = word;
      }
    }
    if (current) out.push(current);
    return out;
  }
  // Print a wrapped block; returns the y just below it.
  para(x: number, y: number, text: string, s: number, maxW: number, c: Colour, cap = 99): number {
    const rows = this.wrapText(text, s, maxW).slice(0, cap);
    rows.forEach((row, i) => this.line(x, y + i * (7 * s + 3), row, s, c));
    return y + rows.length * (7 * s + 3);
  }
}

// ---------------------------------------------------------------------------
// Friday 27 November 2026, as reported that day. One lead, two features and
// thirty-six short items across six desks: 39 stories in all.
// ---------------------------------------------------------------------------
type Item = { tag: string; tint: Colour; title: string };
type Feature = { kicker: string; title: string; deck: string; tint: Colour };

const LEAD: Feature = {
  kicker: 'NORTH KOREA  |  PYONGYANG',
  title: 'KIM JONG UN VOWS TO EXPAND NUCLEAR ARSENAL',
  deck: 'Kim Jong Un tours nuclear plants and orders more warheads and wider deployment of tactical nuclear arms, days after Donald Trump renewed outreach to Pyongyang.',
  tint: [92, 32, 92],
};

const FEATURES: Feature[] = [
  {
    kicker: 'EUROPE  |  BRUSSELS',
    title: 'EU LEADERS PUSH FOR $1.7TN BUDGET DEAL AND UKRAINE AID',
    deck: "Leaders meet in Brussels aiming to agree the bloc's long-term budget and fresh support for Ukraine by December, as Poland presses for unity.",
    tint: [30, 80, 160],
  },
  {
    kicker: 'GAZA  |  MIDDLE EAST',
    title: 'ISRAELI STRIKES KILL SEVEN IN GAZA, INCLUDING MINISTER',
    deck: 'Israeli strikes and gunfire kill seven Palestinians in Gaza City, including a deputy education minister, as Israel warns of an operation that could displace a million people.',
    tint: [176, 32, 32],
  },
];

const DESK: Item[] = [
  // War and conflict
  { tag: 'WAR', tint: [176, 32, 32], title: 'US authorises $622m sale of F-16 equipment to Ukraine' },
  { tag: 'WAR', tint: [176, 32, 32], title: 'Russia says Su-34 jet base hit in Volgograd region' },
  { tag: 'WAR', tint: [176, 32, 32], title: 'Ukrainian drones strike power plant in Nevinnomyssk' },
  { tag: 'WAR', tint: [176, 32, 32], title: 'Kremlin agrees Europeans can join December talks' },
  { tag: 'WAR', tint: [176, 32, 32], title: 'Houthis claim strikes on Saudi port of Jizan' },
  { tag: 'WAR', tint: [176, 32, 32], title: 'Iran drone attack on Kuwait steel plant kills two Italians' },
  // Politics and diplomacy
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Trump defends tariffs as a weapon to preserve US power' },
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Trump floats 17% tariff on India; Brazil condemns plan' },
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Vietnam races to seal US trade deal after new tariffs' },
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Myanmar rejects parts of UN genocide ruling as improper' },
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Iraq jails eight French nationals for life over ISIS links' },
  { tag: 'POLITICS', tint: [30, 80, 160], title: 'Final New Zealand results confirm parliament make-up' },
  // Markets and money
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'Global stocks rally into Black Friday; Wall St set to gain' },
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'Nvidia swings from 9% down to a gain as Huang returns' },
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'Anthropic shares jump 12% after record IPO last week' },
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'Tokyo core inflation accelerates in November' },
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'OPEC allies face tough calls as oil surplus builds' },
  { tag: 'MARKETS', tint: [168, 128, 18], title: 'ECB saw need for another rate hike unless inflation eased' },
  // Disaster and society
  { tag: 'DISASTER', tint: [138, 88, 28], title: 'Cairo fuel truck fire kills more than 30 on highway' },
  { tag: 'DISASTER', tint: [138, 88, 28], title: '14 dead, 12 missing in flooding at Indonesia gold mine' },
  { tag: 'DISASTER', tint: [138, 88, 28], title: 'Hong Kong marks first anniversary of deadly tower fire' },
  { tag: 'DISASTER', tint: [138, 88, 28], title: 'Blast at Thai oil refinery injures seven, four seriously' },
  { tag: 'DISASTER', tint: [138, 88, 28], title: 'London Tube drivers start first of eight strike days' },
  { tag: 'DISASTER', tint: [138, 88, 28], title: 'Sudanese return to Khartoum to find homes in ruins' },
  // Technology
  { tag: 'TECH', tint: [0, 118, 168], title: 'US closes loophole letting China reach Nvidia AI chips' },
  { tag: 'TECH', tint: [0, 118, 168], title: 'DOJ inquiry into Jensen Huang opened before his return' },
  { tag: 'TECH', tint: [0, 118, 168], title: 'Samsung and SK Hynix adopt China YMTC memory chips' },
  { tag: 'TECH', tint: [0, 118, 168], title: 'Huawei under scrutiny after US conviction over Iran ties' },
  { tag: 'TECH', tint: [0, 118, 168], title: 'Musk to donate another SpaceX share to US kids each year' },
  { tag: 'TECH', tint: [0, 118, 168], title: 'French cyber chief warns of unprecedented cyber threat' },
  // Culture and daily life
  { tag: 'CULTURE', tint: [148, 58, 88], title: "Macy's parade postponed by weather, first time in 100 years" },
  { tag: 'CULTURE', tint: [148, 58, 88], title: "Two held over burglary at William and Kate's country home" },
  { tag: 'CULTURE', tint: [148, 58, 88], title: 'Jolie and Pitt settle French winery lawsuit' },
  { tag: 'CULTURE', tint: [148, 58, 88], title: 'US winter weather threatens Thanksgiving travel' },
  { tag: 'CULTURE', tint: [148, 58, 88], title: 'Samay Raina sets YouTube first with million-strong audience' },
  { tag: 'CULTURE', tint: [148, 58, 88], title: 'Trump thanks Uzbekistan for cultural gifts to America' },
];

const FIGURES: [string, string][] = [
  ['30+', 'killed in Cairo fuel-truck fire'],
  ['$622m', 'F-16 equipment sale to Ukraine approved'],
  ['$1.7tn', 'EU budget leaders aim to agree by December'],
  ['100 yrs', 'first Macy parade postponement in a century'],
];

// ---------------------------------------------------------------------------
// PNG writer: CRC32 table, chunk framing, filter-0 rows through zlib.
// ---------------------------------------------------------------------------
function crcTable(): Int32Array {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
}

const CRC = crcTable();

function crcOf(bytes: Buffer): number {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(kind: string, payload: Buffer): Buffer {
  const size = Buffer.alloc(4);
  size.writeUInt32BE(payload.length, 0);
  const body = Buffer.concat([Buffer.from(kind, 'ascii'), payload]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crcOf(body), 0);
  return Buffer.concat([size, body, sum]);
}

function writePNG(sheet: Page): Buffer {
  const scan = Buffer.alloc(HEIGHT * (1 + WIDTH * 3));
  for (let y = 0; y < HEIGHT; y++) {
    scan[y * (1 + WIDTH * 3)] = 0;
    scan.set(sheet.data.subarray(y * WIDTH * 3, (y + 1) * WIDTH * 3), y * (1 + WIDTH * 3) + 1);
  }
  const head = Buffer.alloc(13);
  head.writeUInt32BE(WIDTH, 0);
  head.writeUInt32BE(HEIGHT, 4);
  head[8] = 8;
  head[9] = 2;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', head),
    pngChunk('IDAT', zlib.deflateSync(scan, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// The front page: nameplate, lead, two features, a three-column desk grid,
// a figures strip and a source line.
// ---------------------------------------------------------------------------
function drawPage(): Page {
  const sheet = new Page();
  const edge = 28;
  const span = WIDTH - edge * 2;

  sheet.box(0, 0, WIDTH, 118, navy);
  sheet.box(0, 118, WIDTH, 4, gold);
  sheet.centre(WIDTH / 2, 22, 'THE WORLD IN ONE DAY', 4, [247, 242, 232]);
  sheet.centre(WIDTH / 2, 62, 'FRIDAY  -  27 NOVEMBER 2026', 2, gold);
  sheet.centre(WIDTH / 2, 90, '39 stories from every region and desk, in one picture', 1, [202, 206, 222]);

  let y = 138;
  sheet.box(edge, y, span, 4, LEAD.tint);
  sheet.line(edge, y + 14, LEAD.kicker, 1, LEAD.tint);
  y += 34;
  y = sheet.para(edge, y, LEAD.title, 3, span, ink, 2);
  y += 6;
  y = sheet.para(edge, y, LEAD.deck, 2, span, grey, 3);
  y += 10;
  sheet.box(edge, y, span, 2, rule);
  y += 12;

  const half = Math.floor((span - 24) / 2);
  const top = y;
  let deepest = top;
  FEATURES.forEach((story, i) => {
    const x = edge + i * (half + 24);
    sheet.box(x, top, half, 3, story.tint);
    sheet.line(x, top + 10, story.kicker, 1, story.tint);
    let yy = sheet.para(x, top + 28, story.title, 2, half, ink, 3);
    yy += 2;
    yy = sheet.para(x, yy, story.deck, 1, half, grey, 4);
    deepest = Math.max(deepest, yy);
  });
  y = deepest + 12;
  sheet.box(edge, y, span, 2, rule);
  y += 12;

  const cell = Math.floor((span - 2 * 20) / 3);
  const step = 45;
  DESK.forEach((item, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = edge + col * (cell + 20);
    const gy = y + row * step;
    const chip = sheet.measure(item.tag, 1) + 10;
    sheet.box(x, gy, chip, 11, item.tint);
    sheet.line(x + 5, gy + 2, item.tag, 1, [255, 255, 255]);
    sheet.para(x, gy + 16, item.title, 1, cell, ink, 2);
  });
  y += 12 * step + 8;

  const strip = 48;
  sheet.box(edge, y, span, strip, navy);
  const fourth = Math.floor(span / 4);
  FIGURES.forEach(([big, small], i) => {
    const x = edge + i * fourth + 12;
    sheet.line(x, y + 7, big, 2, gold);
    sheet.para(x, y + 27, small, 1, fourth - 24, [222, 226, 234], 2);
  });
  y += strip + 8;

  sheet.box(edge, y, span, 2, rule);
  sheet.centre(WIDTH / 2, y + 10, 'Sources: Reuters, AP, BBC, MarketWatch and other wires  -  All events first reported 27 November 2026', 1, grey);
  sheet.centre(WIDTH / 2, y + 26, 'THE WORLD IN ONE DAY  -  make.fun news-image-20261127', 1, grey);
  return sheet;
}

const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
fs.mkdirSync(target, { recursive: true });
const bytes = writePNG(drawPage());
fs.writeFileSync(target + '/entry.png', bytes);
console.log(`wrote entry.png: ${bytes.length} bytes, ${WIDTH}x${HEIGHT}`);
