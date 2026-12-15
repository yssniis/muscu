import { EXERCISES } from './data.js';
import { num } from './logic.js';

const KEY = 'muscu';

export const defaultState = () => ({
  version: 1, height: null, custom: [], rest: {}, templates: [],
  sessions: [], current: null, measures: [], lastBackup: null,
});

const isObj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
const isSession = s => isObj(s) && typeof s.start === 'number' && Array.isArray(s.exercises);

// Trust boundary: imported files and stored data both pass through here.
export function validateImport(obj) {
  if (!isObj(obj)) throw new Error("Ce fichier n'est pas une sauvegarde Muscu.");
  if (obj.version !== 1) throw new Error('Version de sauvegarde inconnue.');
  const s = { ...defaultState(), ...obj };
  for (const k of ['custom', 'templates', 'sessions', 'measures'])
    if (!Array.isArray(s[k])) throw new Error(`Sauvegarde abîmée (${k}).`);
  if (!isObj(s.rest)) throw new Error('Sauvegarde abîmée (rest).');
  if (!s.sessions.every(isSession) || (s.current !== null && !isSession(s.current)))
    throw new Error('Sauvegarde abîmée (séances).');
  return s;
}

export function load(storage = globalThis.localStorage) {
  let raw = null;
  try {
    raw = storage.getItem(KEY);
    return raw ? validateImport(JSON.parse(raw)) : defaultState();
  } catch {
    // Keep unreadable data aside so the next save cannot erase it for good.
    try { if (raw) storage.setItem(`${KEY}-unreadable`, raw); } catch { /* storage full: nothing more to do */ }
    return defaultState();
  }
}

export function save(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function getEx(state, id) {
  const e = EXERCISES.find(x => x.id === id) ?? state.custom.find(x => x.id === id);
  return e && { ...e, rest: state.rest[id] ?? e.rest ?? 90 };
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

// The goal can come from a backup file: always a whole number 1–14 before it reaches the page.
export const goalOf = st => Math.min(14, Math.max(1, Math.round(num(st.goal)) || 3));
