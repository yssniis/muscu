// Animated exercise pictograms. A pose is segment angles in degrees (0 = right, 90 = up)
// plus an anchor joint held at a point. Angles are interpolated, then positions recomputed,
// so limbs keep their length. Optional IK pins the hands (hx, hy) or the far foot (fx, fy).
import { esc } from './charts.js';

const LEN = { torso: 28, neck: 9, uarm: 15, farm: 14, thigh: 18, shin: 18, foot: 6 };
const RAD = Math.PI / 180;
const step = ([x, y], a, l) => [x + l * Math.cos(a * RAD), y - l * Math.sin(a * RAD)];

function ik(base, tx, ty, l1, l2, bend) {
  const a = Math.atan2(ty - base[1], tx - base[0]);
  const d = Math.min(Math.max(Math.hypot(tx - base[0], ty - base[1]), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const mid = [base[0] + l1 * Math.cos(a + bend * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))),
    base[1] + l1 * Math.sin(a + bend * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))];
  const b = Math.atan2(ty - mid[1], tx - mid[0]);
  return [mid, [mid[0] + l2 * Math.cos(b), mid[1] + l2 * Math.sin(b)]];
}

function pose(m, p) {
  const k = m.size ?? 1, L = Object.fromEntries(Object.entries(LEN).map(([n, v]) => [n, v * k]));
  // Front view: far arm mirrors across the torso, far leg across the vertical.
  const far = (v, near, axis) => v ?? (p.sym ? 2 * axis - near : near);
  // lift (shrug) raises the shoulders toward a head that stays put.
  const hip = [0, 0], sh = step(hip, p.torso, L.torso + (p.lift ?? 0) * k), head = step(hip, p.torso, L.torso + L.neck);
  const el = step(sh, p.uarm, L.uarm), ha = step(el, p.farm, L.farm);
  const el2 = step(sh, far(p.uarm2, p.uarm, p.torso), L.uarm), ha2 = step(el2, far(p.farm2, p.farm, p.torso), L.farm);
  const kn = step(hip, p.thigh, L.thigh), an = step(kn, p.shin, L.shin), toe = step(an, p.foot ?? 0, L.foot);
  const kn2 = step(hip, far(p.thigh2, p.thigh, 90), L.thigh), an2 = step(kn2, far(p.shin2, p.shin, 90), L.shin);
  const toe2 = step(an2, far(p.foot2, p.foot ?? 0, 90), L.foot);
  const j = { hip, sh, head, el, ha, el2, ha2, kn, an, toe, kn2, an2, toe2 };
  const at = [p.ax ?? m.at[0], p.ay ?? m.at[1]], ref = j[m.anchor];
  for (const n in j) j[n] = [j[n][0] + at[0] - ref[0], j[n][1] + at[1] - ref[1]];
  if (p.hx !== undefined) {
    [j.el, j.ha] = ik(j.sh, p.hx, p.hy, L.uarm, L.farm, m.bend ?? 1);
    [j.el2, j.ha2] = [j.el, j.ha];
  }
  if (p.fx !== undefined) {
    [j.kn2, j.an2] = ik(j.hip, p.fx, p.fy, L.thigh, L.shin, m.bend2 ?? 1);
    j.toe2 = step(j.an2, p.foot2 ?? 0, L.foot);
  }
  return j;
}

function at(m, t) {
  const p = {};
  for (const key of new Set([...Object.keys(m.a), ...Object.keys(m.b)])) {
    const a = m.a[key] ?? m.b[key], b = m.b[key] ?? m.a[key];
    p[key] = a + (b - a) * t;
  }
  return pose(m, p);
}

const N = 8;
const EASE = [...Array(N + 1).keys()].map(i => 0.5 - 0.5 * Math.cos((Math.PI * i) / N));
// One full cycle: A → B → back to A.
export const frames = m => [...EASE, ...EASE.slice(0, -1).reverse()].map(t => at(m, t));

const r = n => Math.round(n * 10) / 10;
const P = q => `${r(q[0])} ${r(q[1])}`;
const backOf = (j, d) => { const vx = j.sh[0] - j.hip[0], vy = j.sh[1] - j.hip[1], l = Math.hypot(vx, vy); return [j.sh[0] + d * vy / l, j.sh[1] - d * vx / l]; };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// Load shown at a point: [point(j), radius]
const LOADS = {
  bar: [j => j.ha, 7.5], db: [j => j.ha, 3.5], db2: [j => j.ha2, 3.5], kb: [j => j.ha, 4.5], wheel: [j => j.ha, 4.5],
  grip: [j => j.ha, 2.5], grip2: [j => j.ha2, 2.5], back: [j => backOf(j, 5), 7.5], front: [j => backOf(j, -5), 6.5],
  hipbar: [j => [j.hip[0], j.hip[1] - 7], 7], ankle: [j => j.an, 3.5], knee: [j => j.kn, 4], knee2: [j => j.kn2, 4],
  elbow: [j => j.el, 3.5], elbow2: [j => j.el2, 3.5], sled: [j => mid(j.an, j.toe), 6.5],
};

export function moveSVG(m, { animate = true, label = '' } = {}) {
  const fs = animate ? frames(m) : [at(m, m.still ?? 1)];
  const k = m.size ?? 1;
  const anim = (attr, f) => (animate ? `<animate attributeName="${attr}" dur="2.6s" repeatCount="indefinite" values="${fs.map(f).join(';')}"/>` : '');
  const path = (f, cls) => `<path class="${cls}" d="${f(fs[0])}">${anim('d', f)}</path>`;
  const circ = (f, rad, cls) => `<circle class="${cls}" r="${r(rad)}" cx="${r(f(fs[0])[0])}" cy="${r(f(fs[0])[1])}">${anim('cx', j => r(f(j)[0]))}${anim('cy', j => r(f(j)[1]))}</circle>`;
  const line = (from, to, cls) => `<line class="${cls}" x1="${r(from(fs[0])[0])}" y1="${r(from(fs[0])[1])}" x2="${r(to(fs[0])[0])}" y2="${r(to(fs[0])[1])}">${anim('x1', j => r(from(j)[0]))}${anim('y1', j => r(from(j)[1]))}${anim('x2', j => r(to(j)[0]))}${anim('y2', j => r(to(j)[1]))}</line>`;
  const props = (m.props ?? []).map(pr => {
    if (typeof pr === 'string') return circ(LOADS[pr][0], LOADS[pr][1] * (pr === 'grip' || pr === 'grip2' ? 1 : k), 'mv-load');
    const end = j => j[pr.to ?? 'ha'];
    if (pr.cable) return `<circle class="mv-pulley" r="2.5" cx="${pr.cable[0]}" cy="${pr.cable[1]}"/>` + line(() => pr.cable, end, 'mv-cable') + circ(end, 2.5, 'mv-load');
    const pivot = typeof pr.lever === 'string' ? j => j[pr.lever] : () => pr.lever;
    return line(pivot, end, 'mv-lever') + circ(end, 3, 'mv-load');
  }).join('');
  return `<svg viewBox="0 0 120 100" class="move" role="img" aria-label="${esc(label)}"><line class="mv-floor" x1="2" x2="118" y1="94" y2="94"/>${m.scene ?? ''}`
    + path(j => `M${P(j.hip)}L${P(j.kn2)}L${P(j.an2)}L${P(j.toe2)}`, 'mv-far')
    + path(j => `M${P(j.sh)}L${P(j.el2)}L${P(j.ha2)}`, 'mv-far')
    + path(j => `M${P(j.hip)}L${P(j.sh)}`, 'mv-limb mv-torso')
    + path(j => `M${P(j.hip)}L${P(j.kn)}L${P(j.an)}L${P(j.toe)}`, 'mv-limb')
    + circ(j => j.head, 6 * k, 'mv-head')
    + path(j => `M${P(j.sh)}L${P(j.el)}L${P(j.ha)}`, 'mv-limb')
    + props + '</svg>';
}

// ---------- poses ----------
const G = d => `<path class="mv-gear" d="${d}"/>`;
const RAIL = x => `<path class="mv-cable" d="M${x} 4V93"/>`;
const STAND = { torso: 90, uarm: -90, farm: -90, thigh: -90, shin: -90 };
const FRONT = { sym: 1, torso: 90, uarm: -80, farm: -85, thigh: -84, shin: -90 };
const stand = (a, b, props, o = {}) => ({ anchor: 'an', at: [58, 90], props, ...o, a: { ...STAND, ...a }, b });
const front = (a, b, props, o = {}) => ({ anchor: 'an', at: [66, 90], props, ...o, a: { ...FRONT, ...a }, b });

const BENCH = G('M30 65H90M36 65V93M84 65V93');
const lie = (a, b, props, o = {}) => ({ anchor: 'hip', at: [76, 60], scene: BENCH, props, ...o, a: { torso: 180, thigh: -40, shin: -95, ...a }, b });
const INCLINE = G('M77 67L49 48M70 67H88M80 67V93M62 59L58 93');
const incl = (a, b, props, o = {}) => ({ anchor: 'hip', at: [74, 62], scene: INCLINE, props, ...o, a: { torso: 145, thigh: -30, shin: -95, ...a }, b });
const SEAT = G('M40 77H64M52 77V93'), BACKREST = G('M46 76L45 38');
const seat = (a, b, props, o = {}) => ({ anchor: 'hip', at: [52, 72], scene: SEAT + BACKREST, props, ...o, a: { torso: 92, thigh: 0, shin: -90, uarm: -80, farm: -20, ...a }, b });
const seatF = (a, b, props, o = {}) => ({ anchor: 'hip', at: [60, 62], scene: G('M44 66H76M60 66V93'), props, ...o, a: { sym: 1, torso: 90, uarm: -80, farm: -85, thigh: -30, shin: -90, ...a }, b });

const PRESS_A = { uarm: -55, farm: 95 }, PRESS_B = { uarm: 90, farm: 90 };
const BACKBAR = { uarm: -135, farm: 62 };
const SQUAT_B = { thigh: -5, shin: -112 };
const PULLBAR = G('M34 16H92M36 16V6M90 16V6');
const hang = (a, b, o = {}) => ({ anchor: 'ha', at: [66, 16], size: 0.8, scene: PULLBAR, ...o, a: { torso: 96, uarm: 74, farm: 84, thigh: -100, shin: -160, ...a }, b });
const pulldown = (props, scene = '') => seat({ torso: 100, uarm: 80, farm: 86 }, { uarm: -115, farm: 75 }, props, { scene: SEAT + G('M62 63H78M74 63V77') + scene });
const curl = props => stand({ uarm: -92, farm: -75 }, { farm: 95 }, props);
const pushdown = () => stand({ torso: 82, uarm: -95, farm: 40 }, { farm: -88 }, [{ cable: [74, 4] }]);
const row = props => stand({ torso: 30, thigh: -75, shin: -100 }, { uarm: 195, farm: -80 }, props);
const hinge = (b, props = ['bar']) => stand({}, b, props);
const lunge = (props, o = {}) => ({ anchor: 'an', at: [74, 90], props, bend2: -1, ...o,
  a: { ...STAND, thigh: -78, shin: -95, fx: 40, fy: 88, foot2: -30, ...o.a }, b: { thigh: -12, shin: -100, ...o.b } });
const press = (a, b, lever) => seat({ torso: 95, ...a }, b, [{ lever }]);
const legPress = (a, b, o = {}) => ({ anchor: 'hip', at: [42, 72], scene: G('M44 78L24 58M40 78H56M48 78V93M54 88L104 38'), props: ['sled'], ...o, a: { torso: 135, uarm: -50, farm: -40, ...a }, b });
const thrust = (props, scene) => ({ anchor: 'an', at: [90, 90], scene, props,
  a: { torso: 155, thigh: 30, shin: -70, uarm: -25, farm: -25 }, b: { torso: 180, thigh: 0, shin: -88, uarm: 0, farm: 0 } });
const kick = props => ({ anchor: 'an2', at: [50, 90], scene: G('M66 38L84 50'), props,
  a: { torso: 55, uarm: -60, farm: -40, thigh: -100, shin: -60, thigh2: -90, shin2: -90 }, b: { thigh: 165, shin: 175 } });
const lying = { anchor: 'hip', at: [66, 86] };

export const MOVES = {
  // Pectoraux
  bench: lie(PRESS_A, PRESS_B, ['bar']),
  db_bench: lie(PRESS_A, PRESS_B, ['db']),
  close_grip_bench: lie({ uarm: -65, farm: 100 }, PRESS_B, ['bar']),
  smith_bench: lie(PRESS_A, PRESS_B, ['bar'], { scene: BENCH + RAIL(52) }),
  decline_bench: { anchor: 'hip', at: [80, 57], scene: G('M88 61L40 73M44 72V93M84 62V93M90 76H102'), props: ['bar'],
    a: { torso: 200, thigh: -20, shin: -100, uarm: -60, farm: 100 }, b: PRESS_B },
  incline_bench: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['bar']),
  incline_db: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['db']),
  smith_incline: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['bar'], { scene: INCLINE + RAIL(51) }),
  fly: lie({ uarm: -70, farm: 120 }, PRESS_B, ['db']),
  incline_fly: incl({ uarm: -80, farm: 130 }, { uarm: 95, farm: 95 }, ['db']),
  cable_fly: front({ uarm: 15, farm: 10 }, { uarm: -55, farm: -160 }, [{ cable: [104, 8] }]),
  low_cable_fly: front({ uarm: -25, farm: -15 }, { uarm: -45, farm: 150 }, [{ cable: [104, 92] }]),
  pec_deck: seatF({ uarm: 0, farm: 90 }, { uarm: -60, farm: 110 }, ['elbow', 'elbow2'], { scene: G('M44 66H76M60 66V93M60 64V18') }),
  chest_press_machine: press({ uarm: 200, farm: 0 }, { uarm: -10, farm: 0 }, [34, 22]),
  incline_chest_press_machine: press({ torso: 100, uarm: 215, farm: 20 }, { uarm: 25, farm: 25 }, [30, 44]),
  pushup: { anchor: 'toe', at: [96, 90], bend: -1, a: { torso: 158, thigh: -22, shin: -22, foot: -100, uarm: -90, farm: -90, hx: 36, hy: 90 }, b: { torso: 170, thigh: -10, shin: -10 } },
  dips: { anchor: 'ha', at: [62, 50], scene: G('M44 50H84M80 50V93'), a: { torso: 84, uarm: -92, farm: -90, thigh: -100, shin: -150 }, b: { torso: 76, uarm: -145, farm: -55 } },
  dip_machine: { anchor: 'ha', at: [62, 50], scene: G('M44 50H84M80 50V93'), a: { torso: 84, uarm: -92, farm: -90, thigh: -100, shin: -150 }, b: { torso: 76, uarm: -145, farm: -55 } },
  // Épaules
  ohp: stand({ uarm: -50, farm: 95 }, { uarm: 92, farm: 92 }, ['bar'], { size: 0.9 }),
  smith_ohp: stand({ uarm: -50, farm: 95 }, { uarm: 92, farm: 92 }, ['bar'], { size: 0.9, scene: RAIL(62) }),
  db_shoulder_press: seat({ uarm: -60, farm: 95 }, { uarm: 92, farm: 92 }, ['db']),
  arnold_press: seat({ uarm: -80, farm: 88 }, { uarm: 92, farm: 92 }, ['db']),
  shoulder_press_machine: seat({ uarm: -60, farm: 95 }, { uarm: 92, farm: 92 }, [{ lever: [30, 20] }]),
  lateral_raise: front({}, { uarm: 0, farm: 5 }, ['db', 'db2']),
  cable_lateral_raise: front({ uarm2: -95, farm2: -95 }, { uarm: 0, farm: 5 }, [{ cable: [100, 92] }]),
  lateral_raise_machine: seatF({ uarm: -75, farm: -20 }, { uarm: 5, farm: 60 }, ['elbow', 'elbow2']),
  front_raise: stand({ uarm: -85, farm: -85 }, { uarm: 0, farm: 0 }, ['db']),
  rear_delt_fly: stand({ torso: 25, thigh: -75, shin: -100, uarm: -95, farm: -95 }, { uarm: -170, farm: -175 }, ['db']),
  reverse_pec_deck: seatF({ uarm: -50, farm: 140 }, { uarm: 2, farm: 2 }, ['grip', 'grip2'], { scene: G('M44 66H76M60 66V93M60 64V18') }),
  cable_rear_delt: front({ uarm: -45, farm: 150 }, { uarm: 5, farm: 5 }, [{ cable: [104, 30] }]),
  face_pull: stand({ torso: 95, uarm: 5, farm: 5 }, { uarm: 165, farm: 20 }, [{ cable: [110, 22] }]),
  upright_row: stand({}, { uarm: 20, farm: 195 }, ['bar']),
  shrug: stand({}, { lift: 5 }, ['bar']),
  db_shrug: stand({}, { lift: 5 }, ['db']),
  // Dos
  pullup: hang({}, { torso: 82, uarm: -60, farm: 100, thigh: -85, shin: -150 }),
  chinup: hang({}, { torso: 82, uarm: -60, farm: 100, thigh: -85, shin: -150 }),
  assisted_pullup: hang({ thigh: -90, shin: 180, foot: 180 }, { torso: 82, uarm: -60, farm: 100 }, { props: ['knee'] }),
  hanging_leg_raise: hang({ torso: 90, uarm: 88, farm: 88, thigh: -90, shin: -90 }, { thigh: 5, shin: 0 }),
  lat_pulldown: pulldown([{ cable: [56, 2] }]),
  lat_pulldown_close: pulldown([{ cable: [56, 2] }]),
  lat_pulldown_machine: pulldown([{ lever: [22, 8] }]),
  seated_row: { anchor: 'hip', at: [40, 74], scene: G('M26 79H60M30 79V93M56 79V93M79 64V86'), props: [{ cable: [100, 74] }],
    a: { torso: 65, uarm: -5, farm: -5, thigh: 8, shin: -20, foot: 80 }, b: { torso: 95, uarm: -150, farm: 5 } },
  row_machine: seat({ torso: 88, uarm: -5, farm: -5 }, { uarm: -160, farm: 5 }, [{ lever: [96, 93] }], { scene: SEAT + G('M59 42V64') }),
  chest_supported_row: stand({ torso: 40, thigh: -70, shin: -100, uarm: -90, farm: -90 }, { uarm: 195, farm: -95 }, ['db'], { scene: G('M52 70L82 46M60 64L58 93') }),
  barbell_row: row(['bar']),
  tbar_row: row([{ lever: [16, 92] }, 'bar']),
  db_row: { anchor: 'an', at: [66, 90], scene: G('M54 77H104M58 77V93M100 77V93'), props: ['db'],
    a: { torso: 15, thigh: -80, shin: -95, thigh2: -100, shin2: 180, foot2: 180, uarm: -90, farm: -90, uarm2: -95, farm2: -95 }, b: { uarm: 195, farm: -80 } },
  pullover: lie({ uarm: 185, farm: 185 }, PRESS_B, ['db']),
  straight_arm_pulldown: stand({ torso: 75, uarm: 55, farm: 55 }, { uarm: -75, farm: -75 }, [{ cable: [108, 4] }]),
  inverted_row: { anchor: 'an', at: [101, 88], bend: -1, scene: G('M28 40H52M30 40V93M50 40V93'),
    a: { torso: 163, thigh: -17, shin: -17, foot: 75, uarm: 90, farm: 90, hx: 40, hy: 40 }, b: { torso: 137, thigh: -43, shin: -43, foot: 50 } },
  deadlift: stand({ torso: 40, thigh: -10, shin: -105 }, { torso: 90, thigh: -90, shin: -90 }, ['bar']),
  rack_pull: stand({ torso: 55, thigh: -50, shin: -95 }, { torso: 90, thigh: -90, shin: -90 }, ['bar'], { scene: G('M68 72H84M82 30V93') }),
  sumo_deadlift: { anchor: 'hip', at: [60, 63.6], props: ['bar'], a: { ...FRONT, uarm: -90, farm: -90, thigh: -30, shin: -75, foot: 0, ay: 63.6 }, b: { thigh: -50, shin: -62, ay: 60.3 } },
  good_morning: stand(BACKBAR, { torso: 25, uarm: -200, farm: -3, thigh: -65, shin: -95 }, ['back']),
  back_extension: { anchor: 'an', at: [100, 78], scene: G('M58 54L74 62M88 80L100 93M94 84H106'),
    a: { torso: -125, thigh: -45, shin: -45, foot: 45, uarm: 0, farm: 170 }, b: { torso: 135, uarm: -100, farm: 70 } },
  back_extension_machine: seat({ torso: 55, uarm: -60, farm: 40 }, { torso: 100, uarm: -20, farm: 80 }, ['back'], { scene: SEAT }),
  // Bras
  barbell_curl: curl(['bar']),
  ez_curl: curl(['bar']),
  reverse_curl: curl(['bar']),
  db_curl: curl(['db']),
  hammer_curl: curl(['db']),
  cable_curl: curl([{ cable: [82, 92] }]),
  preacher_curl: stand({ torso: 75, uarm: -40, farm: -30 }, { farm: 100 }, ['bar'], { scene: G('M56 52L78 72M70 66V93') }),
  preacher_curl_machine: stand({ torso: 75, uarm: -40, farm: -30 }, { farm: 100 }, [{ lever: 'el' }], { scene: G('M56 52L78 72M70 66V93') }),
  incline_db_curl: incl({ uarm: -100, farm: -100 }, { farm: 80 }, ['db']),
  concentration_curl: seat({ torso: 55, thigh: 5, shin: -95, uarm: -80, farm: -80 }, { farm: 110 }, ['db'], { scene: SEAT }),
  wrist_curl: seat({ torso: 70, uarm: -40, farm: -15 }, { farm: 15 }, ['bar'], { scene: SEAT }),
  triceps_pushdown: pushdown(),
  rope_pushdown: pushdown(),
  overhead_ext: stand({ uarm: 95, farm: 250 }, { farm: 95 }, ['db'], { size: 0.9 }),
  cable_overhead_ext: stand({ torso: 65, uarm: 80, farm: 230 }, { farm: 70 }, [{ cable: [16, 34] }], { size: 0.9 }),
  skull_crusher: lie({ uarm: 105, farm: 200 }, { farm: 100 }, ['bar']),
  triceps_machine: seat({ uarm: -30, farm: 70 }, { farm: -40 }, [{ lever: 'el' }], { scene: SEAT + BACKREST + G('M58 58L74 66') }),
  kickback: stand({ torso: 25, thigh: -75, shin: -100, uarm: 195, farm: -90 }, { farm: 195 }, ['db']),
  bench_dips: { anchor: 'an', at: [64, 90], bend: 1, scene: G('M20 68H44M26 68V93M38 68V93'),
    a: { torso: 90, thigh: -20, shin: -80, foot: 0, uarm: -95, farm: -95, hx: 38, hy: 66 }, b: { thigh: 10, shin: -70 } },
  farmer_walk: { anchor: 'hip', at: [58, 54], props: ['db'], a: { ...STAND, thigh: -72, shin: -100, thigh2: -108, shin2: -82 }, b: { thigh: -108, shin: -82, thigh2: -72, shin2: -100 } },
  // Jambes
  squat: stand({ torso: 88, ...BACKBAR }, { torso: 55, uarm: -168, farm: 29, ...SQUAT_B }, ['back']),
  smith_squat: stand({ torso: 88, ...BACKBAR }, { torso: 55, uarm: -168, farm: 29, ...SQUAT_B }, ['back'], { scene: RAIL(54) }),
  front_squat: stand({ uarm: -10, farm: 160 }, { torso: 72, uarm: -28, farm: 142, ...SQUAT_B }, ['front']),
  goblet_squat: stand({ uarm: -70, farm: 100 }, { torso: 70, uarm: -90, farm: 80, ...SQUAT_B }, ['kb']),
  hack_squat: stand({ torso: 78, ...BACKBAR, thigh: -82, shin: -98 }, { torso: 72, uarm: -150, farm: 50, thigh: -10, shin: -125 }, ['back'], { at: [66, 90], scene: G('M30 93L52 14') }),
  pendulum_squat: stand({ torso: 78, ...BACKBAR, thigh: -82, shin: -98 }, { torso: 72, uarm: -150, farm: 50, thigh: -10, shin: -125 }, ['back', { lever: [100, 6], to: 'sh' }], { at: [66, 90] }),
  leg_press: legPress({ thigh: 70, shin: -10, foot: 105 }, { thigh: 38, shin: 30, foot: 120 }),
  leg_press_horizontal: { anchor: 'hip', at: [40, 70], scene: G('M42 75L28 46M36 75H56M46 75V93'), props: ['sled'],
    a: { torso: 110, uarm: -60, farm: -30, thigh: 50, shin: -45, foot: 90 }, b: { thigh: 2, shin: -2, foot: 95 } },
  calf_press: legPress({ thigh: 38, shin: 30, foot: 125 }, { foot: 85 }),
  leg_extension: seat({ torso: 95 }, { shin: 5 }, ['ankle']),
  seated_leg_curl: seat({ torso: 95, shin: -5 }, { shin: -115 }, ['ankle'], { scene: SEAT + BACKREST + G('M60 64H80') }),
  leg_curl: { anchor: 'hip', at: [66, 60], scene: G('M26 65H90M32 65V93M84 65V93'), props: ['ankle'],
    a: { torso: 178, uarm: -100, farm: 182, thigh: -2, shin: -2, foot: -90 }, b: { shin: 115 } },
  lunge: lunge([]),
  walking_lunge: lunge(['db']),
  bulgarian_split: lunge(['db'], { scene: G('M14 66H40M18 66V93M36 66V93'), a: { fx: 30, fy: 60, foot2: 190 } }),
  step_up: { anchor: 'an', at: [80, 73], scene: G('M66 77H98M66 77V93M98 77V93'), bend2: -1,
    size: 0.9, a: { ...STAND, thigh: -40, shin: -100, fx: 48, fy: 88, foot2: -20 }, b: { thigh: -90, shin: -90, fx: 74, fy: 80 } },
  rdl: hinge({ torso: 35, thigh: -55, shin: -95 }),
  stiff_leg_dl: hinge({ torso: 25, thigh: -70, shin: -92 }),
  hip_thrust: thrust(['hipbar'], G('M14 70H40M20 70V93M34 70V93')),
  hip_thrust_machine: thrust(['hipbar'], G('M14 70H40M20 70V93M34 70V93M72 60V30')),
  glute_bridge: { anchor: 'an', at: [88, 90], a: { torso: 180, thigh: 35, shin: -60, uarm: -5, farm: -5 }, b: { torso: 207, thigh: 0, shin: -85 } },
  glute_kickback_machine: kick(['ankle']),
  cable_kickback: kick([{ cable: [104, 92], to: 'an' }]),
  adductor_machine: seatF({ thigh: -25 }, { thigh: -60 }, ['knee', 'knee2'], { at: [60, 56], scene: G('M44 60H76M60 60V93') }),
  abductor_machine: seatF({ thigh: -60 }, { thigh: -25 }, ['knee', 'knee2'], { at: [60, 56], scene: G('M44 60H76M60 60V93') }),
  standing_calf: { anchor: 'toe', at: [64, 90], scene: G('M76 93V14'), props: ['back'], a: { ...STAND, ...BACKBAR, foot: 0 }, b: { foot: -40 } },
  seated_calf: { anchor: 'toe', at: [76, 90], scene: SEAT, props: ['knee'], a: { torso: 92, thigh: 0, shin: -90, foot: 0, uarm: -60, farm: -10 }, b: { foot: -35 } },
  // Abdos
  plank: { anchor: 'el', at: [36, 86], a: { torso: 172, uarm: -90, farm: 180, thigh: -8, shin: -8, foot: -95 }, b: { torso: 168, thigh: -12, shin: -12 } },
  side_plank: { anchor: 'el', at: [34, 84], a: { torso: 168, uarm: -90, farm: 180, uarm2: 90, farm2: 90, thigh: -12, shin: -12, foot: -70 }, b: { torso: 165, thigh: -14, shin: -14 } },
  crunch: { ...lying, a: { torso: 180, thigh: 45, shin: -60, uarm: 195, farm: 140 }, b: { torso: 150, uarm: 180, farm: 120 } },
  situp: { ...lying, a: { torso: 180, thigh: 45, shin: -60, uarm: 195, farm: 140 }, b: { torso: 85, uarm: -30, farm: 160 } },
  leg_raise: { ...lying, a: { torso: 180, thigh: -2, shin: -2, foot: 80, uarm: -2, farm: -2 }, b: { thigh: 80, shin: 80, foot: 170 } },
  cable_crunch: { anchor: 'kn', at: [60, 89], props: [{ cable: [76, 2] }], a: { torso: 85, thigh: -90, shin: 180, foot: 180, uarm: -60, farm: 100 }, b: { torso: 30, uarm: -115, farm: 45 } },
  ab_crunch_machine: seat({ torso: 95, uarm: -60, farm: 100 }, { torso: 50, uarm: -110, farm: 50 }, [{ lever: [36, 18] }]),
  captain_chair: { anchor: 'el', at: [60, 40], scene: G('M54 44H76M48 14V70M72 44V93M48 70V93'), a: { torso: 90, uarm: -90, farm: 0, thigh: -90, shin: -90 }, b: { thigh: 10, shin: -80 } },
  ab_wheel: { anchor: 'kn', at: [30, 89], props: ['wheel'], a: { torso: 35, thigh: -80, shin: 180, foot: 180, uarm: -90, farm: -90 }, b: { torso: 8, thigh: -150, uarm: -10, farm: -10 } },
  russian_twist: { anchor: 'hip', at: [56, 84], props: ['kb'], a: { torso: 125, thigh: 35, shin: -25, foot: -10, uarm: -40, farm: 20 }, b: { uarm: -80, farm: -20 } },
  torso_rotation_machine: seatF({ uarm: -45, farm: 150 }, { torso: 80 }, []),
  cable_woodchop: { anchor: 'an', at: [62, 90], props: [{ cable: [104, 4] }], a: { ...FRONT, uarm: 40, farm: 40, uarm2: 40, farm2: 40 }, b: { torso: 100, uarm: -135, farm: -135, uarm2: -135, farm2: -135 } },
  side_bend: front({ uarm: -90, farm: -90, uarm2: -90, farm2: -90 }, { torso: 74 }, ['db']),
  pallof_press: stand({ uarm: 200, farm: 0 }, { uarm: -5, farm: -5 }, [{ cable: [10, 46] }]),
};
