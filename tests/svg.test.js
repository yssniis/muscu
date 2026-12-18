import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bodySVG, zoneSVG, CUTS, FRONT, BACK } from '../js/body.js';
import { lineChart, barChart, ring } from '../js/charts.js';
import { MUSCLES } from '../js/data.js';

test('front and back together show all 17 muscles', () => {
  assert.deepEqual(new Set([...FRONT, ...BACK]), new Set(Object.keys(MUSCLES)));
});

test('every muscle of a side is a tappable path with its level class', () => {
  for (const [side, list] of [['front', FRONT], ['back', BACK]]) {
    const svg = bodySVG(side, {});
    for (const m of list) assert.match(svg, new RegExp(`data-m="${m}" class="m l0"`), `${side} ${m}`);
  }
  assert.match(bodySVG('front', { pecs: 3 }), /data-m="pecs" class="m l3"/);
  assert.doesNotMatch(bodySVG('front', {}), /data-m="lats"/);
});

test('lineChart: empty gives nothing, one point gives a dot, flat data has no NaN', () => {
  assert.equal(lineChart([], {}), '');
  assert.match(lineChart([{ x: 1, y: 80 }], {}), /<circle/);
  const flat = lineChart([{ x: 1, y: 80 }, { x: 2, y: 80 }], {});
  assert.match(flat, /<polyline/);
  assert.doesNotMatch(flat, /NaN|Infinity/);
});

test('lineChart draws requested bands inside the range', () => {
  const svg = lineChart([{ x: 1, y: 22 }, { x: 2, y: 27 }], { bands: [18.5, 25, 30] });
  assert.match(svg, /class="band"/);
  assert.doesNotMatch(svg, /NaN/);
});

test('barChart handles all zeros', () => {
  const svg = barChart([{ label: 'a', value: 0 }, { label: 'b', value: 0 }]);
  assert.match(svg, /<svg/);
  assert.doesNotMatch(svg, /NaN|Infinity/);
});

test('charts escape labels', () => {
  assert.doesNotMatch(barChart([{ label: '<b>', value: 1 }]), /<b>/);
});

test('barChart shows an optional display text instead of the raw value', () => {
  assert.match(barChart([{ label: 'a', value: 12500, text: '12,5 t' }]), /12,5 t/);
});

test('chart numbers use a French decimal comma', () => {
  const svg = lineChart([{ x: 1, y: 82.4 }, { x: 2, y: 80 }], { unit: ' kg' });
  assert.match(svg, /80 kg/);
  assert.match(svg, />\d+,\d</);
  assert.doesNotMatch(svg, />\d+\.\d/);
});

test('ring draws the fraction, clamps it and escapes the label', () => {
  const dash = s => s.match(/stroke-dasharray="([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const [a, c] = dash(ring(0.5, '1/2')); assert.ok(Math.abs(a / c - 0.5) < 0.01);
  assert.deepEqual(dash(ring(3, 'x'))[0], c); assert.equal(dash(ring(NaN, 'y'))[0], 0);
  const s = ring(0.2, '<b>'); assert.ok(s.includes('&lt;b&gt;') && !s.includes('<b>'));
});

test('an empty ring draws no round cap (no stray dot at 0)', () => {
  assert.ok(!ring(0, '0/3').includes('round'));
  assert.ok(ring(0.3, '1/3').includes('stroke-linecap="round"'));
});

test('the side of the shoulder shows on both views, as two shapes (left and right)', () => {
  assert.ok(FRONT.includes('delts_side') && BACK.includes('delts_side'));
  for (const side of ['front', 'back'])
    assert.equal(bodySVG(side, { delts_side: 3 }).match(/data-m="delts_side" class="m l3"/g)?.length, 2, side);
});

const count = (s, re) => (s.match(re) ?? []).length;

test('zone chart: a whole muscle is coloured on both sides of the body', () => {
  const svg = zoneSVG('front', { pecs: 'zp' }, 'x');
  assert.equal(count(svg, /data-m="pecs" class="m zp"/g), 2);
  assert.match(svg, /data-m="abs" class="m z0"/);
});

test('zone chart: a zone colours only its cut copy, the muscle itself stays grey', () => {
  const svg = zoneSVG('front', { 'pecs.haut': 'zp', triceps: 'zs' }, 'x');
  assert.match(svg, /<clipPath id="zf-pecs-haut">/);
  assert.equal(count(svg, /clip-path="url\(#zf-pecs-haut\)" class="m zp"/g), 2);
  assert.equal(count(svg, /data-m="pecs" class="m z0"/g), 2);
  assert.equal(count(svg, /data-m="pecs" class="m z[ps]"/g), 0);
});

test("zone chart: a helping muscle's zone is dark green (zs), not lime", () => {
  const svg = zoneSVG('back', { 'traps.haut': 'zs' }, 'x');
  assert.equal(count(svg, /clip-path="url\(#zb-traps-haut\)" class="m zs"/g), 2);
  assert.doesNotMatch(svg, /class="m zp"/);
});

test('zone chart: a zone not seen from this side draws nothing, the label is escaped', () => {
  assert.doesNotMatch(zoneSVG('front', { 'traps.milieu': 'zp' }, 'x'), /clip-path|class="m zp"/);
  const svg = zoneSVG('back', {}, '<b>');
  assert.match(svg, /role="img" aria-label="&lt;b&gt;"/);
  assert.ok(!svg.includes('<b>'));
});

test('every zone cut is seen from at least one side, as rectangles of 4 finite numbers', () => {
  for (const [m, zones] of Object.entries(CUTS)) for (const [z, sides] of Object.entries(zones)) {
    assert.ok(sides.front || sides.back, `${m}.${z}`);
    for (const rects of [sides.front, sides.back].filter(Boolean)) {
      assert.ok(Array.isArray(rects) && rects.length, `${m}.${z}`);
      for (const r of rects) assert.ok(r.length === 4 && r.every(Number.isFinite), `${m}.${z}`);
    }
  }
});
