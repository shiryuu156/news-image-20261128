// font.mjs — a hand-built serif stroke font (Node stdlib only, no assets).
//
// Glyphs are vector paths on a 12-wide x 18-tall grid: cap top y=2,
// baseline y=14, x-height top y=6, descender bottom y=18. Each stroke
// carries a width (2 = thick stem, 1.5 = normal, 1 = hairline) so the
// letterforms get the thick/thin contrast of a serif face, and vertical
// stems carry small serif feet baked into their paths. Mixed case, so
// body copy reads as a newspaper, not a pixel font.
//
// Path language: "M x,y L x,y Q cx,cy x,y D x,y" (move / line / quadratic
// / dot). A glyph is { a: advance width, p: [[width, path], ...] }.
//
// Usage: const F = createFont({ set, line, circle }); then
// F.drawText(str, x, y, s, color, bold?) — x,y is the TOP-LEFT of the
// cap-height box (y = cap top). F.textWidth(str, s) measures in px.

const GLYPHS = {
  A: { a: 10, p: [[2, 'M1,14 L5,2 L9,14'], [1.5, 'M3,9 L7,9'], [1, 'M0,14 L2,14 M8,14 L10,14']] },
  B: { a: 10, p: [[2, 'M1,2 L1,14'], [2, 'M1,2 L6,2 Q9,2 9,5 Q9,8 6,8 L1,8 M1,8 L6,8 Q9,8 9,11 Q9,14 6,14 L1,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  C: { a: 10, p: [[2, 'M9,4 Q7,1 4,2 Q1,3 1,8 Q1,13 4,14 Q7,15 9,12']] },
  D: { a: 10, p: [[2, 'M1,2 L1,14'], [2, 'M1,2 L6,2 Q10,2 10,8 Q10,14 6,14 L1,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  E: { a: 9, p: [[2, 'M1,2 L1,14'], [1.5, 'M1,2 L8,2 M1,8 L6,8 M1,14 L8,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  F: { a: 9, p: [[2, 'M1,2 L1,14'], [1.5, 'M1,2 L8,2 M1,8 L6,8'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  G: { a: 10, p: [[2, 'M9,4 Q8,2 5,2 Q1,2 1,8 Q1,14 5,14 Q9,14 9,11 L9,8 L5,8']] },
  H: { a: 10, p: [[2, 'M1,2 L1,14 M9,2 L9,14'], [1.5, 'M1,8 L9,8'], [1, 'M0,2 L2,2 M8,2 L10,2 M0,14 L2,14 M8,14 L10,14']] },
  I: { a: 6, p: [[2, 'M3,2 L3,14'], [1.5, 'M1,2 L5,2 M1,14 L5,14']] },
  J: { a: 8, p: [[2, 'M6,2 L6,11 Q6,14.5 3.5,14.5 Q1.5,14.5 1.5,12'], [1.5, 'M3,2 L8,2']] },
  K: { a: 10, p: [[2, 'M1,2 L1,14'], [2, 'M8,2 L2,8 L8,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  L: { a: 9, p: [[2, 'M1,2 L1,14'], [1.5, 'M1,14 L8,14'], [1, 'M0,2 L2,2']] },
  M: { a: 12, p: [[2, 'M1,14 L1,2 L6,9 L11,2 L11,14'], [1, 'M0,2 L2,2 M10,2 L12,2 M0,14 L2,14 M10,14 L12,14']] },
  N: { a: 10, p: [[2, 'M1,14 L1,2 L9,14 L9,2'], [1, 'M0,2 L2,2 M8,2 L10,2 M0,14 L2,14 M8,14 L10,14']] },
  O: { a: 10, p: [[2, 'M5,2 Q9,2 9,8 Q9,14 5,14 Q1,14 1,8 Q1,2 5,2']] },
  P: { a: 9, p: [[2, 'M1,14 L1,2'], [2, 'M1,2 L6,2 Q9,2 9,5 Q9,8 6,8 L1,8'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  Q: { a: 10, p: [[2, 'M5,2 Q9,2 9,8 Q9,14 5,14 Q1,14 1,8 Q1,2 5,2'], [1.5, 'M7,11 L10,15']] },
  R: { a: 10, p: [[2, 'M1,14 L1,2'], [2, 'M1,2 L6,2 Q9,2 9,5 Q9,8 6,8 L1,8'], [2, 'M5,8 L9,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  S: { a: 9, p: [[2, 'M8,3 Q8,1 5,1.5 Q2,2 2,5 Q2,7.5 5,8 Q8,8.5 8,11 Q8,14 5,14 Q2,14 1.5,11']] },
  T: { a: 9, p: [[2, 'M4,2 L4,14'], [1.5, 'M1,2 L8,2'], [1, 'M3,14 L5,14']] },
  U: { a: 10, p: [[2, 'M1,2 L1,11 Q1,14.5 5,14.5 Q9,14.5 9,11 L9,2'], [1, 'M0,2 L2,2 M8,2 L10,2']] },
  V: { a: 10, p: [[2, 'M1,2 L5,14 L9,2'], [1, 'M0,2 L2,2 M8,2 L10,2']] },
  W: { a: 13, p: [[2, 'M1,2 L3,14 L6.5,6 L10,14 L12,2'], [1, 'M0,2 L2,2 M11,2 L13,2']] },
  X: { a: 9, p: [[2, 'M1,2 L8,14 M8,2 L1,14']] },
  Y: { a: 9, p: [[2, 'M1,2 L4.5,8 L8,2 M4.5,8 L4.5,14'], [1, 'M0,2 L2,2 M7,2 L9,2 M3.5,14 L5.5,14']] },
  Z: { a: 9, p: [[1.5, 'M1,2 L8,2 L1,14 L8,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  a: { a: 8, p: [[1.5, 'M5,6 Q7.5,6 7.5,10 Q7.5,14 5,14 Q2,14 2,10 Q2,6 5,6'], [2, 'M7.5,6 L7.5,14'], [1, 'M6.5,14 L8.5,14']] },
  b: { a: 8, p: [[2, 'M1,2 L1,14'], [1.5, 'M1,8 L4,8 Q7,8 7,11 Q7,14 4,14 L1,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  c: { a: 7, p: [[1.5, 'M6,7 Q5,6 3.5,6 Q1,6 1,10 Q1,14 3.5,14 Q5,14 6,13']] },
  d: { a: 8, p: [[1.5, 'M3,6 Q0.5,6 0.5,10 Q0.5,14 3,14 Q6,14 6,10 Q6,6 3,6'], [2, 'M6,2 L6,14'], [1, 'M5,2 L7,2 M5,14 L7,14']] },
  e: { a: 8, p: [[1.5, 'M6,10 L1.5,10 Q1.5,6 4,6 Q7,6 7,9 Q7,14 4,14 Q1,14 1,11']] },
  f: { a: 7, p: [[2, 'M4,2 Q3,2 3,4 L3,14'], [1.5, 'M1,6 L6,6'], [1, 'M2,14 L4,14']] },
  g: { a: 8, p: [[1.5, 'M5,6 Q7.5,6 7.5,10 Q7.5,14 5,14 Q2,14 2,10 Q2,6 5,6'], [2, 'M7.5,6 L7.5,16 Q7.5,18 5,18 Q3,18 2.5,16.5']] },
  h: { a: 8, p: [[2, 'M1,2 L1,14'], [1.5, 'M1,9 Q1,6 3.5,6 Q6,6 6,9 L6,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  i: { a: 5, p: [[2, 'M2.5,6 L2.5,14'], [2, 'D2.5,3'], [1, 'M1.5,14 L3.5,14']] },
  j: { a: 5, p: [[2, 'M2.5,6 L2.5,15 Q2.5,18 0.5,18'], [2, 'D2.5,3']] },
  k: { a: 8, p: [[2, 'M1,2 L1,14'], [2, 'M7,6 L3,10 L7,14'], [1, 'M0,2 L2,2 M0,14 L2,14']] },
  l: { a: 5, p: [[2, 'M2.5,2 L2.5,14'], [1, 'M1.5,14 L3.5,14']] },
  m: { a: 11, p: [[2, 'M1,6 L1,14'], [1.5, 'M1,9 Q1,6 3.5,6 Q5,6 5,9 L5,14 M5,9 Q5,6 7.5,6 Q10,6 10,9 L10,14'], [1, 'M0,6 L2,6 M0,14 L2,14']] },
  n: { a: 8, p: [[2, 'M1,6 L1,14'], [1.5, 'M1,9 Q1,6 3.5,6 Q6,6 6,9 L6,14'], [1, 'M0,6 L2,6 M0,14 L2,14']] },
  o: { a: 8, p: [[1.5, 'M4,6 Q7,6 7,10 Q7,14 4,14 Q1,14 1,10 Q1,6 4,6']] },
  p: { a: 8, p: [[2, 'M1,6 L1,18'], [1.5, 'M1,9 L4,9 Q7,9 7,11.5 Q7,14 4,14 L1,14'], [1, 'M0,6 L2,6']] },
  q: { a: 8, p: [[1.5, 'M3,6 Q0.5,6 0.5,10 Q0.5,14 3,14 Q6,14 6,10 Q6,6 3,6'], [2, 'M6,6 L6,18'], [1, 'M5,6 L7,6']] },
  r: { a: 7, p: [[2, 'M1,6 L1,14'], [1.5, 'M1,9 Q1,6 3,6 Q5,6 5.5,8'], [1, 'M0,6 L2,6 M0,14 L2,14']] },
  s: { a: 7, p: [[1.5, 'M6,7.5 Q6,6 4,6 Q2,6 2,8 Q2,10 4,10 Q6,10 6,12 Q6,14 4,14 Q2,14 1.5,12.5']] },
  t: { a: 7, p: [[2, 'M3.5,2 L3.5,14 Q3.5,15.5 2.5,15.5'], [1.5, 'M1,6 L6,6'], [1, 'M2.5,15.5 L4.5,15.5']] },
  u: { a: 8, p: [[1.5, 'M1,6 L1,11 Q1,14 4,14 Q7,14 7,11 L7,6'], [1, 'M0,6 L2,6 M6,6 L8,6']] },
  v: { a: 8, p: [[1.5, 'M1,6 L4,14 L7,6']] },
  w: { a: 11, p: [[1.5, 'M1,6 L2.5,14 L5.5,8 L8.5,14 L10,6']] },
  x: { a: 7, p: [[1.5, 'M1,6 L6,14 M6,6 L1,14']] },
  y: { a: 8, p: [[1.5, 'M1,6 L4,13 L7,6 M4,13 L4,16 Q4,18 2,18']] },
  z: { a: 7, p: [[1.5, 'M1,6 L6,6 L1,14 L6,14']] },
  '0': { a: 8, p: [[2, 'M4,2 Q7,2 7,8 Q7,14 4,14 Q1,14 1,8 Q1,2 4,2']] },
  '1': { a: 8, p: [[2, 'M5,2 L5,14'], [1.5, 'M2,4.5 L5,2'], [1, 'M3,14 L7,14']] },
  '2': { a: 8, p: [[2, 'M1,4 Q1,2 4,2 Q7,2 7,5 Q7,8 4,9.5 L1,14 L7,14']] },
  '3': { a: 8, p: [[2, 'M2,3 Q3,2 5,2 Q7,2 7,5 Q7,8 4.5,8 Q7,8 7,11 Q7,14 4,14 Q1.5,14 1,11.5']] },
  '4': { a: 8, p: [[2, 'M5,2 L1,10 L6,10 M5,2 L5,14']] },
  '5': { a: 8, p: [[2, 'M6,2 L1.5,2 L1.5,8 Q1.5,8 4,8 Q7,8 7,11 Q7,14 4,14 Q1.5,14 1,11.5']] },
  '6': { a: 8, p: [[2, 'M6,4 Q5,2 3,2 Q1,3 1,8 Q1,14 4,14 Q7,14 7,11 Q7,8 4,8 Q1.5,8 1.5,10']] },
  '7': { a: 8, p: [[2, 'M1,2 L7,2 L3,14']] },
  '8': { a: 8, p: [[2, 'M4,2 Q7,2 7,5 Q7,8 4,8 Q1,8 1,5 Q1,2 4,2 M4,8 Q7,8 7,11 Q7,14 4,14 Q1,14 1,11 Q1,8 4,8']] },
  '9': { a: 8, p: [[2, 'M2,12 Q3,14 5,14 Q7,13 7,8 Q7,2 4,2 Q1,2 1,5 Q1,8 4,8 Q6.5,8 6.5,6']] },
  ' ': { a: 4, p: [] },
  '.': { a: 4, p: [[2, 'D2,13']] },
  ',': { a: 4, p: [[2, 'D2,13'], [1.5, 'M2.5,14 L1,17']] },
  ':': { a: 4, p: [[2, 'D2,6'], [2, 'D2,12']] },
  ';': { a: 4, p: [[2, 'D2,6'], [2, 'D2,12'], [1.5, 'M2.5,13.5 L1,16.5']] },
  '!': { a: 4, p: [[2, 'M2,2 L2,10'], [2, 'D2,13']] },
  '?': { a: 7, p: [[1.5, 'M2,5 Q2,2 4.5,2 Q7,2 7,5 Q7,7 5,8 Q4,8.5 4,10'], [2, 'D4,13']] },
  "'": { a: 3, p: [[2, 'M2,2 L1.5,5']] },
  '"': { a: 5, p: [[2, 'M1.5,2 L1,5 M4,2 L3.5,5']] },
  '-': { a: 6, p: [[1.5, 'M1,8 L5,8']] },
  '—': { a: 10, p: [[1.5, 'M1,8 L9,8']] },
  '(': { a: 5, p: [[1.5, 'M4,2 Q2,5 2,8 Q2,11 4,14']] },
  ')': { a: 5, p: [[1.5, 'M1,2 Q3,5 3,8 Q3,11 1,14']] },
  '/': { a: 6, p: [[1.5, 'M5,2 L1,14']] },
  '%': { a: 9, p: [[1.5, 'M6,2 L1,14'], [1.5, 'M2,2 Q3.5,2 3.5,4 Q3.5,6 2,6 Q0.5,6 0.5,4 Q0.5,2 2,2'], [1.5, 'M7,10 Q8.5,10 8.5,12 Q8.5,14 7,14 Q5.5,14 5.5,12 Q5.5,10 7,10']] },
  '+': { a: 7, p: [[1.5, 'M3.5,4 L3.5,12 M1,8 L6,8']] },
  '=': { a: 7, p: [[1.5, 'M1,6 L6,6 M1,10 L6,10']] },
  $: { a: 8, p: [[1.5, 'M6,4 Q6,2 4,2 Q1,2 1,5 Q1,8 4,8 Q7,8 7,11 Q7,14 4,14 Q1,14 1,11'], [1.5, 'M4,1 L4,15']] },
  '#': { a: 9, p: [[1.5, 'M3,1 L2.5,15 M6,1 L5.5,15 M1,5 L8,5 M1,10 L8,10']] },
  '·': { a: 4, p: [[2, 'D2,8']] },
  '•': { a: 4, p: [[2.5, 'D2,8']] },
  '✓': { a: 8, p: [[2, 'M1,9 L3,12 L7,3']] },
  '✗': { a: 8, p: [[2, 'M1,4 L7,12 M7,4 L1,12']] },
  '’': { a: 3, p: [[2, 'M2,2 L1.5,5']] },
};

// Tokenise a path string into [cmd, ...numbers] steps.
function parsePath(d) {
  const toks = d.match(/[MLQD]|-?\d+(?:\.\d+)?/g) || [];
  const steps = [];
  let i = 0;
  while (i < toks.length) {
    const cmd = toks[i++];
    if (cmd === 'M' || cmd === 'L') {
      steps.push([cmd, parseFloat(toks[i++]), parseFloat(toks[i++])]);
    } else if (cmd === 'Q') {
      steps.push([cmd, parseFloat(toks[i++]), parseFloat(toks[i++]), parseFloat(toks[i++]), parseFloat(toks[i++])]);
    } else if (cmd === 'D') {
      steps.push([cmd, parseFloat(toks[i++]), parseFloat(toks[i++])]);
    }
  }
  return steps;
}

// Expand a parsed path into a list of points (in grid units).
function flatten(steps) {
  const pts = [];
  let cx = 0;
  let cy = 0;
  let start = null;
  for (const s of steps) {
    if (s[0] === 'M') {
      cx = s[1];
      cy = s[2];
      start = [cx, cy];
      pts.push(['M', cx, cy]);
    } else if (s[0] === 'L') {
      pts.push(['L', s[1], s[2]]);
      cx = s[1];
      cy = s[2];
    } else if (s[0] === 'Q') {
      const [, qx, qy, x, y] = s;
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const mt = 1 - t;
        pts.push(['L',
          mt * mt * cx + 2 * mt * t * qx + t * t * x,
          mt * mt * cy + 2 * mt * t * qy + t * t * y]);
      }
      cx = x;
      cy = y;
    } else if (s[0] === 'D') {
      pts.push(['D', s[1], s[2]]);
    }
  }
  return { pts, start };
}

export function createFont(pen) {
  const { set, line, circle } = pen;

  // Draw one thick segment between two pixel points.
  function thickLine(x0, y0, x1, y1, wPx, c) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const half = Math.max(0, (wPx - 1) / 2);
    for (let o = -Math.ceil(half); o <= Math.ceil(half); o++) {
      const ox = Math.round(nx * o);
      const oy = Math.round(ny * o);
      line(Math.round(x0) + ox, Math.round(y0) + oy, Math.round(x1) + ox, Math.round(y1) + oy, c);
    }
    // Round the caps.
    const r = Math.max(0, Math.floor(wPx / 2));
    if (r > 0) {
      circle(Math.round(x0), Math.round(y0), r, c);
      circle(Math.round(x1), Math.round(y1), r, c);
    }
  }

  function drawGlyph(ch, x, y, s, c, bold) {
    const g = GLYPHS[ch];
    if (!g) return 0;
    const wScale = bold ? 1.45 : 1;
    for (const [w, d] of g.p) {
      const { pts } = flatten(parsePath(d));
      let px = null;
      let py = null;
      let penDown = false;
      for (const pt of pts) {
        if (pt[0] === 'M') {
          // A move starts a new subpath: the pen is down at the new
          // point, so the next L/Q segment draws from here.
          px = x + pt[1] * s;
          py = y + pt[2] * s;
          penDown = true;
        } else if (pt[0] === 'D') {
          const r = Math.max(1, Math.round((w * wScale * s) / 2));
          circle(Math.round(x + pt[1] * s), Math.round(y + pt[2] * s), r, c);
          penDown = false;
        } else {
          const nx = x + pt[1] * s;
          const ny = y + pt[2] * s;
          if (px !== null && penDown) {
            thickLine(px, py, nx, ny, Math.max(1, w * wScale * s), c);
          }
          px = nx;
          py = ny;
          penDown = true;
        }
      }
    }
    return g.a * s;
  }

  function textWidth(str, s) {
    let w = 0;
    for (const ch of String(str)) {
      const g = GLYPHS[ch];
      w += (g ? g.a : 4) * s;
    }
    return w;
  }

  // x,y = top-left of the cap-height box. s = px per grid unit.
  // Cap height is 12*s px; descenders reach y + 18*s.
  function drawText(str, x, y, s, c, bold = false) {
    let cx = x;
    for (const ch of String(str)) {
      cx += drawGlyph(ch, cx, y, s, c, bold);
    }
    return cx;
  }

  function drawTextCentered(str, cx, y, s, c, bold = false) {
    return drawText(str, cx - textWidth(str, s) / 2, y, s, c, bold);
  }

  function drawTextRight(str, xRight, y, s, c, bold = false) {
    return drawText(str, xRight - textWidth(str, s), y, s, c, bold);
  }

  // Greedy word wrap on the proportional font. Returns lines.
  function wrap(str, maxW, s) {
    const words = String(str).split(/\s+/).filter(Boolean);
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

  function drawBlock(str, x, y, maxW, s, c, lineH, bold = false) {
    const lines = wrap(str, maxW, s);
    for (let k = 0; k < lines.length; k++) {
      drawText(lines[k], x, y + k * lineH, s, c, bold);
    }
    return lines.length;
  }

  return { drawGlyph, drawText, drawTextCentered, drawTextRight, textWidth, wrap, drawBlock, GLYPHS };
}
