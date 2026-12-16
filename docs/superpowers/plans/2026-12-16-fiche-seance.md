# Fiche de séance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Historique shows an illustrated fiche of the latest session, in place of "Volume par semaine". Each session's page shows its own fiche. The two small fixes to the Exercices tab ship with it.

**Architecture:**
- Two pure helpers in `js/logic.js`, tested in node:
  - `setLine` writes a card's "4 × 8 / 62,5 kg" line;
  - `primarySets` lists "Muscles principaux ciblés".
- One `poster(s, latest)` in `js/app.js` builds the fiche from existing pieces:
  - `sessionStats`, `records`;
  - `muscleScores([s], s.end, …)` for this session's colours;
  - `bodySVG`, `pic()`, `esc`.
- `V.history` and `V.detail` call it. The CSS is the approved mockup's.

**Tech Stack:** Plain ES modules, no build step, node:test. Playwright check scripts live in the scratchpad and run against `python3 -m http.server 8765` started from the repo root.

**Spec:** `docs/superpowers/specs/2026-12-16-fiche-seance-design.md`

## Global Constraints

- **Offline:** no new dependency and no build step. A new file would have to go in `sw.js` FILES, but this plan adds none.
- **Sets:** only validated sets count (`done: true`).
- **Escaping:** every name typed by the user or read from a backup goes through `esc()`.
- **Copy, verbatim:**
  - Header and stats: "Dernière séance · ", "Séries", "Durée", "Volume", "🏆 Records : ".
  - Body map: "Face", "Dos"; legend "moins de 4 séries", "4–9", "10–14", "15 et +".
  - Muscles: "Muscles principaux ciblés", "1 série" / "N séries".
  - Cards and detail: "PDC", "Détail des séries".
  - Numbers are French: "32,5", "16 675 kg".
- **Widths:** from 320 to 430 px, no horizontal scroll and no text outside its box.
- **Privacy:** nothing is sent online and the Réglages privacy sentence is unchanged. No user workout data goes in the repo: test data lives in the scratchpad scripts.
- **Cache:** `sw.js` → `CACHE = 'muscu-v7'`.
- **Commits:** every message ends with the two trailer lines (`Co-Authored-By: …`, `Claude-Session: …`).

## Review Focus

- A 5-digit volume (16 675 kg) on a 320 px phone: the Volume figure stays inside its box.
- Tapping a muscle on the fiche's body map: nothing happens and nothing breaks. Today the tap handler writes into `#mi`, which exists only on Corps.
- A past session holding a custom exercise and an exercise the app no longer knows:
  - both cards show no drawing;
  - the unknown one is named "Exercice supprimé";
  - the muscle list skips it.
- Long names:
  - a session name with a 23-character unbroken word;
  - "Presse pectorale large (Hammer Strength)" next to "Dips".
  - Nothing overflows, and the drawings and set lines of each pair line up.
- Editing a past set's weight on a session's page: the fiche above updates at once, and focus moves to the next field as before.

---

### Task 1: The fiche

**Files:**
- Modify: `js/logic.js`, `js/app.js`, `style.css`
- Test: `tests/logic.test.js`; browser check `fiche.mjs` in the scratchpad

**Interfaces:**
- Produces `setLine(sets: {w: number, r: number}[]): { reps: string, weight: string }`:
  - `reps` is "N × r", or "N × lo–hi" when reps vary;
  - `weight` is "x kg" or "lo–hi kg", or "PDC" when every weight is 0;
  - commas as in `summary()` (the same `fr`, no rounding).
- Produces `primarySets(session, getEx): Array<[muscle: string, sets: number]>`:
  - done sets per primary muscle over the whole session, most first;
  - ties keep the order of first appearance;
  - exercises `getEx` returns nothing for are skipped.
- Produces `poster(s, latest: boolean): string` in `js/app.js`:
  - `latest` → `<h2>` name and "Dernière séance · <date>";
  - otherwise → `<h1>` name and "<date>".

- [ ] **Step 1: Write the failing unit tests** in `tests/logic.test.js` (add both helpers to the import):

```js
test('setLine: sets × reps and weight, ranges when they vary, PDC when every weight is 0', () => {
  assert.deepEqual(setLine([done(62.5, 10), done(62.5, 10)]), { reps: '2 × 10', weight: '62,5 kg' });
  assert.deepEqual(setLine([done(30, 8), done(30, 8), done(32.5, 6)]), { reps: '3 × 6–8', weight: '30–32,5 kg' });
  assert.deepEqual(setLine([done(0, 12), done(0, 10)]), { reps: '2 × 10–12', weight: 'PDC' });
});

test('primarySets: done sets per primary muscle, most first; secondary muscles and unknown exercises left out', () => {
  const getEx = id => ({ a: { primary: ['triceps'], secondary: ['pecs'] }, b: { primary: ['pecs'], secondary: [] } })[id];
  const s = { exercises: [{ ex: 'a', sets: [done(30, 8), { w: 30, r: 8, done: false }] }, { ex: 'b', sets: [done(0, 12), done(0, 10)] },
    { ex: 'gone', sets: [done(10, 10)] }, { ex: 'b', sets: [done(0, 8)] }] };
  assert.deepEqual(primarySets(s, getEx), [['pecs', 3], ['triceps', 1]]);
});
```

- [ ] **Step 2: Run.** `node --test tests/logic.test.js` → FAIL: the module does not provide an export named `setLine`.
- [ ] **Step 3: Implement `setLine` and `primarySets`** in `js/logic.js`.
- [ ] **Step 4: Run.** `npm test` → 67/67 pass.
- [ ] **Step 5: Write the browser check** `fiche.mjs`.

  **Setup**
  - A seed goes into `localStorage.muscu` through `addInitScript`, only when the key is empty. It mirrors the backup shape used by `smoke.mjs`.
  - The seed holds a custom exercise `c1` "Mon exo" (primary `forearms`) and two sessions:
    - **A**: 3 days ago, "Push", bench 2 × 60×10.
    - **B**: started 2 h ago, lasting 65 min, named `Pec / Triceps <img src=x onerror="window.__x=1"> Superséancedepectoraux`. Its exercises, in order:
      1. bench 4 × 62,5×10;
      2. triceps_pushdown 30×8, 30×8, 32,5×6, plus an undone 100×1;
      3. hammer_wide_chest 3 × 40×10;
      4. dips 0×12, 0×10;
      5. leg_press 6 × 200×10;
      6. c1 20×10;
      7. `gone` 10×10.

  **Historique at 390 px**
  - "Volume par semaine" is absent.
  - `.poster` comes right after the "Séances par semaine" `svg.chart` and before the `h2` "Séances".
  - Header:
    - its `h2` text equals B's name exactly;
    - no `img` is inside it, and `window.__x` is undefined;
    - the date line starts with "Dernière séance · ".
  - Stats read "20", "1 h 05" and "16 675 kg" (spaces normalised).
  - `.precs` reads "🏆 Records : Développé couché".
  - Body map:
    - there are two `svg.body`;
    - `.poster [data-m="pecs"]` has class `m l2`.
  - Cards:
    - there are 7 `.pcard`. Names in order: Développé couché, Extensions triceps poulie (barre), Presse pectorale large (Hammer Strength), Dips, Presse à cuisses inclinée (machine), Mon exo, Exercice supprimé;
    - set lines in the same order: "4 × 10 / 62,5 kg", "3 × 6–8 / 30–32,5 kg", "3 × 10 / 40 kg", "2 × 10–12 / PDC", "6 × 10 / 200 kg", "1 × 10 / 20 kg", "1 × 10 / 10 kg";
    - cards 1–5 have an `svg` containing `animate`; cards 6–7 have none.
  - "Muscles principaux ciblés" reads "Pectoraux 9 séries", "Quadriceps 6 séries", "Fessiers 6 séries", "Triceps 5 séries", "Avant-bras 1 série".
  - Tapping `.poster [data-m="pecs"]` throws nothing.

  **Layout at 320, 375 and 430 px**
  - `scrollWidth ≤ innerWidth`.
  - Every `.poster *` stays inside the poster's box.
  - Each `.stats b` stays inside its box's content area. Each `.pset span` stays inside its card's content area.
  - In each pair of cards, the `.pdraw` tops are within 1 px of each other, and so are the `.pset` bottoms.

  **Detail page (tap B in the list)**
  - The `.poster h1` text equals B's name.
  - The date line has no "Dernière séance".
  - The poster is followed by the `h2` "Détail des séries".
  - Tapping a poster muscle throws nothing.
  - Editing a weight:
    - fill the first `[data-ch="past"][data-k="w"]` with "65" and press Tab;
    - card 1's set line then reads "4 × 10 / 62,5–65 kg";
    - the focused element is that set's `data-k="r"` input.

  **Other contexts**
  - With `reducedMotion: 'reduce'`: the poster has `svg` but no `animate`.
  - With no seed: Historique has no `.poster`.

  **At the end**
  - No page error and no console error.
  - The script prints `FICHE OK`.
- [ ] **Step 6: Run.** `node fiche.mjs` → FAIL: no `.poster`.
- [ ] **Step 7: Build the fiche.**
  - **`poster(s, latest)` in `js/app.js`**, in this order:
    1. title and date line;
    2. `.stats` with Séries / Durée / Volume (`dur`, `kg`);
    3. `.precs`, only when `records(s, state.sessions)` is not empty;
    4. `.pbody` with `bodySVG('front'|'back', lv)` labelled Face / Dos, where `lv` is `level()` of `muscleScores([s], s.end, id => getEx(state, id))`;
    5. the legend (l1–l4 only);
    6. `.pgrid`: one `article.pcard` per exercise entry that has done sets, containing:
       - `.ph`: the number and `esc(exName)`;
       - `pic(ex, 'pdraw', true) || '<div class="pdraw"></div>'`;
       - `.pset` with two spans: `esc` of `setLine` reps, then weight;
       - `small` with the primary muscles;
    7. `h3` and `ul.pmus` from `primarySets`, only when that list is not empty.
  - **`V.history`:** replace the "Volume par semaine" `h2` and its chart with `poster(latest session, true)`, only when there are sessions.
  - **`V.detail`:** back link, `poster(s, false)`, `<h2>Détail des séries</h2>`, the existing set cards, the delete button. The old `h1` and date line go: the fiche has them.
  - **`CH.past`:** after storing the value, replace `.poster` with `poster(that session, false)` (`outerHTML`). The inputs are not re-rendered.
  - **Click handler:** muscle taps act only when `ui.view === 'body'`.
  - **`style.css`**, the approved mockup's rules:

```css
.poster { background: var(--card); border-radius: 26px; padding: 18px 12px 14px; margin: 10px 0 6px; }
.poster > h1, .poster > h2 { font: 800 40px/.95 var(--disp); text-transform: uppercase; margin: 0 4px 6px; overflow-wrap: anywhere; }
.poster > .muted { margin: 0 4px; }
.poster .stats { margin: 12px 0 6px; }
.poster .stats div { background: var(--card2); }
.precs { margin: 8px 4px 0; font-size: 14px; }
.pbody { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin: 14px 18px 0; }
.pbody small { text-align: center; margin-top: 2px; }
.pgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 16px; }
.pcard { background: var(--bg); border-radius: 18px; padding: 10px 8px 12px; display: grid; grid-row: span 4; grid-template-rows: subgrid; row-gap: 0; align-content: start; } /* rows line up across a pair */
.ph { display: flex; gap: 6px; align-items: baseline; padding: 0 4px; }
.ph span { font: 800 22px/1 var(--disp); color: var(--ac); }
.ph b { font: 800 16px/1.05 var(--disp); text-transform: uppercase; }
.pdraw { aspect-ratio: 6 / 5; margin: 6px 0 4px; }
.pdraw svg { display: block; width: 100%; height: 100%; }
.pset { font: 800 21px/1.1 var(--disp); margin: 0 4px 4px; display: flex; flex-wrap: wrap; column-gap: 8px; align-self: end; }
.pset span { white-space: nowrap; }
.pset span + span { margin-left: auto; color: var(--ac); }
.pcard small { padding: 0 4px; font-size: 12px; line-height: 1.3; }
.poster h3 { font-size: 16px; margin: 20px 4px 6px; }
.pmus { list-style: none; margin: 0; padding: 0 4px; }
.pmus li { display: flex; align-items: center; gap: 10px; padding: 7px 0; border-top: 1px solid var(--line); }
.pmus li:first-child { border-top: 0; }
.pmus i { width: 14px; height: 14px; border-radius: 4px; flex: none; }
.pmus b { flex: 1; font-weight: 600; }
```

  The swatches: add `.pmus` to the existing `.legend .l0…l4` background rules.

  If the 320 px check finds a stat figure spilling out of its box, shrink only the poster's stat figures until it fits. Ledger it as a ruling.
- [ ] **Step 8: Run.**
  - `node fiche.mjs` → `FICHE OK`.
  - `npm test` → 67/67.
  - `node smoke.mjs` → SMOKE, XSS, REDUCED MOTION, SMALL PHONE and MERGE IMPORT all OK.
- [ ] **Step 9: Commit** `js/logic.js js/app.js style.css tests/logic.test.js`, message "Session poster in Historique and on each session's page".

### Task 2: Exercices tab polish and cache bump

**Files:**
- Modify: `style.css`, `sw.js`
- Test: browser check `polish.mjs` in the scratchpad

**Interfaces:** none shared.

- [ ] **Step 1: Write the browser check** `polish.mjs`. It prints `POLISH OK` when:
  - **375 × 667, Exercices tab (Pectoraux):** in each row of two `.ccard`, the `.cpic` tops sit at the same offset from their card top, within 0.5 px;
  - **320 × 568:** between adjacent `#tabs` buttons, the gap between their label text boxes (measured with a Range on the text node) is at least 4 px;
  - **375 px:** the tab labels are still 11 px;
  - `sw.js` contains `'muscu-v7'`.
- [ ] **Step 2: Run.** `node polish.mjs` → FAIL. One catalogue row is offset by about 9 px, the Exercices / Historique labels are under 4 px apart, and there is no v7.
- [ ] **Step 3: Fix.**
  - `.ccard` gets `display: flex; flex-direction: column;` in place of `display: block`. The content then starts at the top instead of being centred.
  - Below 360 px wide, the tab labels drop to 10 px (`@media (max-width: 359px)`). If 10 px is not enough, use the smallest change that reaches 4 px and ledger it.
  - `sw.js`: `CACHE = 'muscu-v7'`.
- [ ] **Step 4: Run.**
  - `node polish.mjs` → `POLISH OK`.
  - `node catalog.mjs` → `CATALOG OK`.
  - `npm test` → 67/67.
- [ ] **Step 5: Commit** `style.css sw.js`, message "Catalogue drawings line up, tab labels breathe on small phones, cache v7".

## Final checks

- `npm test` → 67/67.
- With the 8765 server running:
  - `smoke.mjs` → all OK;
  - `catalog.mjs` → CATALOG OK;
  - `fiche.mjs` → FICHE OK;
  - `polish.mjs` → POLISH OK.
- Screenshots for the user, from the seed at 390 px with `deviceScaleFactor: 2`: Historique with the fiche, and B's page.
