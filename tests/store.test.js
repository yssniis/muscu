import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MUSCLES, EXERCISES, PROGRAMS } from '../js/data.js';
import { defaultState, validateImport, load, save, getEx, uid, goalOf, SESSIONS_FILE, validateSessionsFile, mergeSessions } from '../js/store.js';

const memory = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };

test('data: 17 muscles, exercises reference known muscles, ids unique', () => {
  assert.equal(Object.keys(MUSCLES).length, 17);
  assert.ok(EXERCISES.length >= 40);
  assert.equal(new Set(EXERCISES.map(e => e.id)).size, EXERCISES.length);
  for (const e of EXERCISES) {
    assert.ok(e.primary.length, e.id);
    for (const m of [...e.primary, ...e.secondary]) assert.ok(MUSCLES[m], `${e.id}: ${m}`);
  }
});

test('data: every muscle is trained by at least one exercise', () => {
  for (const m of Object.keys(MUSCLES)) assert.ok(EXERCISES.some(e => e.primary.includes(m)), m);
});

test('data: programs PPL, Haut/Bas, Full body with known exercises, 3 x 8-12', () => {
  assert.deepEqual(PROGRAMS.map(p => p.templates.map(t => t.name)), [['Push', 'Pull', 'Legs'], ['Haut', 'Bas'], ['Full body']]);
  for (const p of PROGRAMS) for (const t of p.templates) {
    assert.equal(t.items.length, 6, t.name);
    for (const it of t.items) {
      assert.ok(EXERCISES.find(e => e.id === it.ex), it.ex);
      assert.deepEqual([it.sets, it.repsMin, it.repsMax], [3, 8, 12]);
    }
  }
});

test('store: round-trip keeps a session in progress', () => {
  const mem = memory();
  const s = defaultState();
  s.current = { id: 'x', name: 'Push', start: 1, end: null, exercises: [{ ex: 'bench', sets: [{ w: 60, r: 10, done: true }] }] };
  assert.equal(save(s, mem), true);
  assert.deepEqual(load(mem), s);
});

test('store: empty or corrupt storage gives the default state', () => {
  const mem = memory();
  assert.deepEqual(load(mem), defaultState());
  mem.setItem('muscu', '{oops');
  assert.deepEqual(load(mem), defaultState());
  assert.equal(mem.getItem('muscu-unreadable'), '{oops');
});

test('store: save reports failure instead of throwing when storage is full', () => {
  assert.equal(save(defaultState(), { setItem() { throw new Error('QuotaExceededError'); } }), false);
});

test('validateImport rejects garbage and keeps valid data', () => {
  assert.throws(() => validateImport(null));
  assert.throws(() => validateImport('x'));
  assert.throws(() => validateImport({ version: 99 }));
  assert.throws(() => validateImport({ version: 1, sessions: 'x' }));
  assert.throws(() => validateImport({ version: 1, sessions: [{ start: 'a', exercises: [] }] }));
  const s = defaultState();
  s.sessions.push({ id: 'a', name: 'Push', start: 1, end: 2, exercises: [] });
  assert.deepEqual(validateImport(JSON.parse(JSON.stringify(s))), s);
  assert.deepEqual(validateImport({ version: 1 }), defaultState());
});

test('getEx: library rest, overrides, custom exercises default to 90 s', () => {
  const s = defaultState();
  assert.equal(getEx(s, 'bench').rest, 120);
  s.rest.bench = 150;
  assert.equal(getEx(s, 'bench').rest, 150);
  s.custom.push({ id: 'c1', name: 'Mon exo', primary: ['biceps'], secondary: [], hidden: true });
  assert.equal(getEx(s, 'c1').name, 'Mon exo');
  assert.equal(getEx(s, 'c1').rest, 90);
  assert.equal(getEx(s, 'nope'), undefined);
});

test('uid is unique', () => {
  assert.notEqual(uid(), uid());
});

test('library covers gym machines and keeps every original id', () => {
  const ORIGINAL = ['bench', 'db_bench', 'incline_bench', 'incline_db', 'decline_bench', 'fly', 'cable_fly', 'pec_deck', 'pushup', 'dips', 'ohp', 'db_shoulder_press', 'lateral_raise', 'front_raise', 'rear_delt_fly', 'face_pull', 'upright_row', 'shrug', 'pullup', 'chinup', 'lat_pulldown', 'barbell_row', 'db_row', 'seated_row', 'tbar_row', 'pullover', 'deadlift', 'back_extension', 'barbell_curl', 'db_curl', 'hammer_curl', 'preacher_curl', 'triceps_pushdown', 'skull_crusher', 'overhead_ext', 'close_grip_bench', 'wrist_curl', 'squat', 'front_squat', 'leg_press', 'hack_squat', 'lunge', 'bulgarian_split', 'leg_extension', 'rdl', 'stiff_leg_dl', 'leg_curl', 'hip_thrust', 'adductor_machine', 'abductor_machine', 'standing_calf', 'seated_calf', 'plank', 'side_plank', 'crunch', 'cable_crunch', 'leg_raise', 'ab_wheel', 'russian_twist'];
  const ids = new Set(EXERCISES.map(e => e.id));
  for (const id of ORIGINAL) assert.ok(ids.has(id), id);
  assert.ok(EXERCISES.length >= 110, `${EXERCISES.length}`);
  for (const id of ['chest_press_machine', 'shoulder_press_machine', 'row_machine', 'seated_leg_curl', 'assisted_pullup', 'ab_crunch_machine', 'glute_kickback_machine', 'smith_squat'])
    assert.ok(ids.has(id), id);
});

test('goalOf defaults to 3 and clamps imported values to 1–14', () => {
  for (const [g, want] of [[undefined, 3], [5, 5], ['4', 4], ['<img>', 3], [99, 14], [-2, 1], [2.6, 3]]) assert.equal(goalOf({ goal: g }), want, String(g));
});

const sess = (id, extra = {}) => ({ id, name: 'Pull', start: 1, end: 2, exercises: [{ ex: 'pullup', sets: [{ w: 0, r: 8, done: true }] }], ...extra });

test('validateSessionsFile accepts a sessions file and rejects anything else', () => {
  assert.deepEqual(validateSessionsFile({ type: SESSIONS_FILE, sessions: [sess('a')] }).map(s => s.id), ['a']);
  assert.throws(() => validateSessionsFile({ version: 1, sessions: [sess('a')] }), /pas une sauvegarde/);
  for (const bad of [sess(7), sess('a', { end: null }), sess('a', { exercises: [{ ex: 'pullup' }] }), sess('a', { exercises: [{ ex: 3, sets: [] }] }), null])
    assert.throws(() => validateSessionsFile({ type: SESSIONS_FILE, sessions: [bad] }), /abîmé/);
});

test('a sessions file is never taken for a full backup (it would wipe the rest)', () => {
  assert.throws(() => validateImport({ type: SESSIONS_FILE, sessions: [sess('a')] }));
});

test('mergeSessions adds new sessions and replaces the ones with the same id', () => {
  const m = mergeSessions([sess('a'), sess('b', { name: 'old' })], [sess('b', { name: 'new' }), sess('c')]);
  assert.deepEqual(m.map(s => s.id).sort(), ['a', 'b', 'c']);
  assert.equal(m.find(s => s.id === 'b').name, 'new');
});

test('lateral raises work the side of the shoulder first (Épaules (côté))', () => {
  assert.equal(MUSCLES.delts_side, 'Épaules (côté)');
  for (const id of ['lateral_raise', 'lateral_raise_machine', 'cable_lateral_raise'])
    assert.equal(EXERCISES.find(e => e.id === id).primary[0], 'delts_side', id);
});

test('muscles corrected from the sources (docs/exercices-sources.md)', () => {
  const P = ['delts_front', 'delts_side'], LR = [['delts_side'], ['delts_front', 'delts_rear', 'traps']];
  const REAR = [['delts_rear'], ['traps', 'delts_side']], ROW = [['lats', 'traps'], ['delts_rear', 'biceps']];
  const FIXED = {
    ohp: [P, ['triceps', 'traps']], db_shoulder_press: [P, ['triceps']], shoulder_press_machine: [P, ['triceps']],
    smith_ohp: [P, ['triceps']], arnold_press: [P, ['triceps']],
    lateral_raise: LR, lateral_raise_machine: LR, cable_lateral_raise: LR, front_raise: [['delts_front'], ['pecs']],
    rear_delt_fly: REAR, reverse_pec_deck: REAR, cable_rear_delt: REAR,
    upright_row: [['delts_side', 'traps'], ['delts_front', 'delts_rear', 'biceps']], pec_deck: [['pecs'], ['delts_front']],
    pullup: [['lats'], ['biceps', 'delts_rear', 'traps']], assisted_pullup: [['lats'], ['biceps', 'delts_rear', 'traps']],
    chinup: [['lats', 'biceps'], ['pecs']],
    barbell_row: [['lats', 'traps'], ['delts_rear', 'biceps', 'lower_back']], tbar_row: [['lats', 'traps'], ['biceps', 'delts_rear', 'lower_back']],
    db_row: ROW, seated_row: ROW, row_machine: ROW, chest_supported_row: ROW, inverted_row: [['lats', 'traps'], ['biceps', 'delts_rear']],
    pullover: [['lats', 'pecs'], ['triceps']],
    deadlift: [['lower_back', 'glutes', 'hamstrings', 'quads'], ['traps', 'forearms', 'lats']],
    sumo_deadlift: [['glutes', 'quads', 'lower_back'], ['hamstrings', 'adductors', 'traps']],
    leg_press_horizontal: [['quads', 'glutes'], ['adductors', 'hamstrings']],
    farmer_walk: [['forearms', 'traps'], ['abs', 'obliques', 'lower_back']],
    side_plank: [['obliques'], ['abs', 'glutes']], side_bend: [['obliques'], ['lower_back']],
  };
  for (const [id, want] of Object.entries(FIXED)) {
    const e = EXERCISES.find(x => x.id === id);
    assert.deepEqual([e.primary, e.secondary], want, id);
  }
});

test('data saved before Épaules (côté) existed still loads: a custom exercise keeps Épaules (avant)', () => {
  const old = defaultState();
  old.custom.push({ id: 'c1', name: 'Élévations maison', primary: ['delts_front'], secondary: ['delts_rear'] });
  old.sessions.push({ id: 's1', name: 'Push', start: 1, end: 2, exercises: [{ ex: 'lateral_raise', sets: [{ w: 8, r: 12, done: true }] }, { ex: 'c1', sets: [] }] });
  const st = memory(); st.setItem('muscu', JSON.stringify(old));
  const s = load(st);
  assert.deepEqual(getEx(s, 'c1').primary, ['delts_front']);
  assert.equal(getEx(s, s.sessions[0].exercises[0].ex).primary[0], 'delts_side');
});
