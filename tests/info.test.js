import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TYPES, ZONE_LABEL, SOURCES, INFO, zoneText } from '../js/info.js';
import { EXERCISES } from '../js/data.js';
import { CUTS } from '../js/body.js';

test('every built-in exercise has its info, and only those', () => {
  const ids = EXERCISES.map(e => e.id);
  assert.deepEqual(ids.filter(id => !INFO[id]), []);
  assert.deepEqual(Object.keys(INFO).filter(id => !ids.includes(id)), []);
});

test('the three types have a label and a sentence', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(TYPES).map(([k, [l]]) => [k, l])), { poly: 'Polyarticulaire', iso: 'Isolation', gainage: 'Gainage' });
  for (const i of Object.values(INFO)) assert.ok(TYPES[i.type], i.type);
});

test('descriptions are short sentences with no markup', () => {
  for (const [id, { desc }] of Object.entries(INFO)) {
    assert.ok(desc.length >= 40 && desc.length <= 320, `${id}: ${desc.length}`);
    assert.ok(desc.endsWith('.') && !desc.includes('<'), id);
  }
});

test('each exercise cites 1 or 2 known sources; every source is a used https link', () => {
  const used = new Set();
  for (const [id, { src }] of Object.entries(INFO)) {
    assert.ok(src.length >= 1 && src.length <= 2, id);
    for (const k of src) { assert.ok(SOURCES[k], `${id}: ${k}`); used.add(k); }
  }
  for (const [k, [label, url]] of Object.entries(SOURCES)) {
    assert.ok(label && url.startsWith('https://'), k);
    assert.ok(used.has(k), `${k} unused`);
  }
});

test('a zone belongs to one of the exercise muscles and is labelled and drawn', () => {
  for (const e of EXERCISES) for (const [m, zones] of Object.entries(INFO[e.id].zones)) {
    assert.ok([...e.primary, ...e.secondary].includes(m), `${e.id}: ${m}`);
    for (const z of zones) assert.ok(ZONE_LABEL[m]?.[z] && CUTS[m]?.[z], `${e.id}: ${m}.${z}`);
  }
});

test('zoneText joins zone labels, empty when the whole muscle works', () => {
  assert.equal(zoneText('pecs', ['milieu', 'bas']), 'milieu et bas');
  assert.equal(zoneText('pecs', ['haut']), 'haut');
  assert.equal(zoneText('traps', ['milieu']), 'milieu et bas');
  assert.equal(zoneText('pecs', undefined), '');
});

test('docs/exercices-sources.md lists every exercise and every source link', () => {
  const doc = readFileSync(new URL('../docs/exercices-sources.md', import.meta.url), 'utf8');
  for (const e of EXERCISES) assert.ok(doc.includes(`\`${e.id}\``), e.id);
  for (const [k, [, url]] of Object.entries(SOURCES)) assert.ok(doc.includes(url), k);
});
