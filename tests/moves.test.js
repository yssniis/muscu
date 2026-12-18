import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, moveSVG, frames } from '../js/moves.js';
import { frameBox, chestDir, limbRoots, drawFigure } from '../js/figure.js';
import { EXERCISES } from '../js/data.js';

test('every built-in exercise has a move', () => {
  const missing = EXERCISES.filter(e => !MOVES[e.id]).map(e => e.id);
  assert.deepEqual(missing, []);
});

test('every frame keeps the body inside the picture and above the floor', () => {
  const bad = [];
  for (const [id, m] of Object.entries(MOVES)) {
    for (const [i, f] of frames(m).entries()) {
      for (const [joint, [x, y]] of Object.entries(f)) {
        const top = joint === 'head' ? y - 6 * (m.size ?? 1) : y;
        if (!(x >= 1 && x <= 119 && top >= 0 && y <= 91.5)) bad.push(`${id} frame ${i} ${joint} ${x.toFixed(1)},${y.toFixed(1)}`);
      }
    }
  }
  assert.deepEqual(bad.slice(0, 15), []);
});

test('moveSVG animates by default and is static on request, never NaN', () => {
  for (const m of Object.values(MOVES)) {
    const anim = moveSVG(m), still = moveSVG(m, { animate: false });
    assert.match(anim, /<animate/);
    assert.doesNotMatch(still, /<animate/);
    assert.doesNotMatch(anim + still, /NaN|undefined/);
  }
});

test('limbs keep their length while moving', () => {
  const len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  for (const f of frames(MOVES.bench)) assert.ok(Math.abs(len(f.sh, f.el) - 15) < 0.01);
});

test('label is escaped into the accessible name', () => {
  assert.match(moveSVG(MOVES.bench, { label: 'A & B' }), /aria-label="A &amp; B"/);
});

const shapes = svg => [...svg.matchAll(/values="([^"]+)"/g)].map(m => m[1].split(';'));
const sig = d => `${d.replace(/[^MLQCZ]/g, '')}:${d.match(/-?[\d.]+/g).length}`;
test('every animated shape keeps the same structure in every frame', () => {
  for (const [id, m] of Object.entries(MOVES)) for (const vs of shapes(moveSVG(m)))
    assert.equal(new Set(vs.map(sig)).size, 1, id);
});
test('drawings are framed 6:5 around every point they draw', () => {
  for (const [id, m] of Object.entries(MOVES)) {
    const svg = moveSVG(m), [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    assert.ok(Math.abs(w / h - 1.2) < 0.005, id);
    for (const d of [...svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).concat(shapes(svg).flat())) {
      if (/[HV]/.test(d)) continue; // static scene strokes may run to the edge
      const n = d.match(/-?[\d.]+/g).map(Number);
      for (let i = 0; i < n.length; i += 2) assert.ok(n[i] >= x - 0.5 && n[i] <= x + w + 0.5 && n[i + 1] >= y - 0.5 && n[i + 1] <= y + h + 0.5, `${id} ${n[i]},${n[i + 1]}`);
    }
  }
});
test('the frame is the drawing padded by 4 and widened to 6:5', () => {
  assert.deepEqual(frameBox([[10, 20], [50, 40]]), [6, 10, 48, 40]);
  assert.deepEqual(frameBox([[0, 0], [10, 50]]), [-29.8, -4, 69.6, 58]);
});
test('worked muscles are lime, others plain, and names are only lookup keys', () => {
  const svg = moveSVG(MOVES.bench, { muscles: { primary: ['pecs'], secondary: ['triceps'] } });
  assert.match(svg, /fg-hi1/); assert.match(svg, /fg-hi2/);
  assert.doesNotMatch(moveSVG(MOVES.bench), /fg-hi/);
  assert.doesNotMatch(moveSVG(MOVES.bench, { muscles: { primary: ['<img src=x>'], secondary: [] } }), /<img|fg-hi/);
});
test('a still drawing stays light enough for a list of 117', () => {
  for (const [id, m] of Object.entries(MOVES)) assert.ok(moveSVG(m, { animate: false }).length < 12000, id);
});
test('face-down exercises draw the chest toward the floor', () => {
  for (const id of ['pushup', 'plank', 'leg_curl']) assert.ok(chestDir(MOVES[id], frames(MOVES[id])[0])[1] > 0.5, id);
  assert.ok(chestDir(MOVES.back_extension, frames(MOVES.back_extension).at(8))[1] > 0.5);
  assert.ok(chestDir(MOVES.bench, frames(MOVES.bench)[0])[1] < -0.5);
});
test('every built-in exercise shows its primary muscle in lime', () => {
  for (const e of EXERCISES) assert.match(moveSVG(MOVES[e.id], { muscles: e }), /fg-hi1/, e.id);
  // the side of the shoulder is the whole cap seen from the side: front and back halves both lime
  assert.equal(moveSVG(MOVES.lateral_raise, { animate: false, muscles: { primary: ['delts_side'], secondary: [] } }).match(/fg-hi1/g)?.length, 2);
});
test('front-view limbs hang from two shoulders and two hips, side view from one', () => {
  const r = limbRoots(MOVES.lateral_raise, frames(MOVES.lateral_raise)[0]);
  assert.ok(Math.abs(r.sh[0] - r.sh2[0]) >= 12 && Math.abs(r.hip[0] - r.hip2[0]) >= 8);
  const s = limbRoots(MOVES.bench, frames(MOVES.bench)[0]);
  assert.deepEqual(s.sh, s.sh2);
});
test('a worked shoulder is drawn over its upper arm, so it shows', () => {
  for (const id of ['front_raise', 'lateral_raise']) {
    const svg = moveSVG(MOVES[id], { animate: false, muscles: { primary: ['delts_front'], secondary: [] } });
    // after the shoulder's lime come only its outline, the forearm and the hand
    assert.equal(svg.slice(svg.lastIndexOf('fg-hi1')).match(/class="fg-body"/g).length, 2, id);
  }
});
test('a cable machine weight stack rises with the pull', () => {
  const svg = moveSVG(MOVES.seated_row);
  assert.match(svg, /class="fg-stack"[^>]*>\s*<animate/);
});
test('a hanging figure is framed without the floor, so it is drawn bigger', () => {
  for (const id of ['pullup', 'chinup']) { // head above the bar at the top, feet well off the floor at the bottom
    const h = +moveSVG(MOVES[id]).match(/viewBox="([^"]+)"/)[1].split(' ')[3];
    assert.ok(h < 90, `${id} ${h}`);
  }
});
test('a dumbbell is drawn over the hand that holds it, so it shows', () => {
  const ids = Object.keys(MOVES).filter(id => MOVES[id].props?.some(p => p === 'db' || p === 'db2'));
  assert.ok(ids.length > 20, `${ids.length}`);
  for (const id of ids) {
    const svg = moveSVG(MOVES[id], { animate: false });
    assert.ok(svg.lastIndexOf('class="fg-metal"') > svg.lastIndexOf('class="fg-body"'), id);
  }
});
test('a limb takes the short way between its two poses', () => {
  // these really do swing past half a turn: curls up in front, pulldown elbows come down in front, sit-up arms swing over
  const LONG_WAY = ['concentration_curl', 'lat_pulldown', 'lat_pulldown_close', 'lat_pulldown_machine', 'situp'];
  const bad = [];
  for (const [id, m] of Object.entries(MOVES)) {
    if (LONG_WAY.includes(id)) continue;
    for (const k of ['torso', 'uarm', 'farm', 'uarm2', 'farm2', 'thigh', 'shin', 'thigh2', 'shin2', 'foot', 'foot2']) {
      const a = m.a[k] ?? m.b[k], b = m.b[k] ?? m.a[k];
      if (Math.abs(b - a) > 180) bad.push(`${id}.${k}`);
    }
  }
  assert.deepEqual(bad, []);
});
test('drawing an exercise again reuses the first drawing, so a set tick stays quick', () => {
  const ids = ['pullup', 'barbell_row', 'lat_pulldown', 'seated_row', 'face_pull', 'barbell_curl']; // a Pull session
  const draw = () => ids.map(id => moveSVG(MOVES[id], { muscles: EXERCISES.find(e => e.id === id) }));
  const first = draw(), t0 = performance.now();
  for (let i = 0; i < 20; i++) assert.deepEqual(draw(), first);
  assert.ok(performance.now() - t0 < 20, `${(performance.now() - t0).toFixed(0)} ms for 20 redraws`);
  assert.notEqual(moveSVG(MOVES.bench, { muscles: { primary: ['pecs'] } }), moveSVG(MOVES.bench)); // muscles are part of the drawing
});
test('the Hammer Strength wide chest press is listed, its plate riding on the lever', () => {
  const e = EXERCISES.find(x => x.id === 'hammer_wide_chest');
  assert.deepEqual(e && [e.primary, e.secondary], [['pecs'], ['delts_front', 'triceps']]);
  // a three-ring plate that moves with the press
  assert.match(moveSVG(MOVES.hammer_wide_chest), /class="fg-metal" d="M[^"M]*M[^"M]*M[^"M]*">\s*<animate/);
});

test('a whole category draws from scratch quickly: the catalogue animates its 16 chest exercises at once', () => {
  const chest = EXERCISES.filter(e => e.primary[0] === 'pecs' && MOVES[e.id]).map(e => MOVES[e.id]);
  assert.ok(chest.length >= 16, `${chest.length} chest exercises`);
  const run = () => { const t0 = performance.now(); for (const m of chest) drawFigure(m, frames(m)); return performance.now() - t0; };
  run(); // warm up
  const best = Math.min(run(), run(), run(), run(), run());
  assert.ok(best < 40, `${best.toFixed(1)} ms`);
});
