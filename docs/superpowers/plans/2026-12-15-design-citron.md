# Design « noir et citron » + tableau de bord Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole app in black + lime and turn the home screen into a dashboard (week strip, weekly goal ring, next-session card).

**Architecture:** New pure helpers (`thisWeek`, `nextTemplate` in logic.js, `goalOf` in store.js, `ring` in charts.js) are tested with node:test; views in app.js consume them as HTML strings like the rest of the app. The theme is CSS variables plus one embedded OFL font for titles and big numbers.

**Tech Stack:** Plain HTML/CSS/ES modules, node:test, Playwright smoke script (scratchpad), no build step.

**Spec:** `docs/superpowers/specs/2026-12-15-design-citron-design.md`

## Global Constraints

- Accent `#c8f031` (lime), black text on lime; no orange left anywhere (buttons, rest bar, charts, pictogram loads, icon).
- Weekly goal: integer 1–14, default 3; old backups without `goal` stay valid.
- Cache `CACHE = 'muscu-v3'`; every new served file listed in `sw.js` FILES.
- All user data in HTML goes through `esc()`; the goal is a number before it reaches HTML.
- Touch targets ≥ 44 px; `prefers-reduced-motion` keeps pictograms static (already handled by `pic()`).
- French UI copy, French decimal comma.

## Review Focus

- A crafted backup with `goal: '<img…>'`, `99` or `-2` → shown as 3, 14, 1 (Task 1 test).
- A session on Sunday night, one from last Sunday, and one still in progress → only the finished ones of this Monday–Sunday week count (Task 1 test).
- A template renamed or deleted after it was done → next card falls back to the first template (Task 1 test).
- A template named `<img onerror>` → escaped in the next card (smoke XSS block visits home).
- Very long template / exercise names → ellipsis, no horizontal overflow on a 390 px screen (Task 5 screenshot check with a 40-char name).

---

### Task 1: Pure helpers

**Files:**
- Modify: `js/logic.js`, `js/store.js`, `js/charts.js`
- Test: `tests/logic.test.js`, `tests/store.test.js`, `tests/svg.test.js`

**Interfaces:**
- Produces: `thisWeek(history, now) -> { start: number, days: boolean[7], sessions: number, volume: number, ms: number }` (finished sessions only, Monday index 0; reuse `weekly(history, now, 1)[0]` for start/sessions/volume)
- Produces: `nextTemplate(templates, history) -> template | null` (template after the latest finished session whose `name` matches a template; wraps; else `templates[0]`; `null` when no templates)
- Produces: `goalOf(state) -> number` (round, clamp 1–14, non-numbers → 3; uses `num`)
- Produces: `ring(frac, text) -> string` — `<svg class="ring">`, circle r=42 in a 100×100 viewBox, `.ring-bg` + `.ring-fg` with `stroke-dasharray="<C·f> <C>"`, f clamped to [0,1] and NaN → 0, `text` escaped in a `<text>`.

- [ ] **Step 1: Write the failing tests**

```js
// logic.test.js — now = Sunday 20 Dec 2026 20:00, week starts Monday 14 Dec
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
// store.test.js
test('goalOf defaults to 3 and clamps imported values to 1–14', () => {
  for (const [g, want] of [[undefined, 3], [5, 5], ['4', 4], ['<img>', 3], [99, 14], [-2, 1], [2.6, 3]]) assert.equal(goalOf({ goal: g }), want, String(g));
});
// svg.test.js
test('ring draws the fraction, clamps it and escapes the label', () => {
  const dash = s => s.match(/stroke-dasharray="([\d.]+) ([\d.]+)"/).slice(1).map(Number);
  const [a, c] = dash(ring(0.5, '1/2')); assert.ok(Math.abs(a / c - 0.5) < 0.01);
  assert.deepEqual(dash(ring(3, 'x'))[0], c); assert.equal(dash(ring(NaN, 'y'))[0], 0);
  const s = ring(0.2, '<b>'); assert.ok(s.includes('&lt;b&gt;') && !s.includes('<b>'));
});
```

- [ ] **Step 2: Run `npm test`** — expected: the 4 new tests FAIL (not exported).
- [ ] **Step 3: Implement the four functions** with the signatures above.
- [ ] **Step 4: Run `npm test`** — expected: all pass.
- [ ] **Step 5: Commit** `js/logic.js js/store.js js/charts.js tests/*.test.js`.

### Task 2: Theme

**Files:**
- Create: `fonts/barlow-condensed-800.woff2`, `fonts/OFL.txt` (from npm `@fontsource/barlow-condensed`, latin 800, license OFL-1.1)
- Modify: `style.css`, `index.html` (theme-color), `manifest.webmanifest` (theme/background colors), `icons/icon-180.png`, `icons/icon-512.png` (lime dumbbell on black, scratchpad `icon.mjs`), `sw.js` (v3, font in FILES)

- [ ] **Step 1:** Extract the font in its own scratch dir, copy the woff2 + LICENSE into `fonts/`.
- [ ] **Step 2:** Rewrite CSS variables: `--bg #0a0b0d`, `--card #16181c`, `--card2 #212329`, `--line #2b2e35`, `--tx #f4f5f7`, `--mu #8c919b`, `--ac #c8f031`, `--on-ac #0a0b0d`, heat `--l0 #2f3238 → --l4 #d4ff3a` through lime shades; every `#fff`-on-accent becomes `var(--on-ac)`; pictogram `.mv-load`/`.mv-lever` lime; `.banner` dark lime border; rest bar flash lime. `@font-face` `Barlow Condensed` 800 `font-display: swap`; class `.disp` and `h1` use it uppercase.
- [ ] **Step 3:** Pills: inputs/buttons `border-radius: 999px` where the spec says pills (set inputs, `.ghost`, `.big`, `.primary`, chips); cards radius 20 px.
- [ ] **Step 4:** Icons regenerated lime on black; `theme-color` and manifest colors `#0a0b0d`; `CACHE = 'muscu-v3'`, `'fonts/barlow-condensed-800.woff2'` in FILES.
- [ ] **Step 5:** `npm test` passes (sw test checks the new file exists); screenshot of home/session shows no orange.
- [ ] **Step 6: Commit.**

### Task 3: Home dashboard + goal setting

**Files:** Modify `js/app.js` (`V.home`, `V.settings`, `CH.goal`), `style.css`

**Interfaces:** Consumes `thisWeek`, `nextTemplate`, `goalOf`, `ring`, `pic`, `dur`, `fmt1`.

- [ ] **Step 1:** `V.home` top to bottom: `Salut 👋` + long French date; `.week` strip of 7 `.day` (initial L M M J V S D + date number, `.today`, `.on` dot from `days`); `.goal` card with `ring(sessions/goal, `${sessions}/${goal}`)`, « séances cette semaine », volume (t above 1000 kg like history), time `dur(ms)`; `.next` card: in-progress session → « En cours » + name + ▶ `data-act="go" data-v="session"`; else `nextTemplate` → « Prochaine séance », name (`.disp`), up to 3 primary muscles, « N exercices », `pic(first ex, 'thumb big', true)`, round ▶ `data-act="start" data-id` with `aria-label="Démarrer <name>"`; then backup banner, « Séance libre » (ghost), Mes séances, + Nouvelle séance, Programmes. Remove the old resume banner.
- [ ] **Step 2:** `V.settings`: « Objectif : séances par semaine » `<input inputmode="numeric" data-ch="goal">`; `CH.goal` stores `goalOf({ goal: el.value })` and writes it back to the field.
- [ ] **Step 3:** Smoke: home shows 7 days, `0/3`, next = Push; after finishing Push → `1/3`, today dot, next = Pull; goal 4 in settings → `1/4`. XSS block still passes.
- [ ] **Step 4: Commit.**

### Task 4: Session, picker, body

**Files:** Modify `js/app.js` (`V.session`, `V.picker`, input filter, `V.body`, actions `pgrp`, `side`), `style.css`

- [ ] **Step 1:** `V.session` header: `ring(done/total, `${done}/${total}`)` where done = exercises with ≥1 set and all sets done; first undone set in the session gets class `cur` (lime dot over the number via CSS); done check is lime with dark ✓.
- [ ] **Step 2:** `V.picker`: `.fchips` row of buttons `data-act="pgrp" data-g=""` (Tout) + one per present group (`MUSCLES` label), `aria-pressed`; sections carry `data-g`; one `filterPicker()` used by the search input and `A.pgrp` hides items by query and sections by chip + emptiness.
- [ ] **Step 3:** `V.body`: replace the flip button by `.seg` with « Face » / « Dos » buttons `data-act="side" data-s`, `aria-pressed`; `A.side` sets `ui.side`, toggles `#flip.back` and the pressed states (remove `A.flip`).
- [ ] **Step 4:** Smoke: session ring `0/6` then `1/6` after all sets of exercise 1; `.set.cur` moves; chip « Dos » leaves only the back group visible, search + chip combine; body seg switches sides.
- [ ] **Step 5: Commit.**

### Task 5: Visual review and deploy

- [ ] **Step 1:** Screenshots (390×844, scale 2) of home (empty + with data + in progress), session, picker, exercise sheet, body, history, measures, settings; a template named with 40 chars; review with the ui-design-review skill; fix what it finds.
- [ ] **Step 2:** `npm test` + smoke all OK; commit; push branch, fast-forward main, push main; confirm `muscu-v3` live.
