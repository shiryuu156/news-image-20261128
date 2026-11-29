// render.mjs — draws "THE WORLD TODAY" for Saturday 28 November 2026.
// A one-page newspaper front page rendered straight into a 1024x1024 PNG
// with a hand-rolled raster canvas, a 5x7 bitmap font and a hand-built PNG
// encoder. Node 22 standard library only. No network, no clock, no
// randomness: every run writes byte-identical output.
//
// Usage: node render.mjs <output-dir>   (writes <output-dir>/entry.png)

import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- palette
const PAPER = [244, 239, 228];
const INK = [17, 17, 17];
const RED = [179, 32, 44];
const NAVY = [29, 58, 110];
const NAVY_DARK = [20, 38, 74];
const GREY = [110, 105, 95];
const WHITE = [250, 248, 242];
const ORANGE = [232, 130, 58];
const ORANGE_LT = [242, 169, 92];
const GOLD = [255, 210, 62];
const SKY_NIGHT = [43, 51, 80];
const SKY_DUSK = [58, 48, 74];
const BLDG = [58, 46, 38];
const BLDG_DK = [38, 32, 28];
const SMOKE = [150, 146, 138];
const SMOKE_DK = [120, 116, 110];
const GREEN = [46, 110, 70];
const BLUE = [52, 96, 158];

// ---------------------------------------------------------------- canvas
const px = new Uint8Array(W * H * 3);
for (let i = 0; i < W * H; i++) {
  px[i * 3] = PAPER[0];
  px[i * 3 + 1] = PAPER[1];
  px[i * 3 + 2] = PAPER[2];
}

function set(x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  px[i] = c[0];
  px[i + 1] = c[1];
  px[i + 2] = c[2];
}

function rect(x, y, w, h, c) {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) set(i, j, c);
  }
}

function hline(x, y, w, c) {
  for (let i = x; i < x + w; i++) set(i, y, c);
}

function vline(x, y, h, c) {
  for (let j = y; j < y + h; j++) set(x, j, c);
}

function circle(cx, cy, r, c) {
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      if (i * i + j * j <= r * r) set(cx + i, cy + j, c);
    }
  }
}

function line(x0, y0, x1, y1, c) {
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    set(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

// Filled polygon (scanline fill over integer points).
function poly(points, c) {
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [, y] of points) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  for (let y = Math.ceil(minY); y <= Math.floor(maxY); y++) {
    const xs = [];
    for (let k = 0; k < points.length; k++) {
      const [x0, y0] = points[k];
      const [x1, y1] = points[(k + 1) % points.length];
      if ((y0 <= y && y1 > y) || (y1 <= y && y0 > y)) {
        xs.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0));
      }
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
        set(x, y, c);
      }
    }
  }
}

function star(cx, cy, rOuter, rInner, points, c) {
  const pts = [];
  for (let k = 0; k < points * 2; k++) {
    const r = k % 2 === 0 ? rOuter : rInner;
    const a = (Math.PI * k) / points - Math.PI / 2;
    pts.push([Math.round(cx + r * Math.cos(a)), Math.round(cy + r * Math.sin(a))]);
  }
  poly(pts, c);
}

// ---------------------------------------------------------------- 5x7 font
// Each glyph: 7 rows of 5 bits, '1' = ink. Uppercase only; anything else
// draws as a blank.
const FONT = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ',': ['00000', '00000', '00000', '00000', '01100', '00100', '01000'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  $: ['00100', '01111', '10100', '01110', '00101', '11110', '00100'],
  '#': ['01010', '01010', '11111', '01010', '11111', '01010', '01010'],
};

function drawChar(ch, x, y, s, c) {
  const g = FONT[ch] || FONT[' '];
  for (let r = 0; r < 7; r++) {
    for (let col = 0; col < 5; col++) {
      if (g[r][col] === '1') rect(x + col * s, y + r * s, s, s, c);
    }
  }
}

function textWidth(str, s) {
  return str.length * 6 * s - s;
}

function drawText(str, x, y, s, c) {
  const up = String(str).toUpperCase();
  for (let k = 0; k < up.length; k++) {
    drawChar(up[k], x + k * 6 * s, y, s, c);
  }
}

function drawTextCentered(str, cx, y, s, c) {
  drawText(str, cx - Math.floor(textWidth(str, s) / 2), y, s, c);
}

function drawTextRight(str, xRight, y, s, c) {
  drawText(str, xRight - textWidth(str, s), y, s, c);
}

// Greedy word wrap. Returns lines that fit maxW at scale s.
function wrap(str, maxW, s) {
  const words = String(str).toUpperCase().split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (textWidth(next, s) <= maxW) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function drawBlock(str, x, y, maxW, s, c, lineH) {
  const lines = wrap(str, maxW, s);
  for (let k = 0; k < lines.length; k++) {
    drawText(lines[k], x, y + k * lineH, s, c);
  }
  return lines.length;
}

// ---------------------------------------------------------------- scenes
function drawSchoolScene(x, y, w, h) {
  // Dusk sky bands.
  const bands = [SKY_DUSK, [92, 66, 84], ORANGE, ORANGE_LT];
  const bh = Math.floor(h / bands.length);
  for (let b = 0; b < bands.length; b++) {
    rect(x, y + b * bh, w, b === bands.length - 1 ? h - b * bh : bh, bands[b]);
  }
  // Pale sun.
  circle(x + w - 52, y + 34, 22, [250, 226, 170]);
  // Far building.
  rect(x + w - 118, y + 96, 96, h - 96, BLDG_DK);
  rect(x + w - 104, y + 112, 14, 16, GOLD);
  rect(x + w - 82, y + 112, 14, 16, GOLD);
  rect(x + w - 104, y + 142, 14, 16, GOLD);
  // School block, two storeys.
  rect(x + 18, y + 118, 190, h - 118, BLDG);
  rect(x + 18, y + 110, 190, 8, BLDG_DK); // roof slab
  for (let r = 0; r < 2; r++) {
    for (let col = 0; col < 4; col++) {
      rect(x + 34 + col * 44, y + 132 + r * 52, 26, 30, GOLD);
    }
  }
  rect(x + 96, y + h - 46, 34, 46, BLDG_DK); // door
  // Explosion burst over the school roof.
  star(x + 150, y + 96, 52, 20, 12, [255, 122, 26]);
  star(x + 150, y + 96, 34, 14, 12, GOLD);
  circle(x + 150, y + 96, 15, [255, 243, 176]);
  // Smoke puffs rising.
  circle(x + 118, y + 52, 20, SMOKE);
  circle(x + 150, y + 34, 24, SMOKE_DK);
  circle(x + 184, y + 50, 18, SMOKE);
  circle(x + 208, y + 74, 12, SMOKE_DK);
  // Sparks.
  line(x + 96, y + 128, x + 82, y + 148, GOLD);
  line(x + 204, y + 128, x + 218, y + 148, GOLD);
  line(x + 150, y + 150, x + 150, y + 168, GOLD);
  // Ground.
  rect(x, y + h - 14, w, 14, INK);
}

function drawDrone(cx, cy, s, c) {
  rect(cx - 7 * s, cy - 2 * s, 14 * s, 4 * s, c); // body
  rect(cx - 2 * s, cy - 5 * s, 4 * s, 3 * s, c); // hump
  for (const dx of [-9, 9]) {
    line(cx + dx * s, cy - 2 * s, cx + dx * s, cy + 3 * s, c);
    hline(cx + (dx - 3) * s, cy - 4 * s, 6 * s, c); // rotor
  }
}

function drawDroneScene(x, y, w, h) {
  rect(x, y, w, h, SKY_NIGHT);
  // Stars.
  for (const [sx, sy] of [[30, 18], [90, 10], [150, 26], [210, 12], [260, 22], [330, 14], [400, 24], [440, 10]]) {
    set(x + sx, y + sy, WHITE);
    set(x + sx + 1, y + sy, WHITE);
  }
  // Moon.
  circle(x + w - 40, y + 22, 12, [240, 236, 220]);
  // Drones + tracers.
  drawDrone(x + 90, y + 30, 2, INK);
  drawDrone(x + 230, y + 50, 2, INK);
  drawDrone(x + 360, y + 28, 2, INK);
  line(x + 60, y + 62, x + 120, y + 46, GOLD);
  line(x + 200, y + 72, x + 260, y + 58, GOLD);
  line(x + 330, y + 54, x + 390, y + 40, GOLD);
  // City skyline.
  rect(x, y + h - 26, w, 26, INK);
  rect(x + 20, y + h - 52, 46, 26, INK);
  rect(x + 90, y + h - 44, 34, 18, INK);
  rect(x + 300, y + h - 58, 52, 32, INK);
  rect(x + 380, y + h - 46, 40, 20, INK);
  // Searchlight.
  line(x + 330, y + h - 58, x + 300, y + 6, [200, 205, 220]);
  line(x + 332, y + h - 58, x + 306, y + 6, [200, 205, 220]);
}

function drawBallotBox(x, y, s, boxC, slotC) {
  // Ballot box: body + lid + slot + a paper slip going in.
  rect(x, y + 10 * s, 22 * s, 16 * s, boxC);
  rect(x - 2 * s, y + 7 * s, 26 * s, 4 * s, boxC);
  rect(x + 6 * s, y + 8 * s, 10 * s, 2 * s, slotC);
  poly(
    [
      [x + 9 * s, y + 8 * s],
      [x + 13 * s, y],
      [x + 17 * s, y + 8 * s],
    ],
    WHITE,
  );
  line(x + 9 * s, y + 8 * s, x + 13 * s, y, INK);
  line(x + 17 * s, y + 8 * s, x + 13 * s, y, INK);
  // Check mark on the box front.
  line(x + 5 * s, y + 18 * s, x + 9 * s, y + 22 * s, WHITE);
  line(x + 9 * s, y + 22 * s, x + 17 * s, y + 13 * s, WHITE);
}

function drawJet(x, y, s, c) {
  poly(
    [
      [x, y],
      [x + 16 * s, y + 3 * s],
      [x, y + 6 * s],
      [x + 4 * s, y + 3 * s],
    ],
    c,
  );
  line(x + 16 * s, y + 3 * s, x + 26 * s, y + 3 * s, c);
}

function drawTaiwanScene(x, y, w, h) {
  rect(x, y, w, h, [214, 228, 240]); // pale sky
  // Clouds.
  circle(x + 70, y + 14, 12, WHITE);
  circle(x + 88, y + 18, 9, WHITE);
  circle(x + 300, y + 10, 10, WHITE);
  // Jets with trails.
  drawJet(x + 130, y + 22, 2, INK);
  line(x + 130, y + 28, x + 40, y + 28, GREY);
  drawJet(x + 330, y + 40, 2, INK);
  line(x + 330, y + 46, x + 240, y + 46, GREY);
  // Ground + ballot box.
  rect(x, y + h - 18, w, 18, GREEN);
  drawBallotBox(x + w - 130, y + h - 66, 2, RED, INK);
}

function drawSunIcon(x, y, r, c) {
  circle(x, y, r, c);
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * k) / 4;
    line(
      Math.round(x + (r + 3) * Math.cos(a)),
      Math.round(y + (r + 3) * Math.sin(a)),
      Math.round(x + (r + 9) * Math.cos(a)),
      Math.round(y + (r + 9) * Math.sin(a)),
      c,
    );
  }
}

function drawPagoda(x, y, w, h, c) {
  // Tiered temple silhouette.
  const tiers = 3;
  const th = Math.floor(h / (tiers + 1));
  for (let t = 0; t < tiers; t++) {
    const tw = w - t * Math.floor(w / 4);
    const ty = y + t * th;
    rect(x + Math.floor((w - tw) / 2), ty, tw, Math.floor(th * 0.55), c);
    rect(x + Math.floor((w - tw) / 2) - 4, ty + Math.floor(th * 0.55), tw + 8, 3, c);
  }
  rect(x + Math.floor(w / 2) - 3, y + tiers * th, 6, h - tiers * th, c);
}

// ---------------------------------------------------------------- layout
const MX = 28; // margin
const CW = W - MX * 2; // content width = 968

// Top bar.
drawText('SATURDAY, 28 NOVEMBER 2026', MX, 16, 2, INK);
drawTextRight('WORLD EDITION', W - MX, 16, 2, INK);
hline(MX, 38, CW, INK);
hline(MX, 40, CW, INK);

// Masthead.
drawTextCentered('THE WORLD TODAY', W / 2, 52, 10, INK);
hline(MX, 130, CW, INK);
hline(MX, 134, CW, INK);

// ---- Lead story: Afghanistan school blast.
const LEAD_Y = 150;
drawText('AFGHANISTAN - DISASTER', MX, LEAD_Y, 2, RED);
drawText('SCHOOL BLAST', MX, LEAD_Y + 26, 4, INK);
drawText('KILLS 7, HURTS 99', MX, LEAD_Y + 58, 4, INK);
drawBlock(
  'AN EXPLOSION AT A DEPOT BESIDE A SCHOOL IN ASADABAD, KUNAR, KILLED 7 STUDENTS AND WOUNDED 99 ON SATURDAY MORNING.',
  MX,
  LEAD_Y + 104,
  556,
  2,
  INK,
  17,
);
drawBlock(
  'OFFICIALS SAY THE BLAST WAS CAUSED BY NEGLIGENCE AT THE DEPOT, AND THE TOLL MAY STILL RISE.',
  MX,
  LEAD_Y + 104 + 4 * 17,
  556,
  2,
  GREY,
  17,
);
drawSchoolScene(604, LEAD_Y, 392, 252);
drawTextCentered('SMOKE OVER THE BLAST SITE IN KUNAR', 604 + 196, LEAD_Y + 262, 2, GREY);
hline(MX, 452, CW, INK);

// ---- Middle row: Ukraine + Taiwan.
const MID_Y = 468;
const MID_W = 472;
const MID_R_X = MX + MID_W + 24;
vline(MX + MID_W + 12, MID_Y, 248, INK);

// Ukraine.
drawText('UKRAINE - WAR', MX, MID_Y, 2, RED);
drawText('RECORD DRONE NIGHT', MX, MID_Y + 26, 3, INK);
drawText('OVER UKRAINE', MX, MID_Y + 51, 3, INK);
drawBlock(
  'RUSSIA CLAIMS IT SHOT DOWN 1,246 UKRAINIAN DRONES OVERNIGHT, A RECORD CLAIM THAT COULD NOT BE VERIFIED. NINE CIVILIANS WERE KILLED. KYIV OFFERS A BLACK SEA CEASEFIRE.',
  MX,
  MID_Y + 86,
  MID_W,
  2,
  INK,
  16,
);
drawDroneScene(MX, MID_Y + 168, MID_W, 80);

// Taiwan.
drawText('TAIWAN - ELECTION', MID_R_X, MID_Y, 2, RED);
drawText('TAIWAN VOTES AS', MID_R_X, MID_Y + 26, 3, INK);
drawText('CHINA CIRCLES', MID_R_X, MID_Y + 51, 3, INK);
drawBlock(
  'THE OPPOSITION KMT HELD TAIPEI IN LOCAL ELECTIONS AS CHINA SENT 33 WARPLANES AND 8 WARSHIPS AROUND THE ISLAND.',
  MID_R_X,
  MID_Y + 86,
  MID_W,
  2,
  INK,
  16,
);
drawTaiwanScene(MID_R_X, MID_Y + 168, MID_W, 80);
hline(MX, 728, CW, INK);

// ---- Bottom row: Spain, Australia, Myanmar.
const BOT_Y = 744;
const BOT_W = 312;
const BOT_X2 = MX + BOT_W + 16;
const BOT_X3 = BOT_X2 + BOT_W + 16;
vline(MX + BOT_W + 8, BOT_Y, 140, INK);
vline(BOT_X2 + BOT_W + 8, BOT_Y, 140, INK);

function bottomStory(x, kicker, head1, head2, deck, icon) {
  drawText(kicker, x, BOT_Y, 2, RED);
  drawText(head1, x, BOT_Y + 26, 3, INK);
  drawText(head2, x, BOT_Y + 51, 3, INK);
  const n = drawBlock(deck, x, BOT_Y + 82, BOT_W - 64, 2, INK, 15);
  icon(x + BOT_W - 52, BOT_Y + 82 + Math.max(0, (n - 1) * 15));
}

bottomStory(
  MX,
  'SPAIN - ELECTION',
  'SPAIN VOTES',
  'SUNDAY',
  "POLLS PUT THE PP AHEAD OF SANCHEZ'S SOCIALISTS, WITH VOX THIRD.",
  (ix, iy) => drawBallotBox(ix, iy, 1, NAVY, WHITE),
);
bottomStory(
  BOT_X2,
  'AUSTRALIA - POLITICS',
  'VICTORIA FLIPS',
  'AFTER 12 YEARS',
  'CONSERVATIVES WIN A LANDSLIDE, ENDING 12 YEARS OF LABOR RULE.',
  (ix, iy) => drawSunIcon(ix + 12, iy + 12, 12, GOLD),
);
bottomStory(
  BOT_X3,
  'MYANMAR - CONFLICT',
  'WEDDING STRIKE',
  'KILLS ABOUT 20',
  'AN AIRSTRIKE HIT A WEDDING VENUE; WITNESSES SAY ABOUT 20 DIED.',
  (ix, iy) => drawPagoda(ix, iy, 34, 34, BLDG),
);

// ---- Ticker: also today.
const TICKER =
  'ALSO TODAY: US DISABLES SHIP IN IRAN BLOCKADE - 2 MSF STAFF KILLED IN GAZA - GERMANY PASSES 556BN EURO BUDGET - KENYA CULT CHIEF GUILTY OF 123 DEATHS - FALKLANDS OIL BID REJECTED - NETANYAHU OFFERS ROTATION';
const tickerLines = wrap(TICKER, CW - 32, 2);
const tickH = tickerLines.length * 17 + 18;
const tickY = 900;
rect(MX, tickY, CW, tickH, NAVY);
for (let k = 0; k < tickerLines.length; k++) {
  drawText(tickerLines[k], MX + 16, tickY + 9 + k * 17, 2, WHITE);
}

// ---- Footer.
const footY = tickY + tickH + 12;
drawTextCentered('THE WORLD TODAY - SATURDAY 28 NOVEMBER 2026', W / 2, footY, 2, INK);
drawTextCentered(
  'SOURCES: AP, REUTERS, BBC - MAKE.FUN NEWS-IMAGE-20261128',
  W / 2,
  footY + 18,
  2,
  GREY,
);

// ---------------------------------------------------------------- PNG out
function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      table[n] = c >>> 0;
    }
    crc32.table = table;
  }
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  const crc = crc32(Buffer.concat([Buffer.from(type, 'ascii'), data]));
  out.writeUInt32BE(crc, 8 + data.length);
  return out;
}

function encodePNG() {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = process.argv[2] || process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });
const outPath = `${outDir}/entry.png`;
const png = encodePNG();
writeFileSync(outPath, png);
chmodSync(outPath, 0o644);
console.log(`entry ready: ${outPath} (${png.length} bytes, ${W}x${H})`);
