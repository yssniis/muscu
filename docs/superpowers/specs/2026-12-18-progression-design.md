# Progression on the fiche and suggested weight — short design

**Why:** the user picked two of the proposed ideas ("Vas-y go fait ça"). They want to see at a glance whether they progressed, and the app should tell them what weight to put next time.

## Approaches

**Progression:**
1. **A badge on each fiche card, against the last time the exercise was done.** **Chosen**, as described to the user: "+2,5 kg" or "+1 rep" compared with the last time you did the exercise.
2. Compare with the previous session that has the same name. Rejected: an exercise can sit in several sessions, and the user asked about the exercise.

**Suggested weight:**
1. **Double progression on the session's objective, with the advised weight filled in.** **Chosen.** The app already shows "objectif 3×8–12", and this is the usual way to use such a range.
2. Add weight as soon as every set reaches the bottom of the range. Rejected: the range would mean nothing and the load would climb too fast.
3. Show the advice without touching the filled-in sets. Rejected: the user would retype every set, when the point is that the app "tells what to put".

## Progression badge (fiche in Historique and on each session's page)

- It compares a card with the most recent **earlier** finished session that has the same exercise. Only validated sets count.
- When the top weight changed, the badge shows the difference: "+2,5 kg" or "−2,5 kg".
- When the top weight is the same, it shows the difference in the best reps at that weight: "+1 rep", "+2 reps" or "−1 rep". An exercise counted in seconds (its name says "secondes") shows "+10 s".
- When nothing changed, the badge says "Pareil". The first time, it says "Nouveau".
- A gain gets a lime pill; anything else a grey one.
- Screen readers also hear "par rapport à la dernière fois".
- The badge sits on its own line under the sets line, so the cards of a pair still line up.

## Advice during a session (under "Dernière fois …")

- **First time:** no advice. The line already says "Première fois".
- **Bodyweight** (every weight was 0): "Conseil : vise 1 rep de plus", or "5 s de plus" for an exercise in seconds.
- **Objective reached** means two things last time:
  - every validated set reached the top of the range (the objective's Reps max, or 12 for an exercise added without an objective);
  - there were at least as many sets as the objective asks.

  The advice is then "Conseil : monte de 2,5 kg" (the exercise's step). The new sets are filled in with last time's weight plus the step, and with the bottom of the range (Reps min, or 8).
- **Otherwise:** "Conseil : même poids, vise 1 rep de plus", or "5 s de plus" for an exercise in seconds. The sets are filled in with last time's numbers, as today.

## Weight step by equipment

- **Dumbbells, 2 kg:**
  - every name with "haltère";
  - Élévations latérales and frontales, Oiseau, Curl marteau, Extensions triceps nuque, Pull-over, Développé Arnold, Curl concentré, Kickback triceps, Goblet squat, Marche du fermier, Fentes (all three) and Montées sur banc;
  - Rowing poitrine appuyée.
- **Machines and pulleys, 5 kg:**
  - every name with "machine", "poulie", "presse" or "Hammer";
  - Face pull, Tirage vertical prise serrée, Extensions triceps à la corde and Pallof press.
- **Everything else, 2,5 kg:** bars, Smith, and custom exercises without those words.
- **Assisted machines** (Tractions assistées, Dips assistés: any name with "assist"): the weight is the help, so it works the other way.
  - On the badge, less help is the gain: a lime "−5 kg".
  - Once the objective is reached, the advice is "Conseil : baisse l'aide de 5 kg". The sets are filled in 5 kg lower, never below 0.
  - The hardest set is the one with the least help.

## Constraints

- Offline, with no new dependency.
- Names are escaped.
- No horizontal scroll and no text out of its box, from 320 to 440 px wide.
- Nothing is sent online, and the user's data stays out of the repository.
- The cache is bumped to `muscu-v9`.

## Left to the builder

- Code organisation.
- Exact spacing and pill styling.
