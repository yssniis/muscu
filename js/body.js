// Stylized anatomical chart, viewBox 0 0 200 440. Each shape is drawn for the
// left half only and mirrored around x = 100.
import { esc } from './charts.js';

const MIRROR = 'matrix(-1 0 0 1 200 0)';

const SILHOUETTE = 'M100,58 L88,58 C88,68 86,74 80,78 C68,83 54,83 46,89 C36,96 33,110 34,124 L33,160 C32,175 30,185 28,195 C24,220 22,245 24,262 C22,272 19,284 23,294 C27,299 34,297 35,288 L38,262 C42,240 46,215 48,195 C51,170 54,145 58,124 C61,140 64,165 69,200 C67,210 65,218 63,228 C58,260 61,300 69,330 C72,352 67,376 73,400 L77,415 C69,421 67,431 77,433 L96,433 L96,415 C98,390 96,362 96,340 C98,318 99,290 100,256 Z';

const FRONT_PATHS = [
  ['traps', 'M88,64 C85,72 78,78 68,82 L86,84 C88,78 89,70 88,64 Z'],
  ['delts_front', 'M46,123.1 C50.2,116.5 54.6,109.4 60,104 C64,98 66,92 64,86 C57.1,86 50.8,88 46,92 Z'],
  ['delts_side', 'M46,92 C42.5,94.9 39.7,98.9 38,104 C36,114 37,124 40,132 C42,129.4 44,126.3 46,123.1 Z'],
  ['pecs', 'M98,90 L98,140 C88,146 74,146 64,138 C58,130 58,116 62,104 C66,96 76,90 98,90 Z'],
  ['biceps', 'M42,136 C38,150 38,168 42,184 C46,186 50,184 52,178 C54,164 54,148 52,134 C49,128 45,130 42,136 Z'],
  ['forearms', 'M33,198 C29,216 27,240 29,258 L37,258 C41,240 45,218 46,198 C42,191 37,191 33,198 Z'],
  ['abs', 'M98,148 L98,214 C92,218 86,216 84,210 L82,152 C88,148 94,147 98,148 Z'],
  ['obliques', 'M80,152 L82,212 C76,214 72,206 70,196 C68,180 66,164 64,150 C70,148 76,148 80,152 Z'],
  ['quads', 'M66,236 C62,262 64,296 72,322 C78,326 84,326 88,320 C90,298 90,272 88,246 C82,240 74,237 66,236 Z'],
  ['adductors', 'M91,244 C95,246 99,250 99,256 L97,296 C95,300 92,304 91,300 C93,280 93,260 91,244 Z'],
  ['calves', 'M72,346 C68,366 70,386 76,404 L82,404 C84,386 84,366 82,346 C78,340 75,340 72,346 Z'],
  ['calves', 'M86,348 C90,366 92,386 90,404 L94,404 C96,384 96,362 94,348 C91,343 88,343 86,348 Z'],
];

const BACK_PATHS = [
  ['traps', 'M98,62 L98,150 C92,140 84,124 78,104 C72,96 64,90 56,86 C70,82 82,76 88,64 Z'],
  ['delts_rear', 'M45,123.8 C49.5,116.6 54.2,109.8 60,104 C64,98 62,90 58,88 C53.1,88 48.6,90 45,93.4 Z'],
  ['delts_side', 'M45,93.4 C41.3,96.9 38.5,101.9 37,108 C36,118 37,126 40,132 C41.7,129.2 43.3,126.5 45,123.8 Z'],
  ['triceps', 'M40,136 C36,150 37,168 42,184 C46,186 50,184 52,178 C54,164 54,148 52,134 C49,128 44,130 40,136 Z'],
  ['forearms', 'M33,198 C29,216 27,240 29,258 L37,258 C41,240 45,218 46,198 C42,191 37,191 33,198 Z'],
  ['lats', 'M64,108 C72,120 82,134 92,150 C90,166 86,182 78,196 C75,198 72,200 70,200 C66,180 63,160 62,140 C61,128 62,116 64,108 Z'],
  ['lower_back', 'M97,156 L97,214 C90,218 82,214 76,206 C82,196 88,180 93,158 Z'],
  ['glutes', 'M98,222 L98,276 C86,282 72,278 66,266 C62,252 64,236 70,226 C80,220 90,220 98,222 Z'],
  ['hamstrings', 'M68,282 C66,300 68,316 74,328 C80,330 86,330 92,326 C94,310 94,296 94,284 C86,288 76,288 68,282 Z'],
  ['calves', 'M72,344 C66,360 68,378 76,394 C80,398 84,398 86,392 C90,376 90,358 86,344 C82,338 76,338 72,344 Z'],
  ['calves', 'M88,346 C94,358 96,376 92,394 L89,394 C92,376 92,360 88,346 Z'],
];

const unique = paths => [...new Set(paths.map(p => p[0]))];
export const FRONT = unique(FRONT_PATHS);
export const BACK = unique(BACK_PATHS);

const SIL = `<g class="sil"><ellipse cx="100" cy="35" rx="18" ry="23"/><path d="${SILHOUETTE}"/><path transform="${MIRROR}" d="${SILHOUETTE}"/></g>`;
const both = (d, attrs) => `<path d="${d}" ${attrs}/><path transform="${MIRROR}" d="${d}" ${attrs}/>`; // a mirrored copy is clipped in its own (mirrored) space

export function bodySVG(side, levels) {
  const paths = side === 'front' ? FRONT_PATHS : BACK_PATHS;
  return `<svg viewBox="0 0 200 440" class="body" role="img" aria-label="Corps, vue de ${side === 'front' ? 'face' : 'dos'}">`
    + SIL + paths.map(([m, d]) => both(d, `data-m="${m}" class="m l${levels[m] ?? 0}"`)).join('') + '</svg>';
}

// The part of a muscle an exercise works, as rectangles in left-half coordinates (see docs/exercices-sources.md).
export const CUTS = {
  pecs: { haut: { front: [[0, 0, 100, 107]] }, milieu: { front: [[0, 107, 100, 21]] }, bas: { front: [[0, 128, 100, 60]] } },
  traps: { haut: { front: [[0, 0, 100, 100]], back: [[0, 0, 100, 94]] }, milieu: { back: [[0, 94, 100, 60]] } },
  quads: { vastes: { front: [[0, 0, 71, 440], [80, 0, 20, 440], [0, 300, 100, 140]] } }, // all but the rectus femoris, the middle strip
  glutes: { grand: { back: [[0, 242, 100, 60], [82, 0, 18, 242]] }, moyen: { back: [[0, 0, 82, 242]] } }, // moyen: the upper outer hip
  calves: { soleaire: { front: [[0, 378, 100, 40]], back: [[0, 374, 100, 40]] } }, // below the gastrocnemius
  forearms: { flech: { front: [[36, 0, 64, 440], [0, 232, 36, 208]] }, brachio: { front: [[0, 0, 36, 232]], back: [[0, 0, 36, 232]] } }, // brachio: the outer upper forearm
};

// hl: { muscle | 'muscle.zone': 'zp' (main) | 'zs' (helping) }. A zone draws its muscle again, clipped to its cut.
export function zoneSVG(side, hl, label) {
  const paths = side === 'front' ? FRONT_PATHS : BACK_PATHS;
  let defs = '', cut = '';
  for (const [key, cls] of Object.entries(hl)) {
    const [m, z] = key.split('.'), rects = z && CUTS[m]?.[z]?.[side];
    if (!rects) continue;
    const id = `z${side[0]}-${m}-${z}`;
    defs += `<clipPath id="${id}">${rects.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</clipPath>`;
    for (const [pm, d] of paths) if (pm === m) cut += both(d, `clip-path="url(#${id})" class="m ${cls}"`);
  }
  return `<svg viewBox="0 0 200 440" class="body" role="img" aria-label="${esc(label)}">${defs && `<defs>${defs}</defs>`}`
    + SIL + paths.map(([m, d]) => both(d, `data-m="${m}" class="m ${hl[m] ?? 'z0'}"`)).join('') + cut + '</svg>';
}
