import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOVES, moveSVG, frames } from '../js/moves.js';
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
