// Pure functions: no DOM, no storage. Tested in tests/logic.test.js.
const DAY = 86400000;

export const num = x => {
  const n = typeof x === 'number' ? x : parseFloat(String(x ?? '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

export const e1rm = (w, r) => w * (1 + r / 30);

export function best(sets) {
  const d = sets.filter(s => s.done);
  if (!d.length) return null;
  const weighted = d.filter(s => s.w > 0);
  return weighted.length
    ? { kind: 'w', value: Math.max(...weighted.map(s => e1rm(s.w, s.r))) }
    : { kind: 'r', value: Math.max(...d.map(s => s.r)) };
}

export function sessionStats(s) {
  const d = s.exercises.flatMap(e => e.sets).filter(x => x.done);
  return { duration: (s.end ?? Date.now()) - s.start, sets: d.length, volume: d.reduce((a, x) => a + x.w * x.r, 0) };
}

// All sets of one exercise in a session (the same exercise may be added twice).
const setsOf = (s, ex) => s.exercises.filter(e => e.ex === ex).flatMap(e => e.sets);

export function records(session, history) {
  const before = history.filter(h => h.id !== session.id && h.end && h.start < session.start);
  const out = [];
  for (const ex of new Set(session.exercises.map(e => e.ex))) {
    const b = best(setsOf(session, ex));
    if (!b) continue;
    const prev = before.map(h => best(setsOf(h, ex))).filter(p => p && p.kind === b.kind).map(p => p.value);
    if (prev.length && b.value > Math.max(...prev)) out.push({ ex, kind: b.kind, value: b.value, previous: Math.max(...prev) });
  }
  return out;
}

export function lastSets(exId, history) {
  const sorted = history.filter(h => h.end).sort((a, b) => b.start - a.start);
  for (const h of sorted) {
    const d = setsOf(h, exId).filter(s => s.done);
    if (d.length) return d.map(({ w, r }) => ({ w, r }));
  }
  return [];
}

// Last time's set at the same place; one step up (back to the bottom of the range) once the objective was reached.
export function prefill(exId, index, history, item, step = 0) {
  const ls = lastSets(exId, history);
  if (!ls.length) return { w: '', r: item?.repsMin ?? 10 };
  const s = { ...ls[Math.min(index, ls.length - 1)] };
  return step && s.w > 0 && goesUp(ls, item) ? { w: Math.max(0, Math.round((s.w + step) * 100) / 100), r: item?.repsMin ?? 8 } : s;
}

const fr = n => String(n).replace('.', ',');
const fmtW = w => (w === 0 ? 'PDC' : `${fr(w)} kg`);

export function summary(sets) {
  if (!sets.length) return '';
  const uniform = sets.every(s => s.w === sets[0].w && s.r === sets[0].r);
  return uniform
    ? `${sets.length}×${sets[0].r} @ ${fmtW(sets[0].w)}`
    : sets.map(s => `${s.w === 0 ? 'PDC' : fr(s.w)}×${s.r}`).join(', ');
}

// One card of the session poster: "3 × 6–8" and "30–32,5 kg", or PDC when every set is bodyweight.
export function setLine(sets) {
  const span = (lo, hi) => (lo === hi ? fr(lo) : `${fr(lo)}–${fr(hi)}`);
  const r = sets.map(s => s.r), w = sets.map(s => s.w), top = Math.max(...w);
  return { reps: `${sets.length} × ${span(Math.min(...r), Math.max(...r))}`, weight: top === 0 ? 'PDC' : `${span(Math.min(...w), top)} kg` };
}

// Fiche badge: what changed since the last time, the top weight first, then the best reps at that weight.
// lessIsMore: on an assisted machine the weight is the help, so the hardest set and the gain go the other way.
export function progress(sets, prev, secs = false, lessIsMore = false) {
  if (!prev.length) return { text: 'Nouveau', up: false };
  const pick = lessIsMore ? Math.min : Math.max;
  const topSet = xs => { const w = pick(...xs.map(s => s.w)); return [w, Math.max(...xs.filter(s => s.w === w).map(s => s.r))]; };
  const [w, r] = topSet(sets), [pw, pr] = topSet(prev), dw = Math.round((w - pw) * 100) / 100, d = dw || r - pr, n = Math.abs(d);
  if (!d) return { text: 'Pareil', up: false };
  return { text: `${d > 0 ? '+' : '−'}${dw ? `${fr(n)} kg` : `${n} ${secs ? 's' : n > 1 ? 'reps' : 'rep'}`}`, up: lessIsMore && dw ? d < 0 : d > 0 };
}

// Double progression: once every set reaches the top of the range (12 without an objective), the next session goes one step up.
export function goesUp(last, target) {
  const t = target ?? { sets: 1, repsMax: 12 };
  return last.length >= t.sets && Math.max(...last.map(s => s.w)) > 0 && last.every(s => s.r >= t.repsMax);
}

// Usual load jump: dumbbells go by 2 kg, machines and pulleys by 5 kg, bars by 2,5 kg. Assisted machines go down: their weight is the help.
const DUMBBELL = new Set(['lateral_raise', 'front_raise', 'rear_delt_fly', 'hammer_curl', 'overhead_ext', 'pullover', 'arnold_press', 'concentration_curl',
  'kickback', 'goblet_squat', 'farmer_walk', 'bulgarian_split', 'lunge', 'walking_lunge', 'step_up', 'chest_supported_row']);
const PULLEY = new Set(['face_pull', 'lat_pulldown_close', 'rope_pushdown', 'pallof_press']);
export const stepFor = (id, name) => (/assist/iu.test(name) ? -5 : DUMBBELL.has(id) || /halt[eè]re/iu.test(name) ? 2 : PULLEY.has(id) || /machine|poulie|presse|hammer/iu.test(name) ? 5 : 2.5);

// Done sets per primary muscle over one session, most first.
export function primarySets(session, getEx) {
  const out = {};
  for (const e of session.exercises) {
    const n = e.sets.filter(x => x.done).length;
    if (n) for (const m of getEx(e.ex)?.primary ?? []) out[m] = (out[m] ?? 0) + n;
  }
  return Object.entries(out).sort((a, b) => b[1] - a[1]);
}

export function muscleScores(history, now, getEx) {
  const out = {};
  for (const s of history) {
    if (!s.end || s.end < now - 7 * DAY) continue;
    for (const e of s.exercises) {
      const ex = getEx(e.ex);
      const n = e.sets.filter(x => x.done).length;
      if (!ex || !n) continue;
      for (const m of ex.primary) out[m] = (out[m] ?? 0) + n;
      for (const m of ex.secondary) out[m] = (out[m] ?? 0) + n * 0.5;
    }
  }
  return out;
}

export const level = s => (s <= 0 ? 0 : s < 4 ? 1 : s < 10 ? 2 : s < 15 ? 3 : 4);

export const bmi = (kg, cm) => (kg > 0 && cm > 0 ? kg / (cm / 100) ** 2 : null);

export function weekly(history, now, n = 8) {
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weeks = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(monday);
    d.setDate(d.getDate() - 7 * i); // setDate, not ms arithmetic: survives DST changes
    weeks.push({ start: d.getTime(), sessions: 0, volume: 0 });
  }
  for (const s of history) {
    if (!s.end) continue;
    const w = weeks.findLast(x => x.start <= s.start);
    if (!w || s.start > now) continue;
    w.sessions++;
    w.volume += sessionStats(s).volume;
  }
  return weeks;
}

// The current Monday-start week, for the home dashboard.
export function thisWeek(history, now) {
  const { start, sessions, volume } = weekly(history, now, 1)[0];
  const days = Array(7).fill(false);
  let ms = 0;
  for (const s of history) {
    if (!s.end || s.start < start || s.start > now) continue;
    days[(new Date(s.start).getDay() + 6) % 7] = true;
    ms += s.end - s.start;
  }
  return { start, days, sessions, volume, ms };
}

// The template after the last finished one (matched by name), else the first.
export function nextTemplate(templates, history) {
  if (!templates.length) return null;
  const last = history.filter(s => s.end && templates.some(t => t.name === s.name)).reduce((a, s) => (a && a.start > s.start ? a : s), null);
  return templates[(templates.findIndex(t => t.name === last?.name) + 1) % templates.length];
}

// Exercises grouped by their first primary muscle, in `muscles` order; unknown muscles last, under ''.
export function byMuscle(list, muscles) {
  const key = e => (muscles.includes(e.primary[0]) ? e.primary[0] : '');
  return [...muscles, ''].map(g => [g, list.filter(e => key(e) === g)]).filter(([, es]) => es.length);
}

export const restLeft = (restEnd, now) => (restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : 0);
