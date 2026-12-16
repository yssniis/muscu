# Fiche de séance — short design

**Why:** after each session the user wants an illustrated summary like the AI infographic they sent ("SÉANCE PEC / TRICEPS / ÉPAULES"), in Historique, in place of "Volume par semaine". The mockup was approved as is ("C'est parfait").

## Approaches

1. **Image made by an image AI after each session.** Needs a network connection and costs money. The numbers can come out wrong and the look changes every time. Rejected.
2. **Fiche drawn by the app from the session data, with the app's own body map and exercise drawings.** Works offline, costs nothing, the numbers are exact and it looks like the rest of the app. **Chosen** ("Ça me va").
3. **A text summary.** Rejected: it is not the illustration the user asked for.

A written analysis by Claude (API) was discussed and **set aside by the user for now** ("mets ça de côté"). It is not in this delivery. The Réglages sentence "rien n'est envoyé en ligne" stays true and stays as it is.

## What the user sees (as in the approved mockup)

**Historique**, from top to bottom:
1. The "Séances par semaine" chart.
2. The fiche of the latest session.
3. The "Séances" list.
4. "Par exercice".

There is no fiche when there are no sessions.

**The fiche** is one rounded card (`--card`) holding:
- **Header**
  - The session name, big (display face, 40px, uppercase, long words break).
  - "Dernière séance · <date>".
- **Stats:** Séries / Durée / Volume.
- **Records:** "🏆 Records : <exercise names>" when the session beat earlier sessions (`records()`). Nothing when it didn't.
- **Body map**
  - Front and back side by side, labelled "Face" / "Dos".
  - Muscles take the Corps colours, counted from this session's sets only: primary 1 per set, secondary 0.5.
  - Legend: "moins de 4 séries / 4–9 / 10–14 / 15 et +".
  - Tapping a muscle here does nothing.
- **Exercise cards:** one card per exercise of the session, in session order, two per row. Each card has:
  - the number in lime and the name;
  - the drawing, animated, with the worked muscles highlighted. It is still when reduced motion is on, and the space stays empty for custom exercises;
  - "4 × 8" on the left and the weight in lime on the right. A range shows when reps or weights vary ("3 × 6–8", "30–32,5 kg"). "PDC" shows when every weight is 0;
  - the primary muscles in small text.
  - The drawings of a pair line up, whatever the length of the names.
- **"Muscles principaux ciblés":** each primary muscle with its colour swatch and "N série(s)" (its primary sets), the most worked first.

**Session detail** (tap a session in the list):
1. Back link.
2. That session's fiche. The name is the page title, and the line shows the date without "Dernière séance".
3. "Détail des séries", with the existing editable sets.
4. The delete button.

Editing a past set updates the fiche above it.

## Also in this delivery (approved with the mockup)

- **Exercices tab:** in a row where one name wraps to two lines, both drawings start at the same height.
- **320 px wide screens:** the tab labels "Exercices" and "Historique" no longer touch.
- **Cache:** bumped to `muscu-v7` so phones get the new version.

## Constraints

- Offline, with no new dependency and no build step.
- Validated sets only.
- Every name typed by the user or read from a backup is escaped.
- No horizontal scroll and no text spilling out of its box, from 320 to 430 px wide, even for a 12 345 kg session.
- Nothing is sent online. The user's workout data stays out of the repository.

## Left to the builder

- Code organisation.
- Exact spacing.
- How the stats fit on small screens.
