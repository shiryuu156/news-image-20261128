// render.mjs — draws "THE WORLD TODAY" for Saturday 28 November 2026.
// v2: 30 dated stories from stories.mjs (6 featured + 24 also), a serif
// stroke font from font.mjs (no bitmap font), a numbered mini world map,
// a UTC timeline strip, and a DATE CHECK box that names the Friday news
// left out. Node 22 standard library only. No network, no clock, no
// randomness: every run writes byte-identical output.
//
// Usage: node render.mjs <output-dir>   (writes <output-dir>/entry.png)

import { chmodSync, mkdirSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { createFont } from './font.mjs';
import { META, FEATURED, ALSO, TIMELINE, DATECHECK, CONF_KEY } from './stories.mjs';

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
const GREEN_LT = [96, 140, 110];
const BLUE = [52, 96, 158];
const OCEAN = [188, 204, 214];
const LAND = [198, 188, 158];
const GRID = [168, 182, 190];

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

const F = createFont({ set, line, circle });

// ---------------------------------------------------------------- scenes
// Wide panorama for the lead story: dusk sky, school block, explosion.
function drawSchoolScene(x, y, w, h) {
  const bands = [SKY_DUSK, [92, 66, 84], ORANGE, ORANGE_LT];
  const bh = Math.floor(h / bands.length);
  for (let b = 0; b < bands.length; b++) {
    rect(x, y + b * bh, w, b === bands.length - 1 ? h - b * bh : bh, bands[b]);
  }
  circle(x + w - 52, y + 26, 18, [250, 226, 170]); // pale sun
  // Far building, right.
  rect(x + w - 96, y + 46, 80, h - 46, BLDG_DK);
  rect(x + w - 84, y + 56, 12, 12, GOLD);
  rect(x + w - 64, y + 56, 12, 12, GOLD);
  rect(x + w - 84, y + 76, 12, 12, GOLD);
  // School block, two storeys, left-centre.
  rect(x + 24, y + 56, 220, h - 56, BLDG);
  rect(x + 24, y + 50, 220, 6, BLDG_DK);
  for (let col = 0; col < 5; col++) {
    rect(x + 38 + col * 42, y + 64, 24, 18, GOLD);
  }
  rect(x + 120, y + h - 30, 30, 30, BLDG_DK); // door
  // Explosion burst over the school roof.
  star(x + 300, y + 44, 40, 16, 12, [255, 122, 26]);
  star(x + 300, y + 44, 26, 11, 12, GOLD);
  circle(x + 300, y + 44, 11, [255, 243, 176]);
  // Smoke puffs rising.
  circle(x + 268, y + 20, 15, SMOKE);
  circle(x + 300, y + 12, 18, SMOKE_DK);
  circle(x + 332, y + 20, 13, SMOKE);
  circle(x + 352, y + 34, 9, SMOKE_DK);
  // Sparks.
  line(x + 250, y + 62, x + 238, y + 78, GOLD);
  line(x + 350, y + 62, x + 362, y + 78, GOLD);
  line(x + 300, y + 74, x + 300, y + 88, GOLD);
  // Ground.
  rect(x, y + h - 10, w, 10, INK);
}

function drawDrone(cx, cy, s, c) {
  rect(cx - 7 * s, cy - 2 * s, 14 * s, 4 * s, c);
  rect(cx - 2 * s, cy - 5 * s, 4 * s, 3 * s, c);
  for (const dx of [-9, 9]) {
    line(cx + dx * s, cy - 2 * s, cx + dx * s, cy + 3 * s, c);
    hline(cx + (dx - 3) * s, cy - 4 * s, 6 * s, c);
  }
}

// Compact night-drone scene for a 160x110 box.
function drawDroneScene(x, y, w, h) {
  rect(x, y, w, h, SKY_NIGHT);
  for (const [sx, sy] of [[14, 10], [52, 7], [96, 14], [130, 8], [150, 16]]) {
    set(x + sx, y + sy, WHITE);
  }
  circle(x + w - 20, y + 14, 8, [240, 236, 220]); // moon
  drawDrone(x + 40, y + 26, 1, INK);
  drawDrone(x + 105, y + 38, 1, INK);
  line(x + 22, y + 46, x + 58, y + 34, GOLD);
  line(x + 86, y + 54, x + 122, y + 44, GOLD);
  rect(x, y + h - 18, w, 18, INK); // skyline
  rect(x + 12, y + h - 34, 26, 16, INK);
  rect(x + 110, y + h - 38, 30, 20, INK);
  line(x + 125, y + h - 38, x + 112, y + 4, [200, 205, 220]); // searchlight
}

function drawBallotBox(x, y, s, boxC, slotC) {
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

// Compact Taiwan scene for a 160x110 box.
function drawTaiwanScene(x, y, w, h) {
  rect(x, y, w, h, [214, 228, 240]);
  circle(x + 30, y + 12, 8, WHITE);
  circle(x + 42, y + 15, 6, WHITE);
  circle(x + 130, y + 10, 7, WHITE);
  drawJet(x + 55, y + 18, 1, INK);
  line(x + 55, y + 21, x + 14, y + 21, GREY);
  drawJet(x + 115, y + 32, 1, INK);
  line(x + 115, y + 35, x + 78, y + 35, GREY);
  rect(x, y + h - 14, w, 14, GREEN);
  drawBallotBox(x + w - 62, y + h - 52, 1, RED, INK);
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

// ---------------------------------------------------------------- map
// Rough continent outlines as [lon, lat] polygons (equirectangular).
const CONTINENTS = [
  // North America
  [[-168, 66], [-140, 70], [-125, 72], [-110, 73], [-95, 80], [-85, 80], [-75, 73], [-60, 60], [-55, 47], [-70, 42], [-75, 35], [-80, 25], [-90, 20], [-97, 16], [-105, 20], [-115, 28], [-125, 40], [-125, 49], [-140, 60], [-155, 58], [-165, 60]],
  // South America
  [[-80, 10], [-75, 5], [-60, 0], [-50, -5], [-35, -8], [-40, -20], [-48, -28], [-58, -35], [-65, -45], [-70, -55], [-73, -40], [-73, -25], [-80, -15]],
  // Africa
  [[-17, 15], [-10, 30], [0, 36], [10, 37], [20, 32], [30, 31], [35, 28], [43, 12], [51, 10], [48, 0], [40, -10], [35, -25], [28, -33], [18, -35], [15, -20], [12, -5], [9, 4], [-8, 5]],
  // Europe
  [[-10, 36], [-9, 43], [-2, 48], [0, 50], [5, 53], [8, 57], [10, 59], [18, 56], [21, 55], [24, 59], [28, 60], [30, 70], [40, 68], [45, 60], [40, 50], [35, 45], [30, 41], [28, 36], [22, 36], [18, 40], [12, 44], [8, 44], [3, 42], [-2, 37], [-9, 37]],
  // Asia
  [[30, 70], [45, 68], [60, 69], [75, 73], [90, 75], [110, 77], [130, 72], [150, 70], [170, 66], [178, 65], [170, 60], [162, 55], [158, 50], [150, 45], [142, 40], [135, 35], [130, 33], [127, 35], [122, 38], [120, 30], [115, 22], [108, 18], [105, 10], [100, 8], [98, 12], [95, 16], [92, 20], [88, 22], [85, 18], [80, 15], [77, 8], [75, 12], [72, 20], [68, 23], [62, 25], [58, 26], [55, 26], [52, 28], [50, 30], [48, 30], [44, 29], [40, 30], [36, 36], [30, 36], [28, 41], [30, 45], [32, 50], [35, 55], [40, 60], [38, 65]],
  // Australia
  [[113, -22], [114, -30], [115, -35], [120, -34], [129, -32], [132, -32], [135, -35], [138, -35], [140, -38], [145, -38], [150, -37], [153, -32], [153, -27], [150, -22], [146, -19], [142, -15], [142, -11], [137, -12], [135, -12], [132, -11], [130, -13], [126, -14], [122, -17], [118, -20]],
  // Greenland
  [[-45, 60], [-40, 64], [-30, 68], [-22, 70], [-20, 74], [-30, 76], [-45, 76], [-55, 74], [-58, 70], [-55, 64], [-50, 60]],
];

function drawMap(x, y, w, h) {
  const px0 = (lon) => x + Math.round(((lon + 180) / 360) * w);
  const py0 = (lat) => y + Math.round(((90 - lat) / 180) * h);
  rect(x, y, w, h, OCEAN);
  // Graticule every 30 degrees.
  for (let lon = -150; lon <= 150; lon += 30) vline(px0(lon), y, h, GRID);
  for (let lat = -60; lat <= 60; lat += 30) hline(x, py0(lat), w, GRID);
  for (const cont of CONTINENTS) {
    poly(cont.map(([lo, la]) => [px0(lo), py0(la)]), LAND);
  }
  // Numbered pins, one per story; stories sharing a place cluster.
  const all = [...FEATURED, ...ALSO];
  const groups = new Map();
  for (const s of all) {
    const key = `${Math.round(s.lat * 2) / 2},${Math.round(s.lon * 2) / 2}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(s);
  }
  const offsets = [[0, 0], [11, -9], [-11, 9], [11, 9], [-11, -9]];
  for (const [, members] of groups) {
    const bx = px0(members[0].lon);
    const by = py0(members[0].lat);
    members.forEach((s, k) => {
      const [dx, dy] = offsets[k % offsets.length];
      const cx = bx + dx;
      const cy = by + dy;
      const label = String(s.n);
      const r = label.length > 1 ? 7 : 6;
      circle(cx, cy, r, RED);
      circle(cx, cy, r, INK); // thin dark ring: redraw red inside
      circle(cx, cy, r - 1, RED);
      const tw = F.textWidth(label, 0.55);
      F.drawText(label, Math.round(cx - tw / 2), Math.round(cy - 4), 0.55, WHITE, true);
    });
  }
}

// ---------------------------------------------------------------- helpers
const CONF_COLOR = { OFFICIAL: GREEN, CONFIRMED: NAVY, REPORTED: ORANGE, CLAIM: RED };
const CONF_LETTER = { OFFICIAL: 'O', CONFIRMED: 'C', REPORTED: 'R', CLAIM: 'K' };

// Small confidence chip: coloured square + letter, then the word.
function drawConfChip(x, y, conf) {
  const c = CONF_COLOR[conf];
  rect(x, y, 13, 13, c);
  F.drawText(CONF_LETTER[conf], x + 4, y + 1, 0.7, WHITE, true);
  F.drawText(conf, x + 17, y + 1, 0.7, c, true);
  return x + 17 + F.textWidth(conf, 0.7);
}

function drawKicker(x, y, story, s = 1.0) {
  const kick = `${story.n} · ${story.region} — ${story.topic}`;
  F.drawText(kick, x, y, s, RED, true);
  drawConfChip(x + F.textWidth(kick, s) + 10, y, story.conf);
}

// ---------------------------------------------------------------- layout
const MX = 24;
const CW = W - MX * 2;

// Top bar.
F.drawText(META.date, MX, 12, 0.95, INK, true);
F.drawTextCentered('30 STORIES · ALL DATED · ALL SOURCED', W / 2, 12, 0.95, GREY, true);
F.drawTextRight(META.edition, W - MX, 12, 0.95, INK, true);
hline(MX, 32, CW, INK);
hline(MX, 35, CW, INK);

// Masthead — mixed-case serif, sized to span ~560px (cap height ~54px).
{
  const mw = F.textWidth(META.masthead, 1);
  const ms = 480 / mw;
  F.drawTextCentered(META.masthead, W / 2, 34, ms, INK, true);
}
hline(MX, 110, CW, INK);
hline(MX, 113, CW, INK);
F.drawTextCentered(
  'FROM KUNAR TO LOS ANGELES: THE DAY IN 30 STORIES',
  W / 2, 120, 0.95, INK, true,
);

// ---- Lead row: story 1 (left) + map + date check (right).
const LEAD_Y = 134;
const LEAD_R_X = 636;
const LEAD_R_W = W - MX - LEAD_R_X; // 364
const lead = FEATURED[0];
drawKicker(MX, LEAD_Y + 4, lead, 1.0);
F.drawBlock(lead.head, MX, LEAD_Y + 28, 596, 2.0, INK, 31, true);
F.drawBlock(lead.deck, MX, LEAD_Y + 66, 596, 1.05, INK, 18);
drawSchoolScene(MX, LEAD_Y + 126, 596, 92);
F.drawTextCentered('SMOKE OVER THE BLAST SITE IN KUNAR — 10 A.M. LOCAL, 05:30 UTC', MX + 298, LEAD_Y + 222, 0.75, GREY, true);

// Map box.
rect(LEAD_R_X, LEAD_Y, LEAD_R_W, 124, WHITE);
for (let b = 0; b < 2; b++) {
  hline(LEAD_R_X, LEAD_Y + b, LEAD_R_W, INK);
  hline(LEAD_R_X, LEAD_Y + 123 + b, LEAD_R_W, INK);
  vline(LEAD_R_X + b, LEAD_Y, 124, INK);
  vline(LEAD_R_X + LEAD_R_W - 1 - b, LEAD_Y, 124, INK);
}
F.drawText('THE WORLD IN NUMBERS', LEAD_R_X + 8, LEAD_Y + 5, 0.8, INK, true);
F.drawTextRight('PINS = STORY NUMBERS', LEAD_R_X + LEAD_R_W - 8, LEAD_Y + 5, 0.7, GREY, true);
drawMap(LEAD_R_X + 2, LEAD_Y + 20, LEAD_R_W - 4, 102);

// Date check box.
const DC_Y = LEAD_Y + 130;
const DC_H = 124;
rect(LEAD_R_X, DC_Y, LEAD_R_W, DC_H, WHITE);
for (let b = 0; b < 2; b++) {
  hline(LEAD_R_X, DC_Y + b, LEAD_R_W, RED);
  hline(LEAD_R_X, DC_Y + DC_H - 1 - b, LEAD_R_W, RED);
  vline(LEAD_R_X + b, DC_Y, DC_H, RED);
  vline(LEAD_R_X + LEAD_R_W - 1 - b, DC_Y, DC_H, RED);
}
F.drawText(DATECHECK.title, LEAD_R_X + 8, DC_Y + 5, 0.85, RED, true);
F.drawText(DATECHECK.kept, LEAD_R_X + 8, DC_Y + 22, 0.8, INK, true);
F.drawText('LEFT OUT AS FRIDAY NEWS:', LEAD_R_X + 8, DC_Y + 37, 0.78, GREY, true);
DATECHECK.excluded.forEach((line, k) => {
  F.drawText('✗ ' + line, LEAD_R_X + 8, DC_Y + 52 + k * 14, 0.72, INK);
});
F.drawText(DATECHECK.note, LEAD_R_X + 8, DC_Y + 108, 0.68, GREY);

hline(MX, 392, CW, INK);

// ---- Middle row: Ukraine + Taiwan.
const MID_Y = 402;
const MID_W = 476;
const MID_R_X = MX + MID_W + 24;
vline(MX + MID_W + 12, MID_Y, 144, INK);

function middleStory(x, story, scene) {
  drawKicker(x, MID_Y + 4, story, 0.95);
  F.drawBlock(story.head, x, MID_Y + 26, MID_W, 1.5, INK, 23, true);
  const deckY = MID_Y + 55;
  F.drawBlock(story.deck, x, deckY, 300, 0.9, INK, 15);
  scene(x + 312, deckY, 164, 75);
  F.drawText('SOURCE: ' + story.src, x, deckY + 81, 0.7, GREY, true);
}
middleStory(MX, FEATURED[1], drawDroneScene);
middleStory(MID_R_X, FEATURED[2], drawTaiwanScene);
hline(MX, 556, CW, INK);

// ---- Bottom row: Spain, Australia, Myanmar.
const BOT_Y = 566;
const BOT_W = 308;
const BOT_X = [MX, MX + BOT_W + 16, MX + 2 * (BOT_W + 16)];
vline(MX + BOT_W + 8, BOT_Y, 100, INK);
vline(MX + 2 * BOT_W + 24, BOT_Y, 100, INK);

function bottomStory(x, story, icon) {
  drawKicker(x, BOT_Y + 4, story, 0.9);
  F.drawBlock(story.head, x, BOT_Y + 24, BOT_W, 1.3, INK, 20, true);
  F.drawBlock(story.deck, x, BOT_Y + 48, BOT_W, 0.9, INK, 14);
  icon(x + BOT_W - 30, BOT_Y + 24);
}
bottomStory(BOT_X[0], FEATURED[3], (ix, iy) => drawBallotBox(ix, iy, 1, NAVY, WHITE));
bottomStory(BOT_X[1], FEATURED[4], (ix, iy) => drawSunIcon(ix + 12, iy + 12, 11, GOLD));
bottomStory(BOT_X[2], FEATURED[5], (ix, iy) => drawPagoda(ix, iy, 30, 30, BLDG));

// ---- Timeline strip: the day in UTC.
const TL_Y = 664;
rect(MX, TL_Y, CW, 38, NAVY);
F.drawText('THE DAY IN UTC', MX + 10, TL_Y + 13, 1.0, WHITE, true);
hline(MX + 168, TL_Y + 19, CW - 180, [120, 140, 180]);
{
  const step = (CW - 180) / TIMELINE.length;
  TIMELINE.forEach((t, k) => {
    const cx = MX + 168 + Math.round(step * k + step / 2);
    circle(cx - Math.round(step / 2) + 6, TL_Y + 19, 3, GOLD);
    F.drawTextCentered(t.utc, cx, TL_Y + 4, 0.9, GOLD, true);
    F.drawTextCentered(t.label, cx, TL_Y + 22, 0.72, WHITE, true);
  });
}

// ---- Also on Saturday: 24 more stories, 3 columns x 8 rows.
const ALSO_Y = 710;
F.drawText('ALSO ON SATURDAY — 24 MORE STORIES', MX, ALSO_Y, 1.15, INK, true);
F.drawTextRight('EVERY LINE DATED SAT 28 NOV', W - MX, ALSO_Y, 0.8, GREY, true);
{
  const colW = 480;
  const colX = [MX, MX + colW + 16];
  const rowH = 18;
  ALSO.forEach((s, idx) => {
    const col = Math.floor(idx / 12);
    const row = idx % 12;
    const x = colX[col];
    const y = ALSO_Y + 22 + row * rowH;
    const c = CONF_COLOR[s.conf];
    rect(x, y, 13, 13, c);
    F.drawText(CONF_LETTER[s.conf], x + 4, y + 1, 0.7, WHITE, true);
    const nx = x + 17;
    F.drawText(String(s.n), nx, y + 1, 0.85, RED, true);
    const tx = nx + F.textWidth(String(s.n), 0.85) + 5;
    F.drawText(s.text, tx, y + 1, 0.85, INK);
    const tw = F.textWidth(s.text, 0.85);
    F.drawText('— ' + s.src, tx + tw + 4, y + 1, 0.85, GREY);
  });
}

// ---- Footer.
const FT_Y = 956;
hline(MX, FT_Y, CW, INK);
F.drawTextCentered(
  'SOURCES: AP · REUTERS · AFP · XINHUA · USGS · F1 · FIA · RFE/RL · CEC · ABC — EVERY STORY DATED SAT 28 NOV 2026',
  W / 2, FT_Y + 8, 0.85, INK, true,
);
F.drawTextCentered(CONF_KEY, W / 2, FT_Y + 26, 0.68, GREY, true);
F.drawTextCentered(
  '30 STORIES: 6 FEATURED + 24 ALSO ON SATURDAY — MAKE.FUN NEWS-IMAGE-20261128',
  W / 2, FT_Y + 42, 0.9, INK, true,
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
