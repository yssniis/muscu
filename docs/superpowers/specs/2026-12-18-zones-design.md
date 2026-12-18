# Zones travaillées, type et description de chaque exercice — design

**Why:** the user wants to know, for each exercise, which part of the muscle works ("pecs bas / milieu / haut ou toute la zone"), "écrite et dessinée", with "la description du muscle travaillé selon l'exercice et les muscles ciblés, si c'est un exo polyarticulaire ou isolation etc.". Every claim must be checked against sources online ("vérifie tes sources sur internet").

## Approaches

**What the user gets** (chosen by the user):
1. Written only. Not chosen.
2. **Written and drawn**: the zone written next to the muscle and coloured on a front/back body chart. **Chosen** ("Écrite et dessinée").

**How the chart shows a zone** (builder's call):
1. Redraw each zone as its own anatomical shape. Rejected: long, and the chart is stylised anyway.
2. **Cut the chart's existing muscle shapes with straight lines** (clip rectangles in the left-half coordinates, mirrored like the shapes). **Chosen**: it keeps today's look and stays light. The mockup sent to the user uses this.

**Zones in the Corps heat map** (sets counted per zone): not asked for, and it would split the weekly counts. Not in this delivery.

## What the user sees

### The exercise page

Tap an exercise anywhere (Exercices, Historique, a session). Under the big drawing comes a new card, in this order:

1. **Type:** a lime pill with a one-line meaning.
   - "Polyarticulaire": several joints move, several muscles work together.
   - "Isolation": one joint moves, one muscle is targeted.
   - "Gainage": the body holds still (plank, side plank, Pallof press…).
2. **Front and back charts,** side by side, labelled "Face" and "Dos":
   - main zones in lime;
   - helping muscles in dark green;
   - everything else grey.
   - The charts have an accessible label that says the same thing in words.
3. **"Muscles ciblés":** one row per muscle, with a colour swatch.
   - A main muscle shows its zone ("haut", "milieu", "bas"…) or "toute la zone".
   - A helping muscle says "aide", or its zone when it matters.
4. **Description:** 1 to 3 short sentences in simple French. They say what works and why (angle, grip, joint), with the anatomical name once in brackets ("faisceau claviculaire"). No medical or injury claims.
5. **"Sources :"** 1 or 2 short labels. Each opens its page in the browser.

Then comes the page as it is today: records, chart, default rest and recent sessions.

**Custom exercises** have no type, description or sources. Their charts and list show their muscles whole.

### Elsewhere

- **Fiche cards:** the muscle line shows the zone, as in "Pectoraux (haut)".
- **Exercices tab cards:** a small line under the name gives the zone of the category's muscle ("haut"). There is no line when the exercise works the whole muscle.

### A new muscle: Épaules (côté)

The sources put the side of the shoulder (deltoïde moyen) first in lateral raises and among the main movers of shoulder presses. The app has no such muscle today: "Élévations latérales" says "Épaules (avant)".

- "Épaules (côté)" becomes a muscle: the outer part of the shoulder shape on both the face and the dos charts.
- It shows everywhere muscles show:
  - the Corps heat map and its weekly count;
  - the fiche;
  - the Exercices tab categories;
  - the custom-exercise form;
  - the highlights on the drawings.
- Built-in exercises are reassigned where the sources say so. Past sessions follow automatically: muscles come from the exercise, not from the session.

## Zones (only where the sources show a real difference)

| Muscle | Zones |
|---|---|
| Pectoraux | haut (faisceau claviculaire), milieu (sternal), bas (partie abdominale) |
| Trapèzes | haut, milieu et bas |
| Triceps | longue portion, côté extérieur (vaste latéral et médial) |
| Biceps | brachial (curl marteau), otherwise whole unless the research finds agreement on the heads |
| Quadriceps | droit fémoral (milieu de la cuisse), vastes |
| Fessiers | grand fessier, moyen fessier |
| Mollets | jumeaux (jambe tendue), soléaire (genou plié) |
| Avant-bras | fléchisseurs (face interne), extenseurs (dessus) |
| Everything else | toute la zone: dorsaux, lombaires, abdominaux (the studies disagree on haut/bas), obliques, ischio-jambiers, adducteurs and the three shoulder muscles |

The research decides the final list. A zone appears only if at least two sources agree. Otherwise the muscle says "toute la zone", and the description says so when it is debated (abs).

## Data

- **Every built-in exercise gets:** type, main muscles with their zone, helping muscles (checked, corrected where the sources disagree), description and sources (label and URL).
- **Where it lives:** a new data module, keyed by exercise id. The exercise list itself stays as it is, apart from muscle corrections.
- **The full reference list:** `docs/exercices-sources.md`, per exercise: what is claimed and which sources back it (authors, year, title, link). The work can be checked.
- **Acceptable sources:**
  - peer-reviewed studies (EMG, muscle growth);
  - anatomy and exercise references (ExRx, ACE, NASM);
  - textbooks.
- **Not acceptable:** forum posts, influencer pages and AI summaries as the only source.

## Constraints

- Offline, except opening a source link. No new dependency, no build step.
- Simple French, and every technical word is explained once.
- Custom names are escaped.
- No horizontal scroll and nothing out of its box, from 320 to 440 px wide. The charts stay readable at 320 px.
- Colour is never the only cue: the list says in words what the chart colours.
- Nothing is sent online, and the user's data stays out of the repository.
- The cache is bumped.

## Out of scope

- How-to instructions for each exercise. The user did not ask for them; "description" is read as what works and why.
- Zones in the heat map.
- The fiche image and the AI analysis: waiting for the user's choice.

## Left to the builder

- The exact cut lines, colours and spacing.
- Code organisation.
- How the research is split (by muscle group is natural).
