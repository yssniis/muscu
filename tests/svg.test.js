import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bodySVG, FRONT, BACK } from '../js/body.js';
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
