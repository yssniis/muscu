// Animated exercise pictograms. A pose is segment angles in degrees (0 = right, 90 = up)
// plus an anchor joint held at a point. Angles are interpolated, then positions recomputed,
// so limbs keep their length. Optional IK pins the hands (hx, hy) or the far foot (fx, fy).
import { drawFigure } from './figure.js';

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
// One full cycle: A → B → back to A; the way back reuses the way out's frames, so each is drawn once.
export const frames = m => { const out = EASE.map(t => at(m, t)); return [...out, ...out.slice(0, -1).reverse()]; };

// The drawing itself lives in figure.js; muscles = { primary, secondary } lights them up.
// A drawing never changes, so each is computed once: a set tick re-renders the whole session.
const drawn = new WeakMap();
export const moveSVG = (m, { animate = true, label = '', muscles = null } = {}) => {
  const key = `${animate}|${label}|${muscles?.primary}|${muscles?.secondary}`;
  if (!drawn.has(m)) drawn.set(m, new Map());
  const cache = drawn.get(m);
  if (!cache.has(key)) cache.set(key, drawFigure(m, animate ? frames(m) : [at(m, m.still ?? 1)], { animate, label, muscles }));
  return cache.get(key);
};

// ---------- poses ----------
// Scene strokes: frame rods and thicker padded surfaces, each over a dark outline (drawFigure layers the outlines first).
const stroke = (cls, w) => d => `<path class="fg-edge" d="${d}" stroke-width="${w + 1.6}"/><path class="${cls}" d="${d}" stroke-width="${w}"/>`;
const G = stroke('fg-rod', 2.6), PAD = stroke('fg-pad', 5);
const RAIL = x => `<path class="fg-cable" d="M${x} 4V93"/>`;
const STAND = { torso: 90, uarm: -90, farm: -90, thigh: -90, shin: -90 };
const FRONT = { sym: 1, torso: 90, uarm: -80, farm: -85, thigh: -84, shin: -90 };
const stand = (a, b, props, o = {}) => ({ anchor: 'an', at: [58, 90], props, ...o, a: { ...STAND, ...a }, b });
const front = (a, b, props, o = {}) => ({ anchor: 'an', at: [66, 90], props, ...o, a: { ...FRONT, ...a }, b });

const BENCH = PAD('M30 67.6H90') + G('M36 70V93M84 70V93');
const lie = (a, b, props, o = {}) => ({ anchor: 'hip', at: [76, 60], scene: BENCH, props, ...o, a: { torso: 180, thigh: -40, shin: -95, ...a }, b });
const INCLINE = PAD('M74 71.3L46 52.3M70 69H88') + G('M80 71V93M60 62L57 93');
const incl = (a, b, props, o = {}) => ({ anchor: 'hip', at: [74, 62], scene: INCLINE, props, ...o, a: { torso: 145, thigh: -30, shin: -95, ...a }, b });
const SEAT = PAD('M40 78.5H64') + G('M52 81V93'), BACKREST = PAD('M44.4 76L43.2 38');
const seat = (a, b, props, o = {}) => ({ anchor: 'hip', at: [52, 72], scene: SEAT + BACKREST, props, ...o, a: { torso: 92, thigh: 0, shin: -90, uarm: -80, farm: -20, ...a }, b });
const SEATF_BACK = stroke('fg-pad', 13)('M60 64V36') + PAD('M46 68.5H74') + G('M60 71V93');
const seatF = (a, b, props, o = {}) => ({ anchor: 'hip', at: [60, 62], scene: PAD('M46 68.5H74') + G('M60 71V93'), props, ...o, a: { sym: 1, torso: 90, uarm: -80, farm: -85, thigh: -30, shin: -90, ...a }, b });

const PRESS_A = { uarm: -55, farm: 95 }, PRESS_B = { uarm: 90, farm: 90 };
const BACKBAR = { uarm: -135, farm: 62 };
const SQUAT_B = { thigh: -5, shin: -112 };
const PULLBAR = G('M34 16H92');
const hang = (a, b, o = {}) => ({ anchor: 'ha', at: [66, 16], size: 0.8, scene: PULLBAR, ...o, a: { torso: 96, uarm: 74, farm: 84, thigh: -100, shin: -160, ...a }, b });
const pulldown = (props, scene = '') => seat({ torso: 100, uarm: 80, farm: 86 }, { uarm: -115, farm: 75 }, props, { scene: SEAT + PAD('M62 65.7H78') + G('M74 68V77') + scene });
const curl = props => stand({ uarm: -92, farm: -75 }, { farm: 95 }, props);
const pushdown = () => stand({ torso: 82, uarm: -95, farm: 40 }, { farm: -88 }, [{ cable: [74, 10] }]);
const row = props => stand({ torso: 30, thigh: -75, shin: -100 }, { uarm: -165, farm: -80 }, props);
const hinge = (b, props = ['bar']) => stand({}, b, props);
const lunge = (props, o = {}) => ({ anchor: 'an', at: [74, 90], props, bend2: -1, ...o,
  a: { ...STAND, thigh: -78, shin: -95, fx: 40, fy: 88, foot2: -30, ...o.a }, b: { thigh: -12, shin: -100, ...o.b } });
const press = (a, b, lever) => seat({ torso: 95, ...a }, b, [{ lever }]);
const legPress = (a, b, o = {}) => ({ anchor: 'hip', at: [42, 72], scene: PAD('M40.6 81.4L20.6 61.4M40 79H56') + G('M48 81V93M54 88L104 38'), props: [{ sled: [1, -1] }], ...o, a: { torso: 135, uarm: -50, farm: -40, ...a }, b });
const thrust = (props, scene) => ({ anchor: 'an', at: [90, 90], scene, props,
  a: { torso: 155, thigh: 30, shin: -70, uarm: -25, farm: -25 }, b: { torso: 180, thigh: 0, shin: -88, uarm: 0, farm: 0 } });
const kick = props => ({ anchor: 'an2', at: [50, 90], scene: PAD('M62.6 50.9L73.1 36') + G('M66 48L74 93'), props,
  a: { torso: 55, uarm: -60, farm: -40, thigh: -100, shin: -60, thigh2: -90, shin2: -90 }, b: { thigh: -195, shin: -185 } });
const lying = { anchor: 'hip', at: [66, 86] };

export const MOVES = {
  // Pectoraux
  bench: lie(PRESS_A, PRESS_B, ['bar']),
  db_bench: lie(PRESS_A, PRESS_B, ['db']),
  close_grip_bench: lie({ uarm: -65, farm: 100 }, PRESS_B, ['bar']),
  smith_bench: lie(PRESS_A, PRESS_B, ['bar'], { scene: BENCH + RAIL(52) }),
  decline_bench: { anchor: 'hip', at: [80, 57], scene: PAD('M88.4 62.8L40.4 74.8') + G('M44 75V93M84 65V93M90 76H102'), props: ['bar'],
    a: { torso: 200, thigh: -20, shin: -100, uarm: -60, farm: 100 }, b: PRESS_B },
  incline_bench: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['bar']),
  incline_db: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['db']),
  smith_incline: incl({ uarm: -70, farm: 110 }, { uarm: 95, farm: 95 }, ['bar'], { scene: INCLINE + RAIL(51) }),
  fly: lie({ uarm: -70, farm: 120 }, PRESS_B, ['db']),
  incline_fly: incl({ uarm: -80, farm: 130 }, { uarm: 95, farm: 95 }, ['db']),
  cable_fly: front({ uarm: 15, farm: 10 }, { uarm: -55, farm: -160 }, [{ cable: [104, 8] }]),
  low_cable_fly: front({ uarm: -25, farm: -15 }, { uarm: -45, farm: 150 }, [{ cable: [104, 92] }]),
  pec_deck: seatF({ uarm: 0, farm: 90 }, { uarm: -60, farm: 110 }, ['elbow', 'elbow2'], { scene: SEATF_BACK }),
  chest_press_machine: press({ uarm: 200, farm: 0 }, { uarm: 350, farm: 0 }, [34, 22]),
  incline_chest_press_machine: press({ torso: 100, uarm: 215, farm: 20 }, { uarm: 385, farm: 25 }, [30, 44]),
  hammer_wide_chest: seat({ torso: 115, uarm: 240, farm: 30 }, { uarm: 385, farm: 25 }, [{ lever: [36, 20], horn: [0, -14] }],
    { scene: PAD('M46 78.5H64M46.5 79.2L31.1 46.2') + G('M52 81V93') }),
  pushup: { anchor: 'toe', at: [96, 90], bend: -1, flip: 1, a: { torso: 158, thigh: -22, shin: -22, foot: -100, uarm: -90, farm: -90, hx: 36, hy: 90 }, b: { torso: 170, thigh: -10, shin: -10 } },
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
  reverse_pec_deck: seatF({ uarm: -50, farm: 140 }, { uarm: 2, farm: 2 }, ['grip', 'grip2'], { scene: SEATF_BACK }),
  cable_rear_delt: front({ uarm: -45, farm: 150 }, { uarm: 5, farm: 5 }, [{ cable: [104, 30] }]),
  face_pull: stand({ torso: 95, uarm: 5, farm: 5 }, { uarm: 165, farm: 20 }, [{ cable: [110, 22] }]),
  upright_row: stand({}, { uarm: 20, farm: -165 }, ['bar']),
  shrug: stand({ lift: 0 }, { lift: 5 }, ['bar']),
  db_shrug: stand({ lift: 0 }, { lift: 5 }, ['db']),
  // Dos
  pullup: hang({}, { torso: 82, uarm: -60, farm: 100, thigh: -85, shin: -150 }),
  chinup: hang({}, { torso: 82, uarm: -60, farm: 100, thigh: -85, shin: -150 }),
  assisted_pullup: hang({ thigh: -90, shin: 180, foot: 180 }, { torso: 82, uarm: -60, farm: 100 }, { props: ['knee'] }),
  hanging_leg_raise: hang({ torso: 90, uarm: 88, farm: 88, thigh: -90, shin: -90 }, { thigh: 5, shin: 0 }),
  lat_pulldown: pulldown([{ cable: [56, 8] }]),
  lat_pulldown_close: pulldown([{ cable: [56, 8] }]),
  lat_pulldown_machine: pulldown([{ lever: [22, 8] }]),
  seated_row: { anchor: 'hip', at: [40, 74], scene: PAD('M22 81H80') + G('M28 83.5V93M74 83.5V93M79.4 63L80.8 86'), props: [{ cable: [100, 74] }],
    a: { torso: 65, uarm: -5, farm: -5, thigh: 8, shin: -20, foot: 80 }, b: { torso: 95, uarm: -150, farm: 5 } },
  row_machine: seat({ torso: 88, uarm: -5, farm: -5 }, { uarm: -160, farm: 5 }, [{ lever: [96, 93] }], { scene: SEAT + PAD('M60.5 42V64') }),
  chest_supported_row: stand({ torso: 40, thigh: -70, shin: -100, uarm: -90, farm: -90 }, { uarm: -165, farm: -95 }, ['db'], { scene: PAD('M52 70L82 46') + G('M60 64L58 93') }),
  barbell_row: row(['bar']),
  tbar_row: row([{ lever: [16, 92] }, 'bar']),
  db_row: { anchor: 'an', at: [66, 90], scene: PAD('M54 77H104') + G('M58 79V93M100 79V93'), props: ['db'],
    a: { torso: 15, thigh: -80, shin: -95, thigh2: -100, shin2: 180, foot2: 180, uarm: -90, farm: -90, uarm2: -95, farm2: -95 }, b: { uarm: -165, farm: -80 } },
  pullover: lie({ uarm: 185, farm: 185 }, PRESS_B, ['db']),
  straight_arm_pulldown: stand({ torso: 75, uarm: 55, farm: 55 }, { uarm: -75, farm: -75 }, [{ cable: [108, 4] }]),
  inverted_row: { anchor: 'an', at: [101, 88], bend: -1, scene: G('M28 40H52M30 40V93M50 40V93'),
    a: { torso: 163, thigh: -17, shin: -17, foot: 75, uarm: 90, farm: 90, hx: 40, hy: 40 }, b: { torso: 137, thigh: -43, shin: -43, foot: 50 } },
  deadlift: stand({ torso: 40, thigh: -10, shin: -105 }, { torso: 90, thigh: -90, shin: -90 }, ['bar']),
  rack_pull: stand({ torso: 55, thigh: -50, shin: -95 }, { torso: 90, thigh: -90, shin: -90 }, ['bar'], { scene: G('M68 72H84M82 30V93') }),
  sumo_deadlift: { anchor: 'hip', at: [60, 63.6], props: ['bar'], a: { ...FRONT, uarm: -90, farm: -90, thigh: -30, shin: -75, foot: 0, ay: 63.6 }, b: { thigh: -50, shin: -62, ay: 60.3 } },
  good_morning: stand(BACKBAR, { torso: 25, uarm: -200, farm: -3, thigh: -65, shin: -95 }, ['back']),
  back_extension: { anchor: 'an', at: [100, 78], flip: 1, scene: PAD('M67.9 54.8L78.5 65.4') + G('M76 63L88 80M88 80L100 93M94 84H106'),
    a: { torso: -125, thigh: -45, shin: -45, foot: 45, uarm: 0, farm: 170 }, b: { torso: -225, uarm: -100, farm: 70 } },
  back_extension_machine: seat({ torso: 55, uarm: -60, farm: 40 }, { torso: 100, uarm: -20, farm: 80 }, ['back'], { scene: SEAT }),
  // Bras
  barbell_curl: curl(['bar']),
  ez_curl: curl(['bar']),
  reverse_curl: curl(['bar']),
  db_curl: curl(['db']),
  hammer_curl: curl(['db']),
  cable_curl: curl([{ cable: [82, 92] }]),
  preacher_curl: stand({ torso: 75, uarm: -40, farm: -30 }, { farm: 100 }, ['bar'], { scene: PAD('M56 52L78 72') + G('M70 68V93') }),
  preacher_curl_machine: stand({ torso: 75, uarm: -40, farm: -30 }, { farm: 100 }, [{ lever: 'el' }], { scene: PAD('M56 52L78 72') + G('M70 68V93') }),
  incline_db_curl: incl({ uarm: -100, farm: -100 }, { farm: 80 }, ['db']),
  concentration_curl: seat({ torso: 55, thigh: 5, shin: -95, uarm: -80, farm: -80 }, { farm: 110 }, ['db'], { scene: SEAT }),
  wrist_curl: seat({ torso: 70, uarm: -40, farm: -15 }, { farm: 15 }, ['bar'], { scene: SEAT }),
  triceps_pushdown: pushdown(),
  rope_pushdown: pushdown(),
  overhead_ext: stand({ uarm: 95, farm: 250 }, { farm: 95 }, ['db'], { size: 0.9 }),
  cable_overhead_ext: stand({ torso: 65, uarm: 80, farm: 230 }, { farm: 70 }, [{ cable: [16, 34] }], { size: 0.9 }),
  skull_crusher: lie({ uarm: 105, farm: 200 }, { farm: 100 }, ['bar']),
  triceps_machine: seat({ uarm: -30, farm: 70 }, { farm: -40 }, [{ lever: 'el' }], { scene: SEAT + BACKREST + PAD('M59.8 55L75.8 63') }),
  kickback: stand({ torso: 25, thigh: -75, shin: -100, uarm: 195, farm: -90 }, { farm: -165 }, ['db']),
  bench_dips: { anchor: 'an', at: [64, 90], bend: 1, scene: PAD('M20 69.5H44') + G('M26 72V93M38 72V93'),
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
  leg_press_horizontal: { anchor: 'hip', at: [40, 70], scene: PAD('M35.2 77.5L21.2 48.5M34 77H56') + G('M46 79.5V93'), props: [{ sled: [1, 0] }],
    a: { torso: 110, uarm: -60, farm: -30, thigh: 50, shin: -45, foot: 90 }, b: { thigh: 2, shin: -2, foot: 95 } },
  calf_press: legPress({ thigh: 38, shin: 30, foot: 125 }, { foot: 85 }),
  leg_extension: seat({ torso: 95 }, { shin: 5 }, ['ankle']),
  seated_leg_curl: seat({ torso: 95, shin: -5 }, { shin: -115 }, ['ankle'], { scene: SEAT + BACKREST + PAD('M60 65.7H80') }),
  leg_curl: { anchor: 'hip', at: [66, 60], flip: 1, scene: PAD('M26 67.5H90') + G('M32 70V93M84 70V93'), props: ['ankle'],
    a: { torso: 178, uarm: -100, farm: 182, thigh: -2, shin: -2, foot: -90 }, b: { shin: 115 } },
  lunge: lunge([]),
  walking_lunge: lunge(['db']),
  bulgarian_split: lunge(['db'], { scene: PAD('M14 64H40') + G('M18 66.5V93M36 66.5V93'), a: { fx: 30, fy: 60, foot2: 190 } }),
  step_up: { anchor: 'an', at: [80, 73], scene: PAD('M66 78H98') + G('M66 80.5V93M98 80.5V93'), bend2: -1,
    size: 0.9, a: { ...STAND, thigh: -40, shin: -100, fx: 48, fy: 88, foot2: -20 }, b: { thigh: -90, shin: -90, fx: 74, fy: 80 } },
  rdl: hinge({ torso: 35, thigh: -55, shin: -95 }),
  stiff_leg_dl: hinge({ torso: 25, thigh: -70, shin: -92 }),
  hip_thrust: thrust(['hipbar'], PAD('M14 70H40') + G('M20 72.5V93M34 72.5V93')),
  hip_thrust_machine: thrust(['hipbar'], PAD('M14 70H40') + G('M20 72.5V93M34 72.5V93M72 60V30')),
  glute_bridge: { anchor: 'an', at: [88, 90], a: { torso: 180, thigh: 35, shin: -60, uarm: -5, farm: -5 }, b: { torso: 207, thigh: 0, shin: -85 } },
  glute_kickback_machine: kick(['ankle']),
  cable_kickback: kick([{ cable: [104, 92], to: 'an' }]),
  adductor_machine: seatF({ thigh: -25 }, { thigh: -60 }, ['knee', 'knee2'], { at: [60, 56], scene: PAD('M46 62.5H74') + G('M60 65V93') }),
  abductor_machine: seatF({ thigh: -60 }, { thigh: -25 }, ['knee', 'knee2'], { at: [60, 56], scene: PAD('M46 62.5H74') + G('M60 65V93') }),
  standing_calf: { anchor: 'toe', at: [64, 90], scene: G('M76 93V14'), props: ['back'], a: { ...STAND, ...BACKBAR, foot: 0 }, b: { foot: -40 } },
  seated_calf: { anchor: 'toe', at: [76, 90], scene: SEAT, props: ['knee'], a: { torso: 92, thigh: 0, shin: -90, foot: 0, uarm: -60, farm: -10 }, b: { foot: -35 } },
  // Abdos
  plank: { anchor: 'el', at: [36, 86], flip: 1, a: { torso: 172, uarm: -90, farm: 180, thigh: -8, shin: -8, foot: -95 }, b: { torso: 168, thigh: -12, shin: -12 } },
  side_plank: { anchor: 'el', at: [34, 84], a: { torso: 168, uarm: -90, farm: 180, uarm2: 90, farm2: 90, thigh: -12, shin: -12, foot: -70 }, b: { torso: 165, thigh: -14, shin: -14 } },
  crunch: { ...lying, a: { torso: 180, thigh: 45, shin: -60, uarm: 195, farm: 140 }, b: { torso: 150, uarm: 180, farm: 120 } },
  situp: { ...lying, a: { torso: 180, thigh: 45, shin: -60, uarm: 195, farm: 140 }, b: { torso: 85, uarm: -30, farm: 160 } },
  leg_raise: { ...lying, a: { torso: 180, thigh: -2, shin: -2, foot: 80, uarm: -2, farm: -2 }, b: { thigh: 80, shin: 80, foot: 170 } },
  cable_crunch: { anchor: 'kn', at: [60, 89], props: [{ cable: [76, 12] }], a: { torso: 85, thigh: -90, shin: 180, foot: 180, uarm: -60, farm: 100 }, b: { torso: 30, uarm: -115, farm: 45 } },
  ab_crunch_machine: seat({ torso: 95, uarm: -60, farm: 100 }, { torso: 50, uarm: -110, farm: 50 }, [{ lever: [36, 18] }]),
  captain_chair: { anchor: 'el', at: [60, 40], scene: PAD('M54 44H76M52.4 16V70') + G('M72 46.5V93M52.4 72V93'), a: { torso: 90, uarm: -90, farm: 0, thigh: -90, shin: -90 }, b: { thigh: 10, shin: -80 } },
  ab_wheel: { anchor: 'kn', at: [30, 89], props: ['wheel'], a: { torso: 35, thigh: -80, shin: 180, foot: 180, uarm: -90, farm: -90 }, b: { torso: 8, thigh: -150, uarm: -10, farm: -10 } },
  russian_twist: { anchor: 'hip', at: [56, 84], props: ['kb'], a: { torso: 125, thigh: 35, shin: -25, foot: -10, uarm: -40, farm: 20 }, b: { uarm: -80, farm: -20 } },
  torso_rotation_machine: seatF({ uarm: -45, farm: 150 }, { torso: 80 }, []),
  // Both hands meet on the handle at each end (the two shoulders are a body-width apart from the front).
  cable_woodchop: { anchor: 'an', at: [62, 90], props: [{ cable: [104, 4] }], a: { ...FRONT, uarm: 28, farm: 134, uarm2: 24, farm2: 51 }, b: { torso: 100, uarm: -102, farm: 208, uarm2: -129, farm2: -26 } },
  side_bend: front({ uarm: -90, farm: -90, uarm2: -112, farm2: -60 }, { torso: 74, uarm2: -116, farm2: -90 }, ['db']), // free hand on the hip
  pallof_press: stand({ uarm: 200, farm: 0 }, { uarm: 355, farm: -5 }, [{ cable: [10, 46] }]),
};
