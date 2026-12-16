# Exercise Catalogue Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new bottom tab « Exercices » that shows every exercise of one category at a time, in a 2-column grid of animated drawings, each opening its existing sheet.

**Architecture:** The picker's grouping by primary muscle moves into a pure `byMuscle()` in `js/logic.js`, shared by the picker and a new `V.catalog` view in `js/app.js`. The view re-renders on a category chip tap (`ui.cat`); cards reuse `pic()` (cached drawings, reduced-motion aware) and the existing `exView` action, so « Retour » comes back to the same category.

**Tech Stack:** Plain ES modules, no build step, node:test, Playwright check scripts in the scratchpad.

**Spec:** `docs/superpowers/specs/2026-12-16-catalogue-design.md`

## Global Constraints

- Tab label « Exercices », placed between Séance and Historique (6 tabs); icon: a 2×2 grid of squares, stroked like the other tab icons.
- Categories = the picker's groups: first primary muscle, in `MUSCLES` order, « Autres » last; only non-empty groups; one shown at a time, Pectoraux (`pecs`) first.
- Grid of 2 per row: animated drawing (6:5) and the exercise name; custom exercises appear without a drawing; hidden custom exercises (`hidden`) do not appear.
- Tapping a card opens the existing exercise sheet (`exView`); « Retour » returns to the catalogue on the same category, scrolled to the top.
- On the exercise sheet the highlighted tab is the one you came from.
- « Réduire les animations » → still drawings (existing `pic()` behaviour). Never more than one category animated at once.
- No search and no add-to-session in this tab. No new dependency. `sw.js` keeps `CACHE = 'muscu-v6'` (already bumped on this branch, not yet published).

## Review Focus

- A custom exercise whose name contains markup shows as text in the catalogue (escaped), like everywhere else.
- A custom exercise with a muscle outside `MUSCLES` lands in « Autres », which then appears as a chip.
- « Réduire les animations » on → no `<animate>` in the catalogue.
- At 375 px the 6 tab labels are not cut off and each tab stays at least 44 px wide.
- The largest category (Pectoraux, 16 animated drawings) opens about as fast as a 6-exercise session screen (Chromium at 4× CPU slowdown).

---

### Task 1: Catalogue tab

**Files:**
- Modify: `js/logic.js`, `js/app.js`, `index.html`, `style.css`
- Test: `tests/logic.test.js`; browser check `catalog.mjs` in the scratchpad (against `python3 -m http.server 8765`)

**Interfaces:**
- Produces: `byMuscle(list: Exercise[], muscles: string[]): Array<[group: string, exercises: Exercise[]]>` — group is `e.primary[0]` when it is in `muscles`, else `''`; groups in `muscles` order then `''`; empty groups dropped; each group keeps `list` order.
- Produces: view `catalog`, `ui.cat` (selected group, `null` = first), action `cgrp` (`data-g` = group, `'autres'` for `''`).

- [ ] **Step 1: Write the failing unit test** in `tests/logic.test.js`:

```js
test('byMuscle groups by first primary muscle, in muscle order, unknown muscles last', () => {
  const list = [{ id: 'a', primary: ['lats'] }, { id: 'b', primary: ['pecs', 'triceps'] }, { id: 'c', primary: ['x'] }, { id: 'd', primary: ['pecs'] }];
  assert.deepEqual(byMuscle(list, ['pecs', 'biceps', 'lats']).map(([g, es]) => [g, es.map(e => e.id)]),
    [['pecs', ['b', 'd']], ['lats', ['a']], ['', ['c']]]);
});
```

- [ ] **Step 2: Run it.** `node --test tests/logic.test.js` → FAIL (`byMuscle` is not exported).
- [ ] **Step 3: Implement `byMuscle`** in `js/logic.js`; make `V.picker` use it (same output as today).
- [ ] **Step 4: Run.** `npm test` → all pass.
- [ ] **Step 5: Write the browser check** `catalog.mjs` (fresh context, 375 × 667): a backup with a custom exercise `{ name: '<b>Perso</b>', primary: ['x'] }` and a hidden one; then assert:
  - `#tabs [data-v="catalog"]` exists, is the 2nd tab, label « Exercices »; tapping it shows chip Pectoraux pressed and 16 cards, each with an `<svg>` containing `<animate`;
  - tapping chip Dorsaux shows 15 cards; chip « Autres » exists and its card shows the text `<b>Perso</b>` (no `<b>` element); the hidden exercise is absent;
  - tapping the first Dorsaux card opens the sheet with the Exercices tab still highlighted; « Retour » shows Dorsaux pressed;
  - with `reducedMotion: 'reduce'`: no `<animate` in `#app`;
  - every tab button ≥ 44 px wide and `scrollWidth <= clientWidth`.
- [ ] **Step 6: Run it.** `node catalog.mjs` → FAIL (no catalogue tab).
- [ ] **Step 7: Implement:** tab button in `index.html`; `TAB.catalog = 'catalog'` and tab highlight from `ui.prev.view` on the exercise sheet; `ui.cat`; `V.catalog` (h1 « Exercices », `.fchips` row of group chips, `.cgrid` of `button.ccard[data-act="exView"]` with `pic(id, 'cpic', true)` or an empty `.cpic`, name in `<b>`); action `cgrp`; styles `.cgrid` (2 columns, gap 10 px), `.ccard` (card background, radius 18 px), `.cpic` (aspect-ratio 6/5).
- [ ] **Step 8: Run.** `node catalog.mjs` → OK; `npm test` → all pass; `smoke.mjs` → all OK.
- [ ] **Step 9: Commit** `git add js/logic.js js/app.js index.html style.css tests/logic.test.js && git commit -m "Exercise catalogue tab"`.

### Task 2: Review and publish

- [ ] **Step 1:** Screenshots at 375 px (catalogue, a sheet opened from it, tab bar); time Pectoraux against the session screen at 4× CPU slowdown.
- [ ] **Step 2:** Final review of the branch since `origin/main` (Hammer press + catalogue); fix Critical/Important with a failing test first.
- [ ] **Step 3:** Publish (user approved « publier tout ensemble »): fast-forward `main`, push both branches, check the live site serves `muscu-v6`; send the screenshots.
