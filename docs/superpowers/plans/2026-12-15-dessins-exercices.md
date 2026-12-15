# Dessins des exercices Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** ~120-exercise library with an animated SVG pictogram for every built-in exercise.
**Architecture:** `js/moves.js` holds the pose engine (`moveSVG(def, {animate})`) and `MOVES` keyed by exercise id; poses are segment angles + an anchor joint, interpolated in angle space into SMIL keyframes. UI uses it in picker, exercise sheet and session cards.
**Tech Stack:** as before (ES modules, SVG/SMIL, node:test).
**Spec:** `docs/superpowers/specs/2026-12-15-dessins-exercices-design.md`

## Global Constraints
- Existing exercise ids unchanged. New muscles must be among the 16 ids.
- Every built-in exercise has a move; every frame of every move keeps joints inside the 120×100 viewBox and at or above the floor (y ≤ 94).
- `sw.js` lists `js/moves.js`; `CACHE = 'muscu-v2'`.
- `prefers-reduced-motion: reduce` → static frame.

## Review Focus
1. A pose with a typo angle (limb through the floor or off-canvas) → caught by the bounds test (Task 2).
2. 120 animated SVGs in the picker would be slow → picker thumbnails are static (Task 3).
3. A custom exercise has no move → no drawing, no crash (Task 3).
4. Search with group headers → headers of empty groups hidden while searching (Task 3).

### Task 1: Library expansion
- Modify `js/data.js` (new exercises), `tests/store.test.js` (count ≥ 110, ids unchanged list of the 59 originals still present).
- [ ] Test RED → add exercises → GREEN → commit.

### Task 2: Pose engine + all poses
- Create `js/moves.js`: `moveSVG(def, { animate = true } = {}) -> string`, `MOVES: {exId: def}`.
- Test `tests/moves.test.js`: every `EXERCISES` id has a move; `moveSVG` output has no NaN; every frame's joints within bounds; static mode has no `<animate`.
- [ ] Test RED → engine + poses → GREEN; render contact sheets and look at every pose; fix bad ones → commit.

### Task 3: UI
- Modify `js/app.js` (picker groups + static thumbs, exercise sheet big animated, session card small animated), `style.css`, `sw.js` (moves.js, v2).
- [ ] sw test RED (moves.js missing from cache list) → GREEN; smoke check updated; screenshots reviewed → commit.

### Task 4: Deploy
- [ ] Push branch, fast-forward `main`, push.
