# Silhouette exercise drawings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the stick-figure pictograms of all 117 exercises with "silhouette pleine" drawings (volume body, worked muscles in lime, drawn equipment), keeping today's poses.

**Architecture:** `js/moves.js` keeps the skeleton, poses and scenes; a new `js/figure.js` draws a figure from the per-frame joints that `frames()`/`at()` already compute. Every shape is an absolute `M/L/Q/C/Z` path recomputed per frame and animated with SMIL `<animate attributeName="d">`, like today. Colours come from CSS classes so the lime "Prochaine séance" card can recolour the figure.

**Tech Stack:** Plain ES modules, SVG/SMIL, CSS, node:test, Playwright scripts in the scratchpad, no build step.

**Spec:** `docs/superpowers/specs/2026-12-16-silhouettes-design.md`. Starting point for the drawing code: the approved spike `/tmp/claude-0/s/139352939985/scratchpad/spike/figure.mjs`, its `solid` style.

## Global Constraints

- Palette (from the approved spike): body `#e9eaec`, far limbs `#7d818a`, outlines `#151618` at 0.8 units, primary muscles `#c9f23a`, secondary `#8fae2a`, equipment `#3b3e45`, hair `#3b3e45`; floor line `#303237`.
- Same animation as today: 17 frames per cycle (`frames()`), `dur="2.6s"`, `repeatCount="indefinite"`; still image = `at(m, m.still ?? 1)`.
- Every animated path has the same command letters and number count in every frame; generated paths use absolute `M L Q C Z` only.
- `viewBox` width / height = 1.2 exactly (the 6:5 frame of `.thumb`, `.move-big`, `.nx-pic`).
- No external images. New served file `js/figure.js` goes in `sw.js` FILES; `CACHE = 'muscu-v5'`.
- `moveSVG(m, { animate, label })` keeps working unchanged for callers; the root stays `<svg class="move" role="img" aria-label="…">` with the label escaped.
- No new UI copy. Custom exercises still have no drawing.

## Review Focus

- A crafted backup can't inject markup through muscle names: muscle ids are only lookup keys (Task 1 test).
- "Réduire les animations" on → still drawings with no `<animate>` (existing `pic()` path; smoke REDUCED MOTION block, Task 4).
- The picker shows 117 static drawings at once on an iPhone → each still SVG stays under 12 000 characters (Task 1 test).
- A 60 × 50 px thumbnail stays recognisable: silhouette and lime muscle readable (Task 5 contact sheet at thumb size).
- The figure on the lime card stays readable: black body, white muscles (Task 4 screenshot).

---

### Task 1: Side-view figure

**Files:**
- Create: `js/figure.js`
- Modify: `js/moves.js` (`moveSVG` delegates; `LOADS` and prop drawing move to figure.js)
- Test: `tests/moves.test.js`

**Interfaces:**
- Produces: `drawFigure(m, fs, { animate = true, label = '', muscles = null } = {}) -> string` in `js/figure.js`. `m` is a `MOVES` entry, `fs` an array of joint maps `{ hip, sh, head, el, ha, el2, ha2, kn, an, toe, kn2, an2, toe2 }`, `muscles` `{ primary: string[], secondary: string[] }`.
- Produces: `moveSVG(m, { animate, label, muscles })` in `js/moves.js` = `drawFigure(m, animate ? frames(m) : [at(m, m.still ?? 1)], …)`.
- Produces: CSS class names used by Task 4: `fg-floor`, `fg-body`, `fg-far`, `fg-line` (outline only), `fg-hi1`, `fg-hi2`, `fg-hair`, `fg-gear`, `fg-metal`, `fg-cable` (Task 3 adds `fg-stack`).
- Muscle → part (side view): pecs→chest, abs/obliques→abs, lats→upper back, traps→top of back, lower_back→lower back, glutes→buttock, delts_front/delts_rear→front/back half of the shoulder cap, biceps/triceps→front/back half of the upper arm, forearms→forearm, quads/hamstrings→front/back half of the thigh, calves→back half of the shin; adductors → nothing in side view.

- [ ] **Step 1: Write the failing tests** in `tests/moves.test.js`

```js
const shapes = svg => [...svg.matchAll(/values="([^"]+)"/g)].map(m => m[1].split(';'));
const sig = d => `${d.replace(/[^MLQCZ]/g, '')}:${d.match(/-?[\d.]+/g).length}`;
test('every animated shape keeps the same structure in every frame', () => {
  for (const [id, m] of Object.entries(MOVES)) for (const vs of shapes(moveSVG(m)))
    assert.equal(new Set(vs.map(sig)).size, 1, id);
});
test('drawings are framed 6:5 around every point they draw', () => {
  for (const [id, m] of Object.entries(MOVES)) {
    const svg = moveSVG(m), [x, y, w, h] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    assert.ok(Math.abs(w / h - 1.2) < 0.005, id);
    for (const d of [...svg.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).concat(shapes(svg).flat())) {
      if (/[HV]/.test(d)) continue; // static scene strokes may run to the edge
      const n = d.match(/-?[\d.]+/g).map(Number);
      for (let i = 0; i < n.length; i += 2) assert.ok(n[i] >= x - 0.5 && n[i] <= x + w + 0.5 && n[i + 1] >= y - 0.5 && n[i + 1] <= y + h + 0.5, `${id} ${n[i]},${n[i + 1]}`);
    }
  }
});
test('worked muscles are lime, others plain, and names are only lookup keys', () => {
  const svg = moveSVG(MOVES.bench, { muscles: { primary: ['pecs'], secondary: ['triceps'] } });
  assert.match(svg, /fg-hi1/); assert.match(svg, /fg-hi2/);
  assert.doesNotMatch(moveSVG(MOVES.bench), /fg-hi/);
  assert.doesNotMatch(moveSVG(MOVES.bench, { muscles: { primary: ['<img src=x>'], secondary: [] } }), /<img|fg-hi/);
});
test('a still drawing stays light enough for a list of 117', () => {
  for (const [id, m] of Object.entries(MOVES)) assert.ok(moveSVG(m, { animate: false }).length < 12000, id);
});
```

- [ ] **Step 2: Run `npm test`.** Expected: the 4 new tests FAIL (no viewBox crop, no `fg-hi1`), the existing ones pass.
- [ ] **Step 3: Implement `drawFigure` in `js/figure.js`** from the spike: `capsule`, `half`, `blob`, circle path; torso profile, head with hair, tapered limbs, hands, feet; part order far leg, far arm, torso, neck, head, scene "mid" props, near leg, shoulder cap, near arm, front props. A part without highlight is one path with `fg-body` (fill + stroke); a highlighted part is base fill, highlight, then outline (`fg-line`). Props keep today's anchors (`LOADS`, `cable`, `lever`) drawn as plain filled circles/lines for now (Task 3 restyles them). Crop: bounding box of all generated points over all frames plus the scene's `M/L/H/V` points, padded by 4, widened to 6:5; floor line spans the viewBox at y 94.
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** `js/figure.js js/moves.js tests/moves.test.js` — "Silhouette figure for exercise drawings (side view)".

### Task 2: Front-view figure

**Files:**
- Modify: `js/figure.js`
- Test: `tests/moves.test.js`

**Interfaces:**
- Consumes: `drawFigure` from Task 1. Front view = `m.a.sym` truthy (the 11 exercises of spec item 4).
- Produces: `limbRoots(m, j) -> { sh, sh2, hip, hip2 }` exported from `js/figure.js`: where the near/far arm and leg chains attach (side view: `sh2 = sh`, `hip2 = hip`); `drawFigure` shifts each chain by its root's offset.
- Front body: symmetric torso (shoulders ±8, waist ±5.5, hips ±6.5 units at size 1); near arm chain shifted to the near shoulder, far arm to the other one, legs to the hips the same way; symmetric head with hair on top. Muscles: pecs both sides, abs centre, obliques sides, lats flare under the arms, traps between neck and shoulders, delts caps, biceps/forearms whole segment, quads whole thigh, adductors inner half of each thigh, calves lower legs.

- [ ] **Step 1: Write the failing tests**

```js
test('every built-in exercise shows its primary muscle in lime', () => {
  for (const e of EXERCISES) assert.match(moveSVG(MOVES[e.id], { muscles: e }), /fg-hi1/, e.id);
});
test('front-view limbs hang from two shoulders and two hips, side view from one', () => {
  const r = limbRoots(MOVES.lateral_raise, frames(MOVES.lateral_raise)[0]);
  assert.ok(Math.abs(r.sh[0] - r.sh2[0]) >= 12 && Math.abs(r.hip[0] - r.hip2[0]) >= 8);
  const s = limbRoots(MOVES.bench, frames(MOVES.bench)[0]);
  assert.deepEqual(s.sh, s.sh2);
});
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL on `adductor_machine` (adductors invisible in side view) and `limbRoots` not exported.
- [ ] **Step 3: Implement the front body and front muscle map in `drawFigure`.**
- [ ] **Step 4: Run `npm test`.** Expected: all pass.
- [ ] **Step 5: Commit** — "Front-view silhouettes".

### Task 3: Equipment

**Files:**
- Modify: `js/figure.js` (props), `js/moves.js` (`G`, `RAIL`, scenes: padded seats and benches use a thicker `PAD` stroke)
- Test: `tests/moves.test.js`

**Interfaces:**
- Scene markup: `G(d)` and `PAD(d)` emit an outline stroke (`fg-line`, wider) under a `fg-gear` stroke; `RAIL(x)` a thin `fg-cable` line.
- Props: `bar`, `back`, `front`, `hipbar` → barbell plate (rim, ring, hub); `db`/`db2` → dumbbell end; `kb` → kettlebell; `wheel` → ab wheel; `grip`/`grip2` → handle; `ankle`/`knee`/`elbow` → roller pad; `sled` → foot platform with plates; `{ cable }` → pulley wheel, cable, handle; `{ lever }` → pivot hub, thick arm, handle. A pulley at the left or right edge (x ≤ 24 or x ≥ 96) gets a column with a weight stack (`fg-stack`) that rises by the cable's extra length, capped at 16 units, like the spike.

- [ ] **Step 1: Write the failing test**

```js
test('a cable machine weight stack rises with the pull', () => {
  const svg = moveSVG(MOVES.seated_row);
  assert.match(svg, /class="fg-stack"[^>]*>\s*<animate/);
});
```

- [ ] **Step 2: Run `npm test`.** Expected: FAIL (no stack yet).
- [ ] **Step 3: Implement the props and scene strokes.**
- [ ] **Step 4: Run `npm test`.** Expected: all pass, including the 6:5 framing and the size limit.
- [ ] **Step 5: Commit** — "Drawn equipment for exercise silhouettes".

### Task 4: App integration

**Files:**
- Modify: `js/app.js` (`pic()` passes `muscles: getEx(state, id)`), `style.css` (replace `.mv-*` rules with `.fg-*`; `.next` overrides: body `#000`, outlines and far limbs in lime tones, muscles white), `sw.js` (`CACHE = 'muscu-v5'`, add `js/figure.js`)
- Test: scratchpad `smoke.mjs` (existing blocks), `npm test`

- [ ] **Step 1: Make the changes above.**
- [ ] **Step 2: Run `npm test` and `node /tmp/claude-0/s/139352939985/scratchpad/smoke.mjs`** (server on 8765). Expected: tests pass; every smoke block prints OK, REDUCED MOTION finds no `<animate>`.
- [ ] **Step 3: Screenshot home (next card), a session, the picker and an exercise sheet at 390 px.** Expected: figures render; on the lime card the body is black and muscles white.
- [ ] **Step 4: Commit** — "Use silhouette drawings in the app".

### Task 5: Review all 117, polish, publish

**Files:**
- Modify: `js/moves.js` scenes/poses and `js/figure.js` as the review requires
- Scratchpad: a contact-sheet script (every exercise at card size, mid-motion and at the still pose, and at 60 × 50 px)

- [ ] **Step 1: Render the contact sheets and look at every exercise.** Fix limbs through equipment, floating loads, unreadable thumbnails; rerun `npm test` after each batch.
- [ ] **Step 2: UI review** (ui-design-review) of home, session, picker and exercise sheet at 375 px; fix what matters.
- [ ] **Step 3: Send the user an animated GIF and screenshots; publish only after their OK** (merge to `main`, push both branches, check the live site loads the new cache).
- [ ] **Step 4: Commit** each fix batch with what it fixes.
