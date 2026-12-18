import { num, best, sessionStats, records, lastSets, prefill, summary, muscleScores, level, bmi, weekly, restLeft, thisWeek, nextTemplate, byMuscle, setLine, primarySets, progress, goesUp, stepFor } from './logic.js';
import { MUSCLES, EXERCISES, PROGRAMS } from './data.js';
import { load, save, validateImport, getEx, uid, goalOf, SESSIONS_FILE, validateSessionsFile, mergeSessions } from './store.js';
import { bodySVG, zoneSVG } from './body.js';
import { INFO, TYPES, SOURCES, zoneText } from './info.js';
import { lineChart, barChart, ring, esc } from './charts.js';
import { MOVES, moveSVG } from './moves.js';

const DAY = 86400000;
let state = load();
const ui = { view: state.current ? 'session' : 'home', id: null, prev: null, pick: null, side: 'front', cat: null };
const app = document.getElementById('app');
const $ = id => document.getElementById(id);

// ---------- helpers ----------
const pad = n => String(n).padStart(2, '0');
const mmss = s => `${Math.floor(s / 60)}:${pad(s % 60)}`;
const dur = ms => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)}`; };
const date = ms => new Date(ms).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
const kg = n => `${Math.round(n).toLocaleString('fr-FR')} kg`;
const r1 = n => Math.round(n * 10) / 10;
const fmt1 = n => String(r1(n)).replace('.', ',');
const inW = w => String(w).replace('.', ',');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const dayMs = iso => new Date(`${iso}T12:00`).getTime();
const norm = s => s.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
const exName = id => getEx(state, id)?.name ?? 'Exercice supprimé';
const muscles = ids => ids.map(m => MUSCLES[m]).join(', ');
const zoned = (id, m) => { const z = INFO[id]?.zones[m]; return MUSCLES[m] + (z ? ` (${zoneText(m, z)})` : ''); }; // "Pectoraux (haut)"
const musclesZ = id => (getEx(state, id)?.primary ?? []).filter(m => MUSCLES[m]).map(m => zoned(id, m)).join(', ');
const secs = id => /secondes/.test(exName(id)); // plank, farmer walk: their "reps" are seconds
const stillPref = matchMedia('(prefers-reduced-motion: reduce)');
// Exercise pictogram; custom exercises have none. No label = decorative (the name is already next to it).
const pic = (id, cls, animate, label = '') => Object.hasOwn(MOVES, id)
  ? `<div class="${cls}"${label ? '' : ' aria-hidden="true"'}>${moveSVG(MOVES[id], { animate: animate && !stillPref.matches, label, muscles: getEx(state, id) })}</div>` : '';
const setsOf = (s, id) => s.exercises.filter(e => e.ex === id).flatMap(e => e.sets);
const back = (v, label) => `<div class="top"><button class="link" data-act="go" data-v="${v}">‹ ${label}</button></div>`;

function persist() {
  if (!save(state)) alert("Impossible d'enregistrer : le stockage est plein. Exporte tes données dans Réglages.");
}
function commit() { persist(); render(); }
function go(view, id = null) { ui.view = view; ui.id = id; render(); scrollTo(0, 0); }
function toast(msg) {
  const t = $('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2500);
}

// ---------- sound and screen ----------
let actx = null;
function unlockAudio() {
  try { actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch { /* no audio: the bar still flashes */ }
}
function beep() {
  if (!actx) return;
  const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
  o.frequency.value = 880;
  g.gain.setValueAtTime(0.4, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  o.connect(g).connect(actx.destination);
  o.start(t); o.stop(t + 0.3);
}
let lock = null;
async function wake(on) {
  try {
    if (on && !lock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } else if (!on && lock) { await lock.release(); lock = null; }
  } catch { lock = null; }
}

// ---------- views ----------
const V = {};

V.home = () => {
  const lb = state.lastBackup, now = Date.now();
  const late = state.sessions.length && (!lb || now - lb > 14 * DAY);
  const wk = thisWeek(state.sessions, now), goal = goalOf(state), left = goal - wk.sessions, today = (new Date(now).getDay() + 6) % 7;
  const days = wk.days.map((on, i) => {
    const d = new Date(wk.start); d.setDate(d.getDate() + i);
    return `<div class="day${i === today ? ' today' : ''}${on ? ' on' : ''}"><small>${'LMMJVSD'[i]}</small><b>${d.getDate()}</b>${on ? '<span class="vh">séance faite</span>' : ''}</div>`;
  }).join('');
  const t = nextTemplate(state.templates, state.sessions), items = t?.items ?? [];
  const mus = [...new Set(items.flatMap(it => getEx(state, it.ex)?.primary ?? []))].filter(m => Object.hasOwn(MUSCLES, m)).slice(0, 3).map(m => MUSCLES[m]).join(', ');
  const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
  const next = t ? `<div class="next"><div class="grow"><small>Prochaine séance</small>
<b class="disp nx-name${t.name.length > 12 ? ' long' : ''}">${esc(t.name)}</b>${mus ? `<small>${mus}</small>` : ''}<small>${items.length} exercice${items.length > 1 ? 's' : ''}</small></div>
${pic(items[0]?.ex, 'nx-pic', true)}<button class="play" data-act="start" data-id="${esc(t.id)}" aria-label="Démarrer ${esc(t.name)}">${play}</button></div>` : '';
  return `<div class="hello"><h1>Salut 👋</h1><small>${new Date(now).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</small></div>
<div class="week">${days}</div>
<div class="card goal">${ring(wk.sessions / goal, `${wk.sessions}/${goal}`)}<div class="grow"><b>Cette semaine</b>
<small>${left > 0 ? `Encore ${left} séance${left > 1 ? 's' : ''} pour ton objectif` : 'Objectif atteint 💪'}</small>
<div class="kv"><span><b class="disp">${wk.volume >= 1000 ? `${fmt1(wk.volume / 1000)} t` : `${Math.round(wk.volume)} kg`}</b><small>volume</small></span><span><b class="disp">${dur(wk.ms)}</b><small>temps</small></span></div></div></div>
${next}
${late ? `<button class="banner warn" data-act="export">Sauvegarde ${lb ? `il y a ${Math.floor((now - lb) / DAY)} jours` : 'jamais faite'} — exporter maintenant</button>` : ''}
<button class="${next ? 'ghost' : 'big'}" data-act="start">Séance libre</button>
<h2>Mes séances</h2>
${state.templates.map(t => `<div class="card row"><button class="grow left" data-act="start" data-id="${esc(t.id)}"><b>${esc(t.name)}</b><small>${t.items.length} exercice${t.items.length > 1 ? 's' : ''}</small></button><button class="icon" data-act="editTpl" data-id="${esc(t.id)}" aria-label="Modifier ${esc(t.name)}">✎</button></div>`).join('')
  || '<p class="muted">Aucune séance enregistrée. Crée la tienne ou ajoute un programme ci-dessous.</p>'}
<button class="ghost" data-act="newTpl">+ Nouvelle séance</button>
<h2>Programmes</h2>
${PROGRAMS.map(p => `<div class="card row"><div class="grow"><b>${p.name}</b><small>${p.templates.map(t => t.name).join(' · ')}</small></div><button class="ghost sm" data-act="addProgram" data-id="${p.id}">Ajouter</button></div>`).join('')}`;
};

V.template = () => {
  const t = state.templates.find(x => x.id === ui.id);
  if (!t) return V.home();
  return `${back('home', 'Retour')}<h1>Modifier la séance</h1>
<label>Nom<input data-ch="tplName" value="${esc(t.name)}" maxlength="40"></label>
${t.items.map((it, i) => `<div class="card"><div class="row"><b class="grow">${esc(exName(it.ex))}</b>
<button class="icon" data-act="tplMove" data-i="${i}" data-d="-1" aria-label="Monter">↑</button>
<button class="icon" data-act="tplMove" data-i="${i}" data-d="1" aria-label="Descendre">↓</button>
<button class="icon danger" data-act="tplDel" data-i="${i}" aria-label="Retirer">✕</button></div>
<div class="row nums">${[['sets', 'Séries'], ['repsMin', 'Reps min'], ['repsMax', 'Reps max']].map(([k, l]) =>
    `<label>${l}<input inputmode="numeric" data-ch="tplItem" data-i="${i}" data-k="${k}" value="${esc(it[k])}"></label>`).join('')}</div></div>`).join('')}
<button class="ghost" data-act="pick" data-mode="tpl">+ Ajouter un exercice</button>
<button class="big" data-act="go" data-v="home">Terminé</button>
<button class="danger-btn" data-act="delTpl">Supprimer cette séance</button>`;
};

// Built-in and visible custom exercises, by name, grouped by primary muscle (« Autres » last).
const exGroups = () => byMuscle([...EXERCISES, ...state.custom.filter(e => !e.hidden)].sort((a, b) => a.name.localeCompare(b.name, 'fr')), Object.keys(MUSCLES));

V.picker = () => {
  const groups = exGroups();
  return `<div class="top"><button class="link" data-act="pickBack">‹ Retour</button></div><h1>Ajouter un exercice</h1>
<input type="search" id="q" placeholder="Rechercher (nom ou muscle)" autocomplete="off" aria-label="Rechercher">
<div class="fchips" role="group" aria-label="Filtrer par muscle"><button data-act="pgrp" data-g="" aria-pressed="true">Tout</button>${groups.map(([g]) => `<button data-act="pgrp" data-g="${g || 'autres'}" aria-pressed="false">${g ? MUSCLES[g] : 'Autres'}</button>`).join('')}</div>
<div id="plist">${groups.map(([g, es]) => {
    return `<section class="grp" data-g="${g || 'autres'}"><h2>${g ? MUSCLES[g] : 'Autres'}</h2>${es.map(e => `<button class="item pic" data-act="pickEx" data-id="${esc(e.id)}" data-s="${esc(norm(`${e.name} ${muscles(e.primary)}`))}">${pic(e.id, 'thumb', false)}<span class="grow"><b>${esc(e.name)}</b><small>${muscles(e.primary)}</small></span></button>`).join('')}</section>`;
  }).join('')}</div>
<button class="ghost" data-act="go" data-v="exform">+ Créer un exercice</button>`;
};

V.exform = () => {
  const chips = n => `<div class="chips">${Object.entries(MUSCLES).map(([id, l]) => `<label class="chip"><input type="checkbox" name="${n}" value="${id}"><span>${l}</span></label>`).join('')}</div>`;
  return `<div class="top"><button class="link" data-act="exBack">‹ Retour</button></div><h1>Nouvel exercice</h1>
<label>Nom<input id="exName" maxlength="40"></label>
<p class="lbl">Muscles principaux</p>${chips('p')}
<p class="lbl">Muscles secondaires (facultatif)</p>${chips('s')}
<label>Repos (secondes)<input id="exRest" inputmode="numeric" value="90"></label>
<button class="big" data-act="exSave">Créer l'exercice</button>`;
};

V.session = () => {
  const c = state.current;
  if (!c) return V.home();
  const fin = c.exercises.filter(e => e.sets.length && e.sets.every(s => s.done)).length;
  const ce = c.exercises.findIndex(e => e.sets.some(s => !s.done)), cs = ce < 0 ? -1 : c.exercises[ce].sets.findIndex(s => !s.done);
  return `<div class="top row shead">${ring(c.exercises.length ? fin / c.exercises.length : 0, `${fin}/${c.exercises.length}`)}<div class="grow"><h1>${esc(c.name)}</h1><small id="elapsed">${dur(Date.now() - c.start)}</small></div><button class="primary sm" data-act="finish">Terminer</button></div>
${'wakeLock' in navigator ? '' : '<p class="hint">Astuce : règle « Verrouillage auto » sur « Jamais » pendant ta séance pour garder le chrono à l\'écran.</p>'}
${c.exercises.map((e, ei) => {
    const ls = lastSets(e.ex, state.sessions), last = summary(ls), more = secs(e.ex) ? '5 s' : '1 rep', st = stepFor(e.ex, exName(e.ex));
    const goal = e.target ? ` · <span class="nw">objectif ${e.target.sets}×${e.target.repsMin}–${e.target.repsMax}</span>` : '';
    const tip = !ls.length ? '' : ls.every(x => x.w === 0) ? `vise ${more} de plus`
      : goesUp(ls, e.target) ? (st > 0 ? `monte de ${inW(st)} kg` : `baisse l'aide de ${inW(-st)} kg`) : `même poids, vise ${more} de plus`;
    return `<div class="card"><div class="row">${pic(e.ex, 'thumb', true)}<button class="link grow left" data-act="exView" data-id="${esc(e.ex)}"><b>${esc(exName(e.ex))}</b></button><button class="icon danger" data-act="exRemove" data-ei="${ei}" aria-label="Retirer l'exercice">✕</button></div>
<small>${last ? `Dernière fois : ${esc(last)}` : 'Première fois'}${goal}</small>${tip ? `<small class="tip">Conseil : ${tip}</small>` : ''}
${e.sets.map((s, si) => `<div class="set${s.done ? ' done' : ''}${ei === ce && si === cs ? ' cur' : ''}" data-ei="${ei}" data-si="${si}"><span class="n">${si + 1}</span>
<label class="f"><input inputmode="decimal" data-ch="set" data-k="w" value="${esc(inW(s.w))}" placeholder="0" aria-label="Poids série ${si + 1}"><span>kg</span></label>
<label class="f"><input inputmode="numeric" data-ch="set" data-k="r" value="${esc(s.r)}" aria-label="Répétitions série ${si + 1}"><span>reps</span></label>
<button class="icon" data-act="setDel" aria-label="Supprimer la série ${si + 1}">✕</button>
<button class="check" data-act="setDone" aria-label="${s.done ? 'Annuler' : 'Valider'} la série ${si + 1}">${s.done ? '✓' : ''}</button></div>`).join('')}
<button class="ghost sm" data-act="setAdd" data-ei="${ei}">+ Série</button></div>`;
  }).join('')}
<button class="ghost" data-act="pick" data-mode="session">+ Ajouter un exercice</button>`;
};

V.summary = () => {
  const s = state.sessions.find(x => x.id === ui.id);
  if (!s) return V.home();
  const st = sessionStats(s), rec = records(s, state.sessions);
  return `<h1>Séance terminée 💪</h1><p class="muted">${esc(s.name)} · ${date(s.start)}</p>
<div class="stats"><div><b>${dur(st.duration)}</b><small>Durée</small></div><div><b>${st.sets}</b><small>Séries</small></div><div><b>${kg(st.volume)}</b><small>Volume</small></div></div>
<h2>Records</h2>
${rec.map(r => `<div class="card row"><span class="grow">🏆 ${esc(exName(r.ex))}</span><span><b>${r.kind === 'w' ? `1RM ≈ ${fmt1(r.value)} kg` : `${r.value} reps`}</b><small>avant : ${r.kind === 'w' ? `${fmt1(r.previous)} kg` : r.previous}</small></span></div>`).join('')
  || '<p class="muted">Pas de nouveau record cette fois.</p>'}
<button class="ghost" data-act="go" data-v="body">Voir les muscles travaillés</button>
<button class="big" data-act="go" data-v="home">OK</button>`;
};

// Session poster ("fiche"): Historique shows the latest session's, each session's page its own.
function poster(s, latest) {
  const st = sessionStats(s), rec = records(s, state.sessions), get = id => getEx(state, id), h = latest ? 'h2' : 'h1';
  const sc = muscleScores([s], s.end, get), lv = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, level(sc[m] ?? 0)]));
  const cards = s.exercises.map(e => ({ ex: e.ex, sets: e.sets.filter(x => x.done) })).filter(e => e.sets.length), main = primarySets(s, get);
  return `<section class="poster"><${h}>${esc(s.name)}</${h}><p class="muted">${latest ? 'Dernière séance · ' : ''}${date(s.start)}</p>
<div class="stats"><div><b>${st.sets}</b><small>Séries</small></div><div><b>${dur(st.duration)}</b><small>Durée</small></div><div><b>${kg(st.volume)}</b><small>Volume</small></div></div>
${rec.length ? `<p class="precs">🏆 Records : ${rec.map(r => esc(exName(r.ex))).join(', ')}</p>` : ''}
<div class="pbody"><div>${bodySVG('front', lv)}<small>Face</small></div><div>${bodySVG('back', lv)}<small>Dos</small></div></div>
<div class="legend"><span><i class="l1"></i>moins de 4 séries</span><span><i class="l2"></i>4–9</span><span><i class="l3"></i>10–14</span><span><i class="l4"></i>15 et +</span></div>
<div class="pgrid">${cards.map((e, i) => { const l = setLine(e.sets), pg = progress(e.sets, lastSets(e.ex, state.sessions.filter(h => h.start < s.start)), secs(e.ex), stepFor(e.ex, exName(e.ex)) < 0); return `<article class="pcard"><div class="ph"><span>${i + 1}</span><b>${esc(exName(e.ex))}</b></div>
${pic(e.ex, 'pdraw', true) || '<div class="pdraw"></div>'}<p class="pset"><span>${esc(l.reps)}</span><span>${esc(l.weight)}</span></p>
<p class="pprog${pg.up ? ' up' : ''}">${esc(pg.text)}<span class="vh"> par rapport à la dernière fois</span></p><small>${musclesZ(e.ex)}</small></article>`; }).join('')}</div>
${main.length ? `<h3>Muscles principaux ciblés</h3><ul class="pmus">${main.map(([m, n]) => `<li><i class="l${lv[m]}"></i><b>${MUSCLES[m]}</b><small>${n} série${n > 1 ? 's' : ''}</small></li>`).join('')}</ul>` : ''}</section>`;
}

V.history = () => {
  const w = weekly(state.sessions, Date.now());
  const lab = x => new Date(x.start).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  const list = [...state.sessions].sort((a, b) => b.start - a.start);
  const ids = [...new Set(state.sessions.flatMap(s => s.exercises.map(e => e.ex)))].sort((a, b) => exName(a).localeCompare(exName(b), 'fr'));
  return `<h1>Historique</h1>
<h2>Séances par semaine</h2>${barChart(w.map(x => ({ label: lab(x), value: x.sessions })))}
${list.length ? poster(list[0], true) : ''}
<h2>Séances</h2>
${list.map(s => { const st = sessionStats(s); return `<button class="item" data-act="go" data-v="detail" data-id="${esc(s.id)}"><b>${esc(s.name)}</b><small>${date(s.start)} · ${dur(st.duration)} · ${st.sets} série${st.sets > 1 ? 's' : ''} · ${kg(st.volume)}</small></button>`; }).join('')
  || '<p class="muted">Aucune séance pour l\'instant.</p>'}
${ids.length ? `<h2>Par exercice</h2>${ids.map(id => `<button class="item" data-act="exView" data-id="${esc(id)}"><b>${esc(exName(id))}</b></button>`).join('')}` : ''}`;
};

V.detail = () => {
  const s = state.sessions.find(x => x.id === ui.id);
  if (!s) return V.history();
  return `${back('history', 'Historique')}${poster(s, false)}
<h2>Détail des séries</h2>
${s.exercises.map((e, ei) => `<div class="card"><button class="link left" data-act="exView" data-id="${esc(e.ex)}"><b>${esc(exName(e.ex))}</b></button>
${e.sets.map((x, si) => `<div class="set past done"><span class="n">${si + 1}</span>
<label class="f"><input inputmode="decimal" data-ch="past" data-ei="${ei}" data-si="${si}" data-k="w" value="${esc(inW(x.w))}" aria-label="Poids"><span>kg</span></label>
<label class="f"><input inputmode="numeric" data-ch="past" data-ei="${ei}" data-si="${si}" data-k="r" value="${esc(x.r)}" aria-label="Répétitions"><span>reps</span></label></div>`).join('')}</div>`).join('')}
<button class="danger-btn" data-act="delSession">Supprimer la séance</button>`;
};

// The exercise's muscles, written and drawn: main ones lime, helpers dark green, a worked zone cut out of its muscle.
// Custom exercises have no info: their muscles are drawn whole.
function xinfo(id, ex) {
  const info = INFO[id], zones = info?.zones ?? {};
  const main = ex.primary.filter(m => MUSCLES[m]), help = ex.secondary.filter(m => MUSCLES[m] && !main.includes(m));
  if (!main.length && !help.length) return '';
  const hl = {};
  for (const [list, cls] of [[help, 'zs'], [main, 'zp']]) for (const m of list) for (const k of zones[m]?.map(z => `${m}.${z}`) ?? [m]) hl[k] = cls;
  const label = side => `${side} : ${main.map(m => zoned(id, m)).join(', ')}${help.length ? ` ; aide : ${help.map(m => zoned(id, m)).join(', ')}` : ''}`;
  const rows = [...main.map(m => ['zp', m, zoneText(m, zones[m]) || 'toute la zone']), ...help.map(m => ['zs', m, zones[m] ? `aide · ${zoneText(m, zones[m])}` : 'aide'])];
  const [type, says] = TYPES[info?.type] ?? [];
  return `<section class="xinfo">${type ? `<p class="xtype"><b>${type}</b>${says}</p>` : ''}
<div class="xmaps"><div>${zoneSVG('front', hl, label('Face'))}<small>Face</small></div><div>${zoneSVG('back', hl, label('Dos'))}<small>Dos</small></div></div>
<h2>Muscles ciblés</h2><ul class="xmus">${rows.map(([c, m, z]) => `<li><i class="${c}"></i><b>${MUSCLES[m]}</b><span>${z}</span></li>`).join('')}</ul>
${info ? `<p class="xdesc">${esc(info.desc)}</p><p class="xsrc">Sources : ${info.src.map(k => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a>`).join(' · ')}</p>` : ''}</section>`;
}

V.exercise = () => {
  const id = ui.id, ex = getEx(state, id);
  const sorted = [...state.sessions].sort((a, b) => a.start - b.start);
  const bests = sorted.map(s => ({ s, b: best(setsOf(s, id)) })).filter(x => x.b);
  const kind = bests.some(x => x.b.kind === 'w') ? 'w' : 'r';
  const pts = bests.filter(x => x.b.kind === kind).map(x => ({ x: x.s.start, y: r1(x.b.value) }));
  const rec = pts.length ? Math.max(...pts.map(p => p.y)) : null;
  const recent = bests.slice(-10).reverse();
  return `<div class="top"><button class="link" data-act="back">‹ Retour</button></div><h1>${esc(ex?.name ?? 'Exercice supprimé')}</h1>
${pic(id, 'move-big', true, `Mouvement : ${ex?.name ?? ''}`)}
${ex ? xinfo(id, ex) : ''}
${rec !== null ? `<div class="stats"><div><b>${kind === 'w' ? `${fmt1(rec)} kg` : rec}</b><small>${kind === 'w' ? 'Record (1RM estimé)' : 'Record (répétitions)'}</small></div><div><b>${bests.length}</b><small>Séances</small></div></div>` : ''}
${pts.length ? `<h2>${kind === 'w' ? '1RM estimé par séance' : 'Répétitions max par séance'}</h2>${lineChart(pts, { unit: kind === 'w' ? ' kg' : '' })}` : '<p class="muted">Pas encore de séance avec cet exercice.</p>'}
${ex ? `<label>Repos par défaut (secondes)<input inputmode="numeric" data-ch="exRest" value="${esc(ex.rest)}"></label>` : ''}
${recent.length ? `<h2>Dernières séances</h2>${recent.map(({ s }) => `<div class="card row"><span class="grow">${date(s.start)}</span><span>${esc(summary(setsOf(s, id).filter(x => x.done)))}</span></div>`).join('')}` : ''}`;
};

const scores = () => muscleScores(state.sessions, Date.now(), id => getEx(state, id));

V.body = () => {
  const sc = scores();
  const lv = Object.fromEntries(Object.keys(MUSCLES).map(m => [m, level(sc[m] ?? 0)]));
  const least = Object.keys(MUSCLES).sort((a, b) => (sc[a] ?? 0) - (sc[b] ?? 0)).slice(0, 3);
  return `<h1>Corps</h1><p class="muted">Séries des 7 derniers jours (muscle principal 1, secondaire 0,5)</p>
<div class="seg" role="group" aria-label="Côté du corps"><button data-act="side" data-s="front" aria-pressed="${ui.side !== 'back'}">Face</button><button data-act="side" data-s="back" aria-pressed="${ui.side === 'back'}">Dos</button></div>
<div class="flipwrap"><div class="flip${ui.side === 'back' ? ' back' : ''}" id="flip"><div class="face">${bodySVG('front', lv)}</div><div class="face b">${bodySVG('back', lv)}</div></div></div>
<p id="mi" class="mi muted">Touche un muscle pour voir le détail</p>
<div class="legend"><span><i class="l0"></i>0</span><span><i class="l1"></i>moins de 4</span><span><i class="l2"></i>4–9</span><span><i class="l3"></i>10–14</span><span><i class="l4"></i>15 et +</span></div>
<h2>Les moins travaillés</h2>
${least.map(m => `<div class="card row"><span class="grow">${MUSCLES[m]}</span><b>${fmt1(sc[m] ?? 0)} série${(sc[m] ?? 0) > 1 ? 's' : ''}</b></div>`).join('')}`;
};

V.measures = () => {
  const h = state.height;
  const ms = [...state.measures].sort((a, b) => a.date.localeCompare(b.date));
  const last = ms.at(-1), b = last ? bmi(last.weight, h) : null;
  const cat = b === null ? '' : b < 18.5 ? 'insuffisance pondérale' : b < 25 ? 'normal' : b < 30 ? 'surpoids' : 'obésité';
  const waist = ms.filter(m => m.waist);
  return `<h1>Mesures</h1>
${h ? '' : `<div class="card"><label>Ta taille (cm), pour calculer l'IMC<input id="hIn" inputmode="numeric" placeholder="ex. 178"></label><button class="primary" data-act="setHeight">Enregistrer ma taille</button></div>`}
${last ? `<div class="stats"><div><b>${fmt1(last.weight)} kg</b><small>Poids</small></div><div><b>${b === null ? '—' : fmt1(b)}</b><small>IMC${cat ? ` · ${cat}` : ''}</small></div>${last.waist ? `<div><b>${fmt1(last.waist)} cm</b><small>Tour de taille</small></div>` : ''}</div>` : ''}
<details class="card"${ms.length ? '' : ' open'}><summary>+ Nouvelle mesure</summary>
<label>Date<input type="date" id="mDate" value="${today()}"></label>
<label>Poids (kg)<input id="mW" inputmode="decimal" placeholder="ex. 78,5"></label>
<label>Tour de taille (cm, facultatif)<input id="mWaist" inputmode="decimal"></label>
<button class="primary" data-act="addMeasure">Enregistrer</button></details>
${ms.length ? `<h2>Poids</h2>${lineChart(ms.map(m => ({ x: dayMs(m.date), y: m.weight })), { unit: ' kg' })}` : ''}
${ms.length && h ? `<h2>IMC</h2>${lineChart(ms.map(m => ({ x: dayMs(m.date), y: r1(bmi(m.weight, h)) })), { bands: [18.5, 25, 30] })}` : ''}
${waist.length ? `<h2>Tour de taille</h2>${lineChart(waist.map(m => ({ x: dayMs(m.date), y: m.waist })), { unit: ' cm' })}` : ''}
${ms.length ? `<h2>Historique</h2>${[...ms].reverse().map(m => `<div class="card row"><span class="grow">${new Date(dayMs(m.date)).toLocaleDateString('fr-FR')}</span><span>${fmt1(m.weight)} kg${m.waist ? ` · ${fmt1(m.waist)} cm` : ''}</span><button class="icon danger" data-act="delMeasure" data-id="${esc(m.id)}" aria-label="Supprimer la mesure">✕</button></div>`).join('')}` : ''}`;
};

V.settings = () => {
  const lb = state.lastBackup;
  const custom = state.custom.filter(e => !e.hidden);
  return `<h1>Réglages</h1>
<label>Taille (cm)<input inputmode="numeric" data-ch="height" value="${esc(state.height ?? '')}"></label>
<label>Objectif : séances par semaine<input inputmode="numeric" data-ch="goal" value="${goalOf(state)}"></label>
<h2>Sauvegarde</h2>
<p class="muted">Tes données restent sur ce téléphone, rien n'est envoyé en ligne. Si tu supprimes l'app de l'écran d'accueil, elles sont effacées : exporte-les régulièrement dans Fichiers ou iCloud.</p>
<p>Dernière sauvegarde : <b>${lb ? date(lb) : 'jamais'}</b></p>
<button class="primary" data-act="export">Exporter mes données</button>
<label class="ghost filebtn">Importer une sauvegarde<input type="file" id="imp" class="vh" accept=".json,application/json"></label>
<h2>Mes exercices</h2>
${custom.map(e => `<div class="card row"><span class="grow">${esc(e.name)}<small>${muscles(e.primary)}</small></span><button class="icon danger" data-act="hideEx" data-id="${esc(e.id)}" aria-label="Supprimer ${esc(e.name)}">✕</button></div>`).join('') || '<p class="muted">Aucun exercice perso.</p>'}
<button class="ghost" data-act="go" data-v="exform">+ Exercice perso</button>
<p class="muted small">${EXERCISES.length} exercices intégrés · Muscu</p>`;
};

// One category at a time, so only its drawings animate.
V.catalog = () => {
  const groups = exGroups(), [cat, es] = groups.find(([g]) => g === ui.cat) ?? groups[0];
  return `<h1>Exercices</h1>
<div class="fchips" role="group" aria-label="Catégorie">${groups.map(([g]) => `<button data-act="cgrp" data-g="${g}" aria-pressed="${g === cat}">${g ? MUSCLES[g] : 'Autres'}</button>`).join('')}</div>
<div class="cgrid">${es.map(e => `<button class="ccard" data-act="exView" data-id="${esc(e.id)}">${pic(e.id, 'cpic', true) || '<div class="cpic"></div>'}<b>${esc(e.name)}</b>${INFO[e.id]?.zones[cat] ? `<small>Zone : ${zoneText(cat, INFO[e.id].zones[cat])}</small>` : ''}</button>`).join('')}</div>`;
};

// ---------- render ----------
const TAB = { home: 'home', session: 'home', template: 'home', picker: 'home', exform: 'home', summary: 'home', history: 'history', detail: 'history', exercise: 'history', catalog: 'catalog', body: 'body', measures: 'measures', settings: 'settings' };

function render() {
  app.innerHTML = V[ui.view]();
  const tab = (ui.view === 'exercise' && TAB[ui.prev?.view]) || TAB[ui.view]; // a sheet keeps the tab it was opened from
  for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.v === tab);
  if (ui.view === 'catalog') document.querySelector('.fchips [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  wake(!!state.current);
  tick();
}

function tick() {
  const c = state.current, bar = $('rest');
  const el = $('elapsed');
  if (el && c) el.textContent = dur(Date.now() - c.start);
  if (!c?.restEnd) { bar.hidden = true; return; }
  const left = restLeft(c.restEnd, Date.now());
  if (!left && Date.now() - c.restEnd > 60000) { c.restEnd = null; persist(); bar.hidden = true; return; }
  bar.hidden = false;
  $('rest-t').textContent = left ? `Repos ${mmss(left)}` : 'C\'est reparti !';
  bar.classList.toggle('flash', !left);
  if (!left && c.beeped !== c.restEnd) { c.beeped = c.restEnd; beep(); persist(); }
}
setInterval(tick, 250);

// ---------- actions ----------
const cur = () => state.current;
const newSet = (ex, i, target) => ({ ...prefill(ex, i, state.sessions, target, stepFor(ex, exName(ex))), done: false });
const rowOf = el => { const r = el.closest('.set'); return [r, +r.dataset.ei, +r.dataset.si]; };

const A = {
  go: d => go(d.v, d.id ?? null),
  tab: d => { ui.pick = null; go(d.v === 'home' && state.current ? 'session' : d.v); },
  back: () => go(ui.prev?.view ?? 'history', ui.prev?.id ?? null),

  start: d => {
    if (state.current) { toast('Une séance est déjà en cours'); return go('session'); }
    const t = state.templates.find(x => x.id === d.id);
    state.current = {
      id: uid(), name: t?.name ?? 'Séance libre', start: Date.now(), end: null,
      exercises: (t?.items ?? []).map(it => ({ ex: it.ex, target: { sets: it.sets, repsMin: it.repsMin, repsMax: it.repsMax },
        sets: Array.from({ length: it.sets }, (_, i) => newSet(it.ex, i, it)) })),
    };
    unlockAudio(); persist(); go('session');
  },
  addProgram: d => {
    const p = PROGRAMS.find(x => x.id === d.id);
    state.templates.push(...p.templates.map(t => ({ id: uid(), name: t.name, items: t.items.map(i => ({ ...i })) })));
    commit(); toast(`Ajouté : ${p.templates.map(t => t.name).join(', ')}`);
  },
  newTpl: () => { const t = { id: uid(), name: 'Nouvelle séance', items: [] }; state.templates.push(t); persist(); go('template', t.id); },
  editTpl: d => go('template', d.id),
  delTpl: () => {
    const t = state.templates.find(x => x.id === ui.id);
    if (!confirm(`Supprimer la séance « ${t.name} » ? Ton historique n'est pas touché.`)) return;
    state.templates = state.templates.filter(x => x !== t); persist(); go('home');
  },
  tplMove: d => {
    const items = state.templates.find(x => x.id === ui.id).items, i = +d.i, j = i + +d.d;
    if (j < 0 || j >= items.length) return;
    [items[i], items[j]] = [items[j], items[i]]; commit();
  },
  tplDel: d => { state.templates.find(x => x.id === ui.id).items.splice(+d.i, 1); commit(); },

  pick: d => { ui.pick = { mode: d.mode, view: ui.view, id: ui.id }; go('picker'); },
  pickBack: () => { const p = ui.pick; ui.pick = null; go(p?.view ?? 'home', p?.id ?? null); },
  pickEx: d => {
    const p = ui.pick ?? { mode: 'session', view: 'session' };
    if (p.mode === 'tpl') state.templates.find(x => x.id === p.id)?.items.push({ ex: d.id, sets: 3, repsMin: 8, repsMax: 12 });
    else if (cur()) {
      const n = lastSets(d.id, state.sessions).length || 3;
      cur().exercises.push({ ex: d.id, target: null, sets: Array.from({ length: n }, (_, i) => newSet(d.id, i, null)) });
    }
    ui.pick = null; persist(); go(p.view, p.id);
  },
  exBack: () => go(ui.pick ? 'picker' : 'settings'),
  exSave: () => {
    const name = $('exName').value.trim();
    const checked = n => [...document.querySelectorAll(`input[name="${n}"]:checked`)].map(i => i.value);
    const primary = checked('p'), secondary = checked('s').filter(m => !primary.includes(m));
    if (!name) return alert("Donne un nom à l'exercice.");
    if (!primary.length) return alert('Choisis au moins un muscle principal.');
    const rest = Math.round(num($('exRest').value));
    state.custom.push({ id: `c_${uid()}`, name, primary, secondary, rest: rest >= 10 && rest <= 900 ? rest : 90 });
    persist(); go(ui.pick ? 'picker' : 'settings'); toast(`Exercice créé : ${name}`);
  },

  setDone: (d, el) => {
    const [row, ei, si] = rowOf(el), e = cur().exercises[ei], s = e.sets[si];
    if (s.done) { s.done = false; return commit(); }
    const w = num(row.querySelector('[data-k="w"]').value), r = Math.round(num(row.querySelector('[data-k="r"]').value));
    if (r <= 0) return toast('Indique le nombre de répétitions');
    Object.assign(s, { w, r, done: true });
    for (const n of e.sets.slice(si + 1)) if (!n.done && n.w === '') n.w = w; // first time: no retyping the weight
    const rest = getEx(state, e.ex)?.rest ?? 90;
    Object.assign(cur(), { restEnd: Date.now() + rest * 1000, restDur: rest, restEx: e.ex });
    unlockAudio(); commit();
  },
  setAdd: d => {
    const e = cur().exercises[+d.ei], prev = e.sets.at(-1);
    e.sets.push(prev ? { w: prev.w, r: prev.r, done: false } : newSet(e.ex, 0, e.target));
    commit();
  },
  setDel: (d, el) => { const [, ei, si] = rowOf(el); cur().exercises[ei].sets.splice(si, 1); commit(); },
  exRemove: d => {
    const e = cur().exercises[+d.ei];
    if (e.sets.some(s => s.done) && !confirm(`Retirer ${exName(e.ex)} et ses séries validées ?`)) return;
    cur().exercises.splice(+d.ei, 1); commit();
  },
  exView: d => { ui.prev = { view: ui.view, id: ui.id }; go('exercise', d.id); },
  finish: () => {
    const c = cur();
    const exercises = c.exercises.map(e => ({ ex: e.ex, sets: e.sets.filter(s => s.done).map(({ w, r }) => ({ w, r, done: true })) })).filter(e => e.sets.length);
    if (!exercises.length) {
      if (!confirm('Aucune série validée. Abandonner cette séance ?')) return;
      state.current = null; persist(); return go('home');
    }
    if (!confirm('Terminer la séance ? Les séries non validées seront supprimées.')) return;
    const s = { id: c.id, name: c.name, start: c.start, end: Date.now(), exercises };
    state.sessions.push(s); state.current = null; persist(); go('summary', s.id);
  },

  rest: d => {
    const c = cur(); if (!c?.restEnd) return;
    const now = Date.now(), base = Math.max(c.restEnd, now);
    c.restEnd = Math.max(now, base + +d.d * 1000);
    c.restDur = Math.max(0, (c.restDur ?? 90) + +d.d);
    persist(); tick();
  },
  restSkip: () => { if (cur()) { cur().restEnd = null; persist(); tick(); } },
  restKeep: () => {
    const c = cur(); if (!c?.restEx) return;
    state.rest[c.restEx] = Math.max(10, c.restDur ?? 90); persist();
    toast(`Repos de ${exName(c.restEx)} : ${mmss(state.rest[c.restEx])}`);
  },

  delSession: () => {
    if (!confirm('Supprimer définitivement cette séance ?')) return;
    state.sessions = state.sessions.filter(s => s.id !== ui.id); persist(); go('history');
  },
  side: d => {
    ui.side = d.s;
    $('flip').classList.toggle('back', d.s === 'back');
    for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', b.dataset.s === d.s);
  },
  cgrp: d => { ui.cat = d.g; render(); },
  pgrp: (d, el) => {
    for (const b of document.querySelectorAll('.fchips button')) b.setAttribute('aria-pressed', b === el);
    filterPicker();
  },
  setHeight: () => {
    const v = num($('hIn').value);
    if (v < 100 || v > 250) return alert('Indique ta taille en centimètres (entre 100 et 250).');
    state.height = v; commit();
  },
  addMeasure: () => {
    const w = num($('mW').value), waist = num($('mWaist').value);
    if (w < 20 || w > 400) return alert('Indique ton poids en kg.');
    state.measures.push({ id: uid(), date: $('mDate').value || today(), weight: w, ...(waist > 0 ? { waist } : {}) });
    commit(); toast('Mesure enregistrée');
  },
  delMeasure: d => {
    if (!confirm('Supprimer cette mesure ?')) return;
    state.measures = state.measures.filter(m => m.id !== d.id); commit();
  },
  hideEx: d => {
    const e = state.custom.find(x => x.id === d.id);
    if (!confirm(`Supprimer ${e.name} de ta liste ? Il reste dans ton historique.`)) return;
    e.hidden = true; commit();
  },
  export: async () => {
    const name = `muscu-${today()}.json`;
    const file = new File([JSON.stringify(state)], name, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: name });
      else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(file); a.download = name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    } catch (e) {
      if (e.name === 'AbortError') return; // closed the share sheet: nothing saved
      return alert(`Export impossible : ${e.message}`);
    }
    state.lastBackup = Date.now(); commit(); toast('Sauvegarde exportée');
  },
};

async function importFile(file) {
  if (!file) return;
  try {
    const obj = JSON.parse(await file.text());
    if (obj?.type === SESSIONS_FILE) {
      const add = validateSessionsFile(obj), n = `${add.length} séance${add.length > 1 ? 's' : ''}`;
      if (!confirm(`Ajouter ${n} à ton historique ? Le reste de tes données ne change pas.`)) return;
      state.sessions = mergeSessions(state.sessions, add); persist(); go('history'); toast(`${n} ajoutée${add.length > 1 ? 's' : ''}`);
      return;
    }
    const s = validateImport(obj);
    if (!confirm(`Remplacer toutes tes données par cette sauvegarde (${s.sessions.length} séances, ${s.measures.length} mesures) ?`)) return;
    state = s; ui.view = state.current ? 'session' : 'home'; commit(); toast('Sauvegarde importée');
  } catch (e) {
    alert(`Import impossible : ${e instanceof SyntaxError ? "ce fichier n'est pas une sauvegarde Muscu." : e.message} Tes données n'ont pas été modifiées.`);
  }
}

// Picker: search text and muscle chip combine; a group with nothing left is hidden.
function filterPicker() {
  const q = norm($('q').value.trim()), g = document.querySelector('.fchips [aria-pressed="true"]')?.dataset.g ?? '';
  for (const b of document.querySelectorAll('#plist .item')) b.hidden = !b.dataset.s.includes(q);
  for (const s of document.querySelectorAll('#plist .grp')) s.hidden = (g && s.dataset.g !== g) || !s.querySelector('.item:not([hidden])');
}

const CH = {
  goal: el => { el.value = state.goal = goalOf({ goal: el.value }); },
  set: el => { const [, ei, si] = rowOf(el); const s = cur().exercises[ei].sets[si]; s[el.dataset.k] = el.dataset.k === 'r' ? Math.round(num(el.value)) : num(el.value); },
  past: el => {
    const s = state.sessions.find(x => x.id === ui.id), set = s.exercises[+el.dataset.ei].sets[+el.dataset.si];
    set[el.dataset.k] = el.dataset.k === 'r' ? Math.round(num(el.value)) : num(el.value);
    document.querySelector('.poster').outerHTML = poster(s, false); // only the poster: the inputs stay, so the keyboard moves on
  },
  tplName: el => { state.templates.find(x => x.id === ui.id).name = el.value.trim() || 'Séance'; },
  tplItem: el => { state.templates.find(x => x.id === ui.id).items[+el.dataset.i][el.dataset.k] = Math.max(1, Math.round(num(el.value))); },
  height: el => {
    const v = num(el.value);
    if (el.value && (v < 100 || v > 250)) { alert('Indique ta taille en centimètres (entre 100 et 250).'); el.value = state.height ?? ''; return; }
    state.height = el.value ? v : null;
  },
  exRest: el => { const v = Math.round(num(el.value)); if (v >= 10 && v <= 900) state.rest[ui.id] = v; else el.value = getEx(state, ui.id).rest; },
};

// ---------- events ----------
document.addEventListener('click', e => {
  const m = ui.view === 'body' && e.target.closest('[data-m]'); // the poster's body map is not tappable
  if (m) {
    const id = m.dataset.m, sc = scores()[id] ?? 0;
    for (const p of document.querySelectorAll('.m')) p.classList.toggle('sel', p.dataset.m === id);
    $('mi').textContent = `${MUSCLES[id]} : ${fmt1(sc)} série${sc > 1 ? 's' : ''} en 7 jours`;
    return;
  }
  const el = e.target.closest('[data-act]');
  if (el) A[el.dataset.act]?.(el.dataset, el);
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'imp') { importFile(el.files[0]); el.value = ''; return; }
  if (el.dataset.ch) { CH[el.dataset.ch](el); persist(); } // no re-render: keeps the keyboard on the next field
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') filterPicker();
});
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { wake(!!state.current); tick(); } });

navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
render();
