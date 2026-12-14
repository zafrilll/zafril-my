/**
 * Irregular convex polygon fracture.
 *
 * Pure geometry: no DOM, no globals, no randomness beyond Math.random. Takes a
 * rectangle and returns a set of convex polygons whose union is exactly that
 * rectangle (binary space partition: every step replaces one polygon with two
 * that share the cut line, so coverage is a property of the construction, not
 * something that needs to be checked afterwards).
 *
 * Coordinates are local to the fractured rectangle.
 */

const EPS = 1e-7;

/** Twice the signed area, then halved. Absolute value = area. */
export function polygonArea(poly) {
  let sum = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % n];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}

export function polygonCentroid(poly) {
  let twice = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % n];
    const cross = x1 * y2 - x2 * y1;
    twice += cross;
    cx += (x1 + x2) * cross;
    cy += (y1 + y2) * cross;
  }
  if (Math.abs(twice) < 1e-9) {
    const n = poly.length || 1;
    return [
      poly.reduce((s, p) => s + p[0], 0) / n,
      poly.reduce((s, p) => s + p[1], 0) / n,
    ];
  }
  return [cx / (3 * twice), cy / (3 * twice)];
}

function dedupe(poly) {
  const out = [];
  for (const point of poly) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) > 0.01) {
      out.push(point);
    }
  }
  if (out.length > 1) {
    const first = out[0];
    const last = out[out.length - 1];
    if (Math.hypot(first[0] - last[0], first[1] - last[1]) <= 0.01) out.pop();
  }
  return out;
}

/** Clip a polygon to one side of the line through (px,py) with normal (nx,ny). */
function clipHalfPlane(poly, px, py, nx, ny, keepNegative) {
  const dist = (p) => (p[0] - px) * nx + (p[1] - py) * ny;
  const out = [];
  for (let i = 0, n = poly.length; i < n; i += 1) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const da = dist(a);
    const db = dist(b);
    const aInside = keepNegative ? da <= EPS : da >= -EPS;
    const bInside = keepNegative ? db <= EPS : db >= -EPS;
    if (aInside) out.push(a);
    if (aInside !== bInside) {
      const t = da / (da - db);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  if (out.length < 3) return null;
  const clean = dedupe(out);
  return clean.length >= 3 ? clean : null;
}

/** Split a convex polygon by an infinite line through `point` at `angle`. */
export function splitPolygon(poly, point, angle) {
  const nx = -Math.sin(angle);
  const ny = Math.cos(angle);
  const negative = clipHalfPlane(poly, point[0], point[1], nx, ny, true);
  const positive = clipHalfPlane(poly, point[0], point[1], nx, ny, false);
  if (!negative || !positive) return [null, null];
  return [negative, positive];
}

function pointInPolygon(poly, x, y) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersects =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/** Angle that is at least 18 degrees away from both axes, so no rectangles. */
function chooseAngle() {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const angle = Math.random() * Math.PI;
    const deg = (angle * 180) / Math.PI;
    const fromAxis = Math.min(deg % 90, 90 - (deg % 90));
    if (fromAxis > 18) return angle;
  }
  return Math.PI / 4;
}

function chooseCut(poly, impact, minArea) {
  const [cx, cy] = polygonCentroid(poly);
  for (let attempt = 0; attempt < 12; attempt += 1) {
    let px;
    let py;
    if (attempt < 5 && impact) {
      // Bias the cut toward the impact point so shards are small near the
      // break and coarse toward the edges.
      const t = 0.2 + Math.random() * 0.55;
      px = cx + (impact[0] - cx) * t + (Math.random() - 0.5) * 48;
      py = cy + (impact[1] - cy) * t + (Math.random() - 0.5) * 48;
    } else {
      px = cx + (Math.random() - 0.5) * 90;
      py = cy + (Math.random() - 0.5) * 90;
    }
    if (!pointInPolygon(poly, px, py)) continue;
    const [a, b] = splitPolygon(poly, [px, py], chooseAngle());
    if (!a || !b) continue;
    if (polygonArea(a) < minArea || polygonArea(b) < minArea) continue;
    return [a, b];
  }
  return null;
}

function scoreIndex(polys, impact, diagonal) {
  let best = 0;
  let bestScore = -1;
  for (let i = 0; i < polys.length; i += 1) {
    const [cx, cy] = polygonCentroid(polys[i]);
    const distance = impact ? Math.hypot(cx - impact[0], cy - impact[1]) : diagonal;
    const proximity = 1 / (1 + distance / (diagonal * 0.22));
    const score = polygonArea(polys[i]) * (0.65 + 1.35 * proximity);
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}

/**
 * Fracture a rectangle into `count` convex polygons.
 *
 * @param {{width:number,height:number}} rect
 * @param {{count?:number, impact?:{x:number,y:number}}} options
 * @returns {Array<{points:number[][], bbox:{x:number,y:number,w:number,h:number},
 *                  centroid:[number,number], area:number}>}
 */
export function fracture(rect, options = {}) {
  const width = Math.max(1, rect.width);
  const height = Math.max(1, rect.height);
  const target = Math.max(4, Math.round(options.count || 24));
  // Accept {x, y}; internally the split logic works with [x, y] pairs.
  const impact = options.impact
    ? [Number(options.impact.x), Number(options.impact.y)]
    : null;
  const diagonal = Math.hypot(width, height);
  const minArea = width * height * 0.009;

  let polys = [
    [
      [0, 0],
      [width, 0],
      [width, height],
      [0, height],
    ],
  ];

  let guard = 0;
  while (polys.length < target && guard < target * 14) {
    guard += 1;
    const index = scoreIndex(polys, impact, diagonal);
    const cut = chooseCut(polys[index], impact, minArea);
    if (!cut) continue;
    polys.splice(index, 1, cut[0], cut[1]);
  }

  return polys.map((points) => {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const [x, y] of points) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
    return {
      points,
      bbox: { x: minX, y: minY, w: maxX - minX, h: maxY - minY },
      centroid: polygonCentroid(points),
      area: polygonArea(points),
    };
  });
}
