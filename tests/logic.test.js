import { test } from 'node:test';
import assert from 'node:assert/strict';
import { num, e1rm, best, sessionStats, records, lastSets, prefill, summary, muscleScores, level, bmi, weekly, restLeft, thisWeek, nextTemplate, byMuscle, setLine, primarySets, progress, goesUp, stepFor } from '../js/logic.js';

const DAY = 86400000;
const now = new Date(2026, 11, 15, 12).getTime();
const sess = (ex, sets, start, end = start + 3600000) => ({ id: String(start), name: 'S', start, end, exercises: [{ ex, sets }] });
const done = (w, r) => ({ w, r, done: true });
const past60 = sess('bench', [done(60, 10), done(60, 10)], now - 3 * DAY);
const today65 = sess('bench', [done(65, 10)], now);

test('num reads French decimal comma and never returns NaN', () => {
  assert.equal(num('62,5'), 62.5);
  assert.equal(num('80'), 80);
  assert.equal(num(12), 12);
  assert.equal(num(''), 0);
  assert.equal(num('abc'), 0);
  assert.equal(num(undefined), 0);
});

test('e1rm uses Epley', () => {
  assert.equal(e1rm(100, 10), 100 * (1 + 10 / 30));
});

test('best: weighted e1rm, bodyweight max reps, undone sets ignored', () => {
  assert.deepEqual(best([done(0, 12), done(0, 15)]), { kind: 'r', value: 15 });
  assert.deepEqual(best([done(60, 10), done(70, 5)]), { kind: 'w', value: e1rm(70, 5) });
  assert.equal(best([{ w: 50, r: 5, done: false }]), null);
  assert.equal(best([]), null);
});

test('sessionStats counts done sets only', () => {
  assert.deepEqual(
    sessionStats({ start: 0, end: 3600000, exercises: [{ ex: 'bench', sets: [done(60, 10), { w: 60, r: 8, done: false }] }] }),
    { duration: 3600000, sets: 1, volume: 600 });
});

test('records: beating a previous best counts, first time does not', () => {
  const r = records(today65, [past60]);
  assert.equal(r.length, 1);
  assert.equal(r[0].ex, 'bench');
  assert.equal(r[0].kind, 'w');
  assert.equal(r[0].previous, e1rm(60, 10));
  assert.deepEqual(records(today65, []), []);
  assert.deepEqual(records(sess('bench', [done(50, 10)], now), [past60]), []);
});

test('records ignore the session itself when it is already in history', () => {
  assert.equal(records(today65, [past60, today65]).length, 1);
});

test('lastSets returns done sets of the most recent session with the exercise', () => {
  const older = sess('bench', [done(50, 10)], now - 9 * DAY);
  assert.deepEqual(lastSets('bench', [older, past60]), [{ w: 60, r: 10 }, { w: 60, r: 10 }]);
  assert.deepEqual(lastSets('squat', [past60]), []);
});

test('prefill: same index, extra index takes last set, no history uses template reps', () => {
  assert.deepEqual(prefill('bench', 0, [past60], null), { w: 60, r: 10 });
  assert.deepEqual(prefill('bench', 5, [past60], null), { w: 60, r: 10 });
  assert.deepEqual(prefill('squat', 0, [], { repsMin: 8 }), { w: '', r: 8 });
  assert.deepEqual(prefill('squat', 0, [], null), { w: '', r: 10 });
});

test('prefill: once the objective is reached, each set goes one step up and back to the bottom of the range', () => {
  const t = { sets: 2, repsMin: 8, repsMax: 12 }, h = [sess('bench', [done(60, 12), done(57.5, 13)], now - DAY)];
  assert.deepEqual(prefill('bench', 0, h, t, 2.5), { w: 62.5, r: 8 });
  assert.deepEqual(prefill('bench', 1, h, t, 2.5), { w: 60, r: 8 });
  assert.deepEqual(prefill('bench', 0, [past60], t, 2.5), { w: 60, r: 10 });
  assert.deepEqual(prefill('dips', 0, [sess('dips', [done(0, 15), done(0, 15)], now - DAY)], t, 2.5), { w: 0, r: 15 });
  assert.deepEqual(prefill('bench', 0, h, t), { w: 60, r: 12 });
});

test('prefill: an assisted machine goes one step less help, never below none', () => {
  const t = { sets: 2, repsMin: 8, repsMax: 12 }, at = w => [sess('assisted_pullup', [done(w, 12), done(w, 12)], now - DAY)];
  assert.deepEqual(prefill('assisted_pullup', 0, at(30), t, -5), { w: 25, r: 8 });
  assert.deepEqual(prefill('assisted_pullup', 0, at(2.5), t, -5), { w: 0, r: 8 });
});

const sets = (...xs) => xs.map(([w, r]) => ({ w, r }));

test('progress: top weight first, then the best reps at that weight, against the last time', () => {
  assert.deepEqual(progress(sets([32.5, 8], [30, 10]), sets([30, 10], [30, 10])), { text: '+2,5 kg', up: true });
  assert.deepEqual(progress(sets([27.5, 8]), sets([30, 8])), { text: '−2,5 kg', up: false });
  assert.deepEqual(progress(sets([30, 9], [30, 8]), sets([30, 8], [30, 8])), { text: '+1 rep', up: true });
  assert.deepEqual(progress(sets([30, 10], [25, 12]), sets([30, 8], [25, 15])), { text: '+2 reps', up: true });
  assert.deepEqual(progress(sets([30, 7]), sets([30, 8])), { text: '−1 rep', up: false });
  assert.deepEqual(progress(sets([30, 8]), sets([30, 8], [30, 6])), { text: 'Pareil', up: false });
  assert.deepEqual(progress(sets([0, 12]), sets([0, 10])), { text: '+2 reps', up: true });
  assert.deepEqual(progress(sets([0, 70]), sets([0, 60]), true), { text: '+10 s', up: true });
  assert.deepEqual(progress(sets([12.3, 8]), sets([10.1, 8])), { text: '+2,2 kg', up: true });
  assert.deepEqual(progress(sets([30, 8]), []), { text: 'Nouveau', up: false });
});

test('progress: on an assisted machine less help is the gain, and the hardest set is the one with the least help', () => {
  assert.deepEqual(progress(sets([25, 8]), sets([30, 8]), false, true), { text: '−5 kg', up: true });
  assert.deepEqual(progress(sets([35, 8]), sets([30, 8]), false, true), { text: '+5 kg', up: false });
  assert.deepEqual(progress(sets([30, 12], [25, 7]), sets([25, 6]), false, true), { text: '+1 rep', up: true });
});

test('goesUp: every set at the top of the range, as many sets as the objective, not bodyweight', () => {
  const t = { sets: 3, repsMin: 8, repsMax: 12 };
  assert.equal(goesUp(sets([30, 12], [30, 12], [30, 13]), t), true);
  assert.equal(goesUp(sets([30, 12], [30, 12], [30, 11]), t), false);
  assert.equal(goesUp(sets([30, 12], [30, 12]), t), false);
  assert.equal(goesUp(sets([0, 15], [0, 15], [0, 15]), t), false);
  assert.equal(goesUp(sets([20, 12]), null), true);
  assert.equal(goesUp(sets([20, 11]), null), false);
  assert.equal(goesUp([], t), false);
});

test('stepFor: dumbbells 2 kg, machines and pulleys 5 kg, everything else 2,5 kg', () => {
  assert.equal(stepFor('incline_db', 'Développé incliné haltères'), 2);
  assert.equal(stepFor('lateral_raise', 'Élévations latérales'), 2);
  assert.equal(stepFor('c_1', 'Curl HALTÈRE maison'), 2);
  assert.equal(stepFor('triceps_pushdown', 'Extensions triceps poulie (barre)'), 5);
  assert.equal(stepFor('cable_lateral_raise', 'Élévations latérales à la poulie'), 5);
  assert.equal(stepFor('pec_deck', 'Pec deck (machine)'), 5);
  assert.equal(stepFor('hammer_wide_chest', 'Presse pectorale large (Hammer Strength)'), 5);
  assert.equal(stepFor('face_pull', 'Face pull'), 5);
  assert.equal(stepFor('ohp', 'Développé militaire'), 2.5);
  assert.equal(stepFor('smith_bench', 'Développé couché à la Smith'), 2.5);
  assert.equal(stepFor('assisted_pullup', 'Tractions assistées (machine)'), -5);
  assert.equal(stepFor('dip_machine', 'Dips assistés (machine)'), -5);
});

test('summary formats uniform and mixed sets', () => {
  assert.equal(summary([{ w: 70, r: 8 }, { w: 70, r: 8 }, { w: 70, r: 8 }]), '3×8 @ 70 kg');
  assert.equal(summary([{ w: 70, r: 8 }, { w: 65, r: 10 }]), '70×8, 65×10');
  assert.equal(summary([{ w: 0, r: 12 }, { w: 0, r: 12 }]), '2×12 @ PDC');
  assert.equal(summary([]), '');
});

test('muscleScores: last 7 days, finished only, primary 1 secondary 0.5', () => {
  const getEx = id => ({ bench: { primary: ['pecs'], secondary: ['triceps'] } })[id];
  const recent = sess('bench', [done(60, 10), done(60, 10), done(60, 10), done(60, 10), { w: 60, r: 10, done: false }], now - 2 * DAY);
  const old = sess('bench', [done(60, 10), done(60, 10), done(60, 10)], now - 10 * DAY);
  const unfinished = { ...sess('bench', [done(60, 10)], now - DAY), end: null };
  assert.deepEqual(muscleScores([recent, old, unfinished], now, getEx), { pecs: 4, triceps: 2 });
  assert.deepEqual(muscleScores([], now, getEx), {});
});

test('muscleScores skips exercises that no longer resolve', () => {
  assert.deepEqual(muscleScores([sess('gone', [done(10, 10)], now - DAY)], now, () => undefined), {});
});

test('level thresholds 0 / <4 / 4-9 / 10-14 / 15+', () => {
  assert.deepEqual([0, 0.5, 3.5, 4, 9.5, 10, 14.5, 15, 30].map(level), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

test('bmi', () => {
  assert.equal(Math.round(bmi(80, 180) * 10) / 10, 24.7);
  assert.equal(bmi(80, null), null);
  assert.equal(bmi(80, 0), null);
});

test('weekly returns n Monday-start weeks oldest first with counts and volume', () => {
  const w = weekly([], now);
  assert.equal(w.length, 8);
  assert.ok(w.every(x => x.sessions === 0 && x.volume === 0));
  const last = w[7];
  assert.equal(new Date(last.start).getDay(), 1);
  assert.ok(last.start <= now && now - last.start < 7 * DAY);
  const filled = weekly([today65, past60], now, 2);
  assert.equal(filled.reduce((a, x) => a + x.sessions, 0), 2);
  assert.equal(filled.reduce((a, x) => a + x.volume, 0), 650 + 1200);
});

test('restLeft rounds up and never goes negative', () => {
  assert.equal(restLeft(now + 1500, now), 2);
  assert.equal(restLeft(now - 5000, now), 0);
  assert.equal(restLeft(undefined, now), 0);
});

test('summary writes decimals with a French comma', () => {
  assert.equal(summary([{ w: 62.5, r: 8 }, { w: 60, r: 10 }]), '62,5×8, 60×10');
  assert.equal(summary([{ w: 62.5, r: 8 }, { w: 62.5, r: 8 }]), '2×8 @ 62,5 kg');
});

// now = Sunday 20 Dec 2026 20:00, week starts Monday 14 Dec
test('thisWeek counts only finished sessions of the current Monday-start week', () => {
  const at = (d, h) => new Date(2026, 11, d, h).getTime(), set = (w, r) => ({ exercises: [{ ex: 'bench', sets: [{ w, r, done: true }] }] });
  const h = [{ start: at(14, 10), end: at(14, 11), ...set(100, 5) }, { start: at(20, 18), end: at(20, 18) + 30 * 60000, ...set(50, 10) },
    { start: at(13, 10), end: at(13, 11), ...set(10, 10) }, { start: at(16, 10), end: null, ...set(10, 10) }];
  const w = thisWeek(h, at(20, 20));
  assert.equal(w.start, new Date(2026, 11, 14).getTime());
  assert.deepEqual(w.days, [true, false, false, false, false, false, true]);
  assert.equal(w.sessions, 2); assert.equal(w.volume, 1000); assert.equal(w.ms, 90 * 60000);
});

test('nextTemplate follows the last finished session by name, wraps, falls back to the first', () => {
  const T = [{ name: 'Push' }, { name: 'Pull' }, { name: 'Legs' }], s = (name, start, end = start + 1) => ({ name, start, end });
  assert.equal(nextTemplate(T, [s('Pull', 1)]).name, 'Legs');
  assert.equal(nextTemplate(T, [s('Push', 1), s('Legs', 3)]).name, 'Push');
  assert.equal(nextTemplate(T, [s('Push', 1), s('Pull', 5, null)]).name, 'Pull');
  assert.equal(nextTemplate(T, [s('Ancien nom', 1)]).name, 'Push');
  assert.equal(nextTemplate(T, []).name, 'Push');
  assert.equal(nextTemplate([], [s('Push', 1)]), null);
});

test('byMuscle groups by first primary muscle, in muscle order, unknown muscles last', () => {
  const list = [{ id: 'a', primary: ['lats'] }, { id: 'b', primary: ['pecs', 'triceps'] }, { id: 'c', primary: ['x'] }, { id: 'd', primary: ['pecs'] }];
  assert.deepEqual(byMuscle(list, ['pecs', 'biceps', 'lats']).map(([g, es]) => [g, es.map(e => e.id)]),
    [['pecs', ['b', 'd']], ['lats', ['a']], ['', ['c']]]);
});

test('setLine: sets × reps and weight, ranges when they vary, PDC when every weight is 0', () => {
  assert.deepEqual(setLine([done(62.5, 10), done(62.5, 10)]), { reps: '2 × 10', weight: '62,5 kg' });
  assert.deepEqual(setLine([done(30, 8), done(30, 8), done(32.5, 6)]), { reps: '3 × 6–8', weight: '30–32,5 kg' });
  assert.deepEqual(setLine([done(0, 12), done(0, 10)]), { reps: '2 × 10–12', weight: 'PDC' });
  assert.deepEqual(setLine([done(0, 10), done(10, 8)]), { reps: '2 × 8–10', weight: '0–10 kg' });
});

test('primarySets: done sets per primary muscle, most first; secondary muscles and unknown exercises left out', () => {
  const getEx = id => ({ a: { primary: ['triceps'], secondary: ['pecs'] }, b: { primary: ['pecs'], secondary: [] }, c: { primary: ['calves'], secondary: [] } })[id];
  const s = { exercises: [{ ex: 'a', sets: [done(30, 8), { w: 30, r: 8, done: false }] }, { ex: 'b', sets: [done(0, 12), done(0, 10)] },
    { ex: 'gone', sets: [done(10, 10)] }, { ex: 'c', sets: [{ w: 20, r: 10, done: false }] }, { ex: 'b', sets: [done(0, 8)] }] };
  assert.deepEqual(primarySets(s, getEx), [['pecs', 3], ['triceps', 1]]);
});
