// Exercise silhouettes, drawn from the per-frame joints of js/moves.js.
// Every shape is an absolute M/L/Q/C path recomputed for each frame, so SMIL can morph it
// (Safari only animates `d` between paths of identical structure).
import { esc } from './charts.js';

const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const mul = (a, s) => [a[0] * s, a[1] * s];
const len = a => Math.hypot(a[0], a[1]);
const nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
const perp = d => [-d[1], d[0]]; // limb pointing down → points back; torso pointing up → points to the chest
const lerp = (a, b, t) => a + (b - a) * t;
const mid = (a, b) => mul(add(a, b), 0.5);
const r1 = n => Math.round(n * 10) / 10;
let box = null; // [x1, y1, x2, y2] of the drawing being made: drawFigure opens it, every point written into a path grows it
const fit = (x, y) => { if (box) { box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y); } };
const P = p => { const x = r1(p[0]), y = r1(p[1]); fit(x, y); return `${x} ${y}`; };
const K = 0.5523; // cubic handle for a quarter circle

// Tapered capsule A→B; bulgeL swells the +perp side, bulgeR the −perp side, at fraction `at`.
function capsule(A, B, rA, rB, bulgeL = 0, bulgeR = 0, at = 0.45) {
  const d = nrm(sub(B, A)), n = perp(d), L = len(sub(B, A));
  const m = add(A, mul(d, L * at)), rm = lerp(rA, rB, at);
  const cL = add(m, mul(n, rm + 2 * bulgeL)), cR = add(m, mul(n, -(rm + 2 * bulgeR)));
  const aL = add(A, mul(n, rA)), aR = add(A, mul(n, -rA)), bL = add(B, mul(n, rB)), bR = add(B, mul(n, -rB));
  const bT = add(B, mul(d, rB)), aT = add(A, mul(d, -rA));
  return `M${P(aL)}Q${P(cL)} ${P(bL)}`
    + `C${P(add(bL, mul(d, rB * K)))} ${P(add(bT, mul(n, rB * K)))} ${P(bT)}`
    + `C${P(add(bT, mul(n, -rB * K)))} ${P(add(bR, mul(d, rB * K)))} ${P(bR)}`
    + `Q${P(cR)} ${P(aR)}`
    + `C${P(add(aR, mul(d, -rA * K)))} ${P(add(aT, mul(n, -rA * K)))} ${P(aT)}`
    + `C${P(add(aT, mul(n, rA * K)))} ${P(add(aL, mul(d, -rA * K)))} ${P(aL)}Z`;
}
// One side of a capsule (side +1 = +perp, −1 = −perp), for a muscle on that side of a limb.
function half(A, B, rA, rB, side, bulge = 0, at = 0.45) {
  const d = nrm(sub(B, A)), n = mul(perp(d), side), L = len(sub(B, A));
  const c = add(add(A, mul(d, L * at)), mul(n, lerp(rA, rB, at) + 2 * bulge));
  return `M${P(A)}L${P(B)}L${P(add(B, mul(n, rB)))}Q${P(c)} ${P(add(A, mul(n, rA)))}Z`;
}
// Smooth closed outline through the midpoints of a polygon.
function blob(pts) {
  let d = `M${P(mid(pts.at(-1), pts[0]))}`;
  pts.forEach((p, i) => { d += `Q${P(p)} ${P(mid(p, pts[(i + 1) % pts.length]))}`; });
  return `${d}Z`;
}
function disc([x, y], r) {
  const c = r * K;
  return `M${P([x + r, y])}C${P([x + r, y + c])} ${P([x + c, y + r])} ${P([x, y + r])}C${P([x - c, y + r])} ${P([x - r, y + c])} ${P([x - r, y])}`
    + `C${P([x - r, y - c])} ${P([x - c, y - r])} ${P([x, y - r])}C${P([x + c, y - r])} ${P([x + r, y - c])} ${P([x + r, y])}Z`;
}
const segment = (a, b) => `M${P(a)}L${P(b)}`;

// The drawing's bounding box padded by 4, widened to the 6:5 frame of every picture slot.
export function frameBox(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x1 = Math.min(...xs) - 4, x2 = Math.max(...xs) + 4, y1 = Math.min(...ys) - 4, y2 = Math.max(...ys) + 4;
  let w = x2 - x1, h = y2 - y1;
  if (w / h > 1.2) h = w / 1.2; else w = h * 1.2;
  return [r1((x1 + x2 - w) / 2), r1((y1 + y2 - h) / 2), r1(w), r1(h)];
}
const pointsOf = d => { // absolute M/L/H/V/Q/C only, as every path here and in the scenes is
  const out = []; let x = 0, y = 0;
  for (const [, c, args] of d.matchAll(/([MLHVQCZ])([^MLHVQCZ]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map(Number);
    if (c === 'H') n.forEach(v => out.push([x = v, y]));
    else if (c === 'V') n.forEach(v => out.push([x, y = v]));
    else for (let i = 0; i + 1 < n.length; i += 2) out.push([x = n[i], y = n[i + 1]]);
  }
  return out;
};

// Side-view torso: [fraction hip→shoulder, offset] (offset > 0 = chest side).
const TORSO = [[-0.13, 3.2], [-0.02, 4.6], [0.25, 4.0], [0.5, 4.7], [0.72, 6.6], [0.9, 5.6], [1.03, 3.6],
  [1.06, -3.0], [0.92, -5.8], [0.65, -5.7], [0.4, -4.1], [0.18, -4.6], [0.02, -5.7], [-0.13, -3.4]];
const REGIONS = {
  chest: [[0.5, 4.3], [0.62, 5.9], [0.75, 6.5], [0.88, 5.8], [0.99, 4.2], [0.97, 0.8], [0.5, 1.2]],
  abs: [[0.06, 4.4], [0.28, 3.9], [0.48, 4.5], [0.48, 1.4], [0.06, 1.4]],
  lats: [[0.42, -4.3], [0.62, -5.6], [0.82, -5.9], [0.9, -5.5], [0.86, -1.4], [0.42, -1.4]],
  traps: [[0.86, -5.4], [1.02, -3.6], [1.08, -2.0], [0.98, -1.0], [0.86, -1.8]],
  lowback: [[0.14, -4.5], [0.36, -4.1], [0.46, -4.4], [0.46, -1.4], [0.14, -1.4]],
  glutes: [[-0.13, -3.4], [-0.02, -5.8], [0.12, -5.6], [0.22, -4.3], [0.2, -1.2], [-0.08, -0.6]],
};
// Head in [toward the chest, toward the crown] units around the head joint.
const HEAD = [[0.4, 6.3], [4.3, 4.6], [5.2, 1.6], [6.5, -0.4], [5.3, -1.6], [5.0, -4.2], [2.0, -5.8], [-2.4, -4.6], [-5.2, -0.9], [-4.7, 3.3], [-2.3, 5.8]];
const HAIR = [[-2.3, 5.9], [0.4, 6.5], [3.4, 5.4], [2.4, 4.0], [-1.0, 3.6], [-3.6, 1.6], [-5.3, 0.4], [-5.0, 3.2]];
// Muscle id → drawn part(s) (side view): the side of the shoulder is the whole cap. Adductors sit on the inner thigh: hidden from the side.
const PART = { pecs: 'chest', abs: 'abs', obliques: 'abs', lats: 'lats', traps: 'traps', lower_back: 'lowback',
  glutes: 'glutes', delts_front: 'deltF', delts_side: ['deltF', 'deltB'], delts_rear: 'deltB', biceps: 'bic', triceps: 'tri', forearms: 'fore',
  quads: 'quad', hamstrings: 'ham', calves: 'calf' };

// Front view (m.a.sym): a symmetric body. Torso halves are [fraction hip→shoulder, offset toward the
// near side]; the far side is their mirror image.
const TORSO_F = [[1.04, 2.8], [1.0, 8.6], [0.95, 11.4], [0.8, 10.6], [0.6, 8.4], [0.4, 6.8], [0.2, 7.0], [0.0, 7.3], [-0.12, 6.0], [-0.17, 1.4]];
const REGIONS_F = {
  chest: [[0.97, 0.7], [0.99, 5.6], [0.93, 9.6], [0.8, 10.0], [0.72, 7.6], [0.69, 3.0], [0.73, 0.7]],
  obl: [[0.62, 3.6], [0.64, 8.0], [0.46, 7.1], [0.3, 6.8], [0.12, 6.9], [0.1, 3.8], [0.36, 3.4]],
  lats: [[0.86, 9.0], [0.84, 10.8], [0.7, 10.0], [0.56, 8.2], [0.62, 7.4], [0.76, 8.4]],
  traps: [[1.04, 2.9], [1.01, 6.2], [0.98, 9.2], [0.93, 8.6], [0.95, 5.5], [0.98, 3.0]],
  hipside: [[0.22, 6.2], [0.16, 7.0], [0.02, 7.4], [-0.1, 6.2], [0.02, 5.6], [0.12, 5.6]],
};
const ABS_F = [[0.62, -2.6], [0.62, 2.6], [0.36, 2.8], [0.08, 2.3], [0.02, 0], [0.08, -2.3], [0.36, -2.8]];
const HEAD_F = [[0, 6.4], [3.4, 5.6], [4.6, 2.4], [4.5, -1.2], [3.6, -4.2], [1.6, -6.0], [-1.6, -6.0], [-3.6, -4.2], [-4.5, -1.2], [-4.6, 2.4], [-3.4, 5.6]];
const HAIR_F = [[-4.6, 2.2], [-4.4, 4.6], [-2.4, 6.6], [0, 7.0], [2.4, 6.6], [4.4, 4.6], [4.6, 2.2], [3.6, 3.6], [1.4, 4.2], [-1.4, 4.2], [-3.6, 3.6]];
// Seen from the front, the side and rear delts are the same shoulder cap and the glutes' visible part is the outer hip
// (torso side and top of the outer thigh).
const PART_F = { pecs: 'chest', abs: 'abs', obliques: 'obl', lats: 'lats', traps: 'traps', glutes: 'hipside',
  delts_front: 'delt', delts_side: 'delt', delts_rear: 'delt', biceps: 'bic', forearms: 'fore', quads: 'quad', adductors: 'add', calves: 'calf' };
const mirror = poly => poly.map(([s, o]) => [s, -o]);

// Where the limb chains hang: from the front, two shoulders across the spine and two level hips.
export function limbRoots(m, j) {
  if (!m.a.sym) return { sh: j.sh, sh2: j.sh, hip: j.hip, hip2: j.hip };
  const k = m.size ?? 1, n = perp(nrm(sub(j.sh, j.hip)));
  return { sh: add(j.sh, mul(n, 9.5 * k)), sh2: add(j.sh, mul(n, -9.5 * k)), hip: add(j.hip, [4.4 * k, 0]), hip2: add(j.hip, [-4.4 * k, 0]) };
}

// Unit vector from the spine toward the chest. Poses are built facing right; a face-down pose
// with the head on the left (push-up, plank…) sets `flip` so the chest turns to the floor.
export const chestDir = (m, j) => mul(perp(nrm(sub(j.sh, j.hip))), m.flip ? -1 : 1);
const backOf = (j, d) => { const v = nrm(sub(j.sh, j.hip)); return [j.sh[0] + d * v[1], j.sh[1] - d * v[0]]; };
// Load shown at a point: [point(j), size, layer, shape]; 'mid' sits behind the near arm, 'front' over everything.
const fist = (el, ha) => (j, k) => add(j[ha], mul(nrm(sub(j[ha], j[el])), 1.2 * k)); // middle of the hand
const LOADS = {
  bar: [j => j.ha, 7.5, 'mid', 'plate'], back: [j => backOf(j, 5), 7.5, 'mid', 'plate'], front: [j => backOf(j, -5), 6.5, 'mid', 'plate'],
  hipbar: [j => [j.hip[0], j.hip[1] - 7], 7, 'mid', 'plate'], db: [fist('el', 'ha'), 3.5, 'front', 'db'], db2: [fist('el2', 'ha2'), 3.5, 'front', 'db'], // end-on, over the fist
  kb: [j => j.ha, 4.5, 'mid', 'kb'], wheel: [j => j.ha, 4.5, 'mid', 'wheel'], grip: [j => j.ha, 2.6, 'front', 'grip'], grip2: [j => j.ha2, 2.6, 'front', 'grip'],
  ankle: [j => j.an, 3.5, 'front', 'pad'], knee: [j => j.kn, 4, 'front', 'pad'], knee2: [j => j.kn2, 4, 'front', 'pad'],
  elbow: [j => j.el, 3.5, 'front', 'pad'], elbow2: [j => j.el2, 3.5, 'front', 'pad'],
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const SCENE_ORDER = { 'fg-edge': 0, 'fg-rod': 1, 'fg-pad': 2 }; // every outline under every frame piece, pads on top

export function drawFigure(m, fs, { animate = true, label = '', muscles = null } = {}) {
  const k = m.size ?? 1, F = m.flip ? -1 : 1, front = !!m.a.sym, parts = front ? PART_F : PART;
  const hi = {};
  for (const [list, cls] of [[muscles?.secondary, 'fg-hi2'], [muscles?.primary, 'fg-hi1']]) // a muscle may cover several drawn parts
    for (const mu of list ?? []) if (Object.hasOwn(parts, mu)) for (const p of [parts[mu]].flat()) hi[p] = cls;
  const uniq = [...new Set(fs)], order = fs.map(j => uniq.indexOf(j)); // a back-and-forth move repeats its frames: draw each once
  // Each limb chain moves with its root (no move from the side).
  fs = uniq.map(j => {
    const r = limbRoots(m, j), o = { ...j, sh1: r.sh, sh2: r.sh2, hip1: r.hip, hip2: r.hip2 };
    for (const [names, root, from] of [[['el', 'ha'], r.sh, j.sh], [['el2', 'ha2'], r.sh2, j.sh], [['kn', 'an', 'toe'], r.hip, j.hip], [['kn2', 'an2', 'toe2'], r.hip2, j.hip]])
      for (const n of names) o[n] = add(j[n], sub(root, from));
    return o;
  });

  box = [Infinity, Infinity, -Infinity, -Infinity];
  const layers = { back: [], body: [], mid: [], front: [] };
  let layer = 'body';
  const el = (cls, fn) => {
    const once = fs.map(fn), ds = order.map(i => once[i]);
    const a = animate && ds.some(d => d !== ds[0]) ? `<animate attributeName="d" dur="2.6s" repeatCount="indefinite" values="${ds.join(';')}"/>` : '';
    layers[layer].push(`<path class="${cls}" d="${ds[0]}">${a}</path>`);
  };
  // A part: one filled, outlined path; with a worked muscle, fill + muscle + outline on top.
  const part = (shape, muscleShapes = [], far = false) => {
    const on = far ? [] : muscleShapes.filter(([key]) => hi[key]);
    if (!on.length) return el(far ? 'fg-far' : 'fg-body', shape);
    el('fg-body', shape);
    for (const [key, fn] of on) el(hi[key], fn);
    el('fg-line', shape);
  };

  const torsoAt = (j, [s, o]) => {
    const t = nrm(sub(j.sh, j.hip));
    return add(add(j.hip, mul(t, s * len(sub(j.sh, j.hip)))), mul(perp(t), o * k * F));
  };
  // Front torso: the pelvis stays level while the chest follows the spine (side bends, twists).
  const torsoF = (j, [s, o]) => {
    const t = nrm(sub(j.sh, j.hip)), w = Math.min(Math.max((s - 0.1) / 0.6, 0), 1);
    return add(add(j.hip, mul(t, s * len(sub(j.sh, j.hip)))), mul(nrm(add([1 - w, 0], mul(perp(t), w))), o * k));
  };
  const headAt = (j, [f, u]) => { const t = nrm(sub(j.sh, j.hip)); return add(add(j.head, mul(t, u * k)), mul(perp(t), f * k * F)); };
  // Limb sides: +perp is the back of a limb in a right-facing pose.
  const limb = (A, B, rA, rB, back, front, at) => (F > 0 ? capsule(A, B, rA, rB, back, front, at) : capsule(A, B, rA, rB, front, back, at));
  const heel = (an, toe) => add(an, mul(sub(an, toe), 0.25));
  const handEnd = (el2, ha) => add(ha, mul(nrm(sub(ha, el2)), 2.4 * k));
  const R = { ua: [3.2, 2.3], fa: [2.2, 1.6], th: [4.4, 2.8], sh: [2.7, 1.7] };
  const leg = (hip, kn, an, toe, far, inner) => {
    if (front) { // seen from the front: quads over the whole thigh, adductors on its inner half
      const th = j => capsule(j[hip], j[kn], R.th[0] * k, R.th[1] * k, 0.7 * k, 0.7 * k), sh = j => capsule(j[kn], j[an], R.sh[0] * k, R.sh[1] * k, 0.6 * k, 0.6 * k, 0.3);
      const upper = j => half(j[hip], mid(j[hip], j[kn]), R.th[0] * k, lerp(R.th[0], R.th[1], 0.5) * k, -inner, 0.7 * k);
      part(th, [['quad', th], ['add', j => half(j[hip], j[kn], R.th[0] * k, R.th[1] * k, inner, 0.7 * k)], ['hipside', upper]]);
      part(sh, [['calf', sh]]);
      part(j => capsule(j[an], add(j[an], mul(sub(j[toe], j[an]), 0.5)), 2.0 * k, 1.6 * k));
      return;
    }
    part(j => limb(j[hip], j[kn], R.th[0] * k, R.th[1] * k, 0.5 * k, 0.9 * k),
      [['quad', j => half(j[hip], j[kn], R.th[0] * k, R.th[1] * k, -F, 0.9 * k)], ['ham', j => half(j[hip], j[kn], R.th[0] * k, R.th[1] * k, F, 0.5 * k)]], far);
    part(j => limb(j[kn], j[an], R.sh[0] * k, R.sh[1] * k, 1.0 * k, 0.1 * k, 0.3),
      [['calf', j => half(j[kn], j[an], R.sh[0] * k, R.sh[1] * k, F, 1.0 * k, 0.3)]], far);
    part(j => capsule(heel(j[an], j[toe]), j[toe], 2.0 * k, 1.4 * k), [], far);
  };
  const arm = (sh, el2, ha, far) => {
    const up = j => capsule(j[sh], j[el2], R.ua[0] * k, R.ua[1] * k, 0.6 * k, 0.6 * k);
    part(up, front ? [['bic', up]]
      : [['bic', j => half(j[sh], j[el2], R.ua[0] * k, R.ua[1] * k, -F, 0.6 * k)], ['tri', j => half(j[sh], j[el2], R.ua[0] * k, R.ua[1] * k, F, 0.6 * k)]], far);
    if (!far) { // the shoulder cap wraps the top of the upper arm, so it goes on top
      const cap = j => [j[sh], add(j[sh], mul(nrm(sub(j[el2], j[sh])), 6 * k))], delt = j => capsule(...cap(j), 3.9 * k, 3.0 * k);
      part(delt, front ? [['delt', delt]]
        : [['deltF', j => half(...cap(j), 3.9 * k, 3.0 * k, -F)], ['deltB', j => half(...cap(j), 3.9 * k, 3.0 * k, F)]]);
    }
    part(j => capsule(j[el2], j[ha], R.fa[0] * k, R.fa[1] * k, 0.5 * k, 0.5 * k, 0.3),
      [['fore', j => capsule(j[el2], j[ha], R.fa[0] * k, R.fa[1] * k, 0.5 * k, 0.5 * k, 0.3)]], far);
    part(j => capsule(j[ha], handEnd(j[el2], j[ha]), 1.9 * k, 1.6 * k), [], far);
  };

  // Equipment (spec item 3): plates, dumbbells, pads, cables with their weight stack, machine levers, leg-press sled.
  const SHAPE = {
    plate: (c, r) => disc(c, r) + disc(c, r * 0.62) + disc(c, r * 0.2), // rim, ring, hub
    db: (c, r) => disc(c, r) + disc(c, r * 0.55),
    kb: (c, r) => disc(add(c, [0, r * 0.95]), r) + disc(c, r * 0.6), // bell hanging under its handle
    wheel: (c, r) => disc(c, r) + disc(c, r * 0.6) + disc(c, r * 0.22),
    grip: (c, r) => capsule(add(c, [0, -r]), add(c, [0, r]), r * 0.46, r * 0.46),
    pad: (c, r) => (front ? capsule(add(c, [0, -r]), add(c, [0, r]), r * 0.75, r * 0.75) : disc(c, r) + disc(c, r * 0.26)),
  };
  for (const pr of m.props ?? []) {
    if (pr === 'bar' && front) { // from the front the bar runs across both hands, plates edge-on at its ends
      layer = 'mid';
      const c = j => mid(j.ha, j.ha2);
      el('fg-metal', j => capsule(add(c(j), [-32 * k, 0]), add(c(j), [32 * k, 0]), 0.9 * k, 0.9 * k));
      for (const sd of [-1, 1]) el('fg-metal', j => [[27, 7.5], [24.4, 5.5]].map(([x, h]) => capsule(add(c(j), [sd * x * k, -h * k]), add(c(j), [sd * x * k, h * k]), 1.4 * k, 1.4 * k)).join(''));
    } else if (typeof pr === 'string') {
      const [at, size, where, shape] = LOADS[pr];
      layer = where; el('fg-metal', j => SHAPE[shape](at(j, k), size * k));
    } else if (pr.cable) {
      const pul = pr.cable, end = j => j[pr.to ?? 'ha'], rest = Math.min(...fs.map(j => len(sub(end(j), pul))));
      layer = 'back';
      if (pul[0] <= 24 || pul[0] >= 96) { // a column at the edge: its stack rises by the cable's extra length
        const cx = pul[0] + (pul[0] >= 96 ? 5 : -5), lift = j => Math.min(16, len(sub(end(j), pul)) - rest);
        el('fg-gear', () => [[[cx - 6, 92], [cx - 6, 6]], [[cx + 6, 92], [cx + 6, 6]], [[cx - 6, 6], [cx + 6, 6]]].map(([a, b]) => capsule(a, b, 1.3, 1.3)).join(''));
        el('fg-cable', j => `M${P(pul)}L${P([pul[0], 9.5])}L${P([cx, 9.5])}L${P([cx, 67.1 - lift(j)])}`);
        for (let i = 0; i < 7; i++) el('fg-stack', j => { const y = 89 - i * 3.4 - (i > 2 ? lift(j) : 0); return capsule([cx - 3, y], [cx + 3, y], 1.5, 1.5); });
      }
      el('fg-metal', () => disc(pul, 2.6) + disc(pul, 0.9));
      layer = 'mid'; el('fg-cable', j => segment(pul, end(j)));
      layer = 'front'; el('fg-metal', j => (pr.to ? disc(end(j), 1.8 * k) : SHAPE.grip(end(j), 2.6 * k)));
    } else if (pr.lever) {
      const pivot = typeof pr.lever === 'string' ? j => j[pr.lever] : () => pr.lever, end = j => j[pr.to ?? 'ha'];
      layer = 'back'; // behind the body, so a machine arm never crosses the face
      el('fg-gear', j => capsule(pivot(j), end(j), 1.8, 1.4));
      if (pr.horn) { // plate-loaded: a horn rigid with the lever, [along, across] from the handle, carries the plate
        const horn = j => { const u = nrm(sub(end(j), pivot(j))); return add(end(j), add(mul(u, pr.horn[0]), mul(perp(u), pr.horn[1]))); };
        el('fg-gear', j => capsule(end(j), horn(j), 1.4, 1.4));
        el('fg-metal', j => SHAPE.plate(horn(j), 7));
      }
      el('fg-metal', j => disc(pivot(j), 2.8) + disc(pivot(j), 1));
      layer = 'front'; el('fg-metal', j => (pr.to ? disc(end(j), 3 * k) + disc(end(j), 0.9 * k) : SHAPE.grip(end(j), 2.6 * k)));
    } else if (pr.sled) { // leg press: a platform against the soles, sliding along the rail with its plates
      const u = nrm(pr.sled), v = perp(u);
      const face = j => { const h = heel(j.an, j.toe), c = mid(h, j.toe); return add(c, mul(u, Math.max(dot(sub(h, c), u), dot(sub(j.toe, c), u)) + 2.2 * k)); };
      layer = 'back'; el('fg-metal', j => SHAPE.plate(add(face(j), add(mul(u, 7.5 * k), mul(v, -1.5 * k))), 6.5 * k));
      layer = 'front'; el('fg-gear', j => capsule(add(face(j), mul(v, -10 * k)), add(face(j), mul(v, 10 * k)), 1.6 * k, 1.6 * k));
    }
  }
  layer = 'body';
  if (front) { // both sides in full: legs behind the torso, arms in front of it
    leg('hip2', 'kn2', 'an2', 'toe2', false, -1);
    leg('hip1', 'kn', 'an', 'toe', false, 1);
    const sides = poly => j => blob(poly.map(p => torsoF(j, p))) + blob(mirror(poly).map(p => torsoF(j, p)));
    part(j => blob([...TORSO_F, ...mirror(TORSO_F).reverse()].map(p => torsoF(j, p))),
      [...Object.entries(REGIONS_F).map(([key, poly]) => [key, sides(poly)]), ['abs', j => blob(ABS_F.map(p => torsoF(j, p)))]]);
  } else {
    leg('hip2', 'kn2', 'an2', 'toe2', true);
    arm('sh2', 'el2', 'ha2', true);
    part(j => blob(TORSO.map(p => torsoAt(j, p))), Object.entries(REGIONS).map(([key, poly]) => [key, j => blob(poly.map(p => torsoAt(j, p)))]));
  }
  part(j => capsule(front ? torsoF(j, [0.96, 0]) : torsoAt(j, [0.96, 0]), j.head, 2.4 * k, 2.4 * k));
  part(j => blob((front ? HEAD_F : HEAD).map(p => headAt(j, p))));
  el('fg-hair', j => blob((front ? HAIR_F : HAIR).map(p => headAt(j, p))));
  const body = layers.body; layers.body = [];
  if (!front) leg('hip1', 'kn', 'an', 'toe', false);
  const nearLeg = layers.body; layers.body = [];
  if (front) arm('sh2', 'el2', 'ha2', false);
  arm('sh1', 'el', 'ha', false);

  const bits = (m.scene ?? '').match(/<path [^>]*\/>/g) ?? [];
  const rank = b => SCENE_ORDER[b.match(/class="([^"]*)"/)[1]] ?? 3;
  const scene = bits.sort((a, b) => rank(a) - rank(b)).join('');
  for (const [, cls, d] of scene.matchAll(/class="([^"]*)" d="([^"]+)"/g)) if (!cls.includes('cable')) for (const [px, py] of pointsOf(d)) fit(px, py);
  // The floor joins the frame only when something comes down to it (not under a hanging figure).
  if (box[3] > 88) box[3] = Math.max(box[3], 95);
  const [x, y, w, h] = frameBox([box.slice(0, 2), box.slice(2)]);
  box = null;
  return `<svg viewBox="${x} ${y} ${w} ${h}" class="move" role="img" aria-label="${esc(label)}">`
    + `<line class="fg-floor" x1="${x}" x2="${r1(x + w)}" y1="94" y2="94"/>${scene}`
    + layers.back.join('') + body.join('') + layers.mid.join('') + nearLeg.join('') + layers.body.join('') + layers.front.join('') + '</svg>';
}
