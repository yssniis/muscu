# Sources : muscles, zones et type de chaque exercice

Ce fichier dit, pour chaque exercice de l'app, quels muscles travaillent, quelle partie du muscle (la zone), le type de mouvement, et les sources qui le montrent. C'est ce que l'app affiche sur la page de chaque exercice.

## Comment lire les tableaux

- **Type** : *Polyarticulaire*, plusieurs articulations bougent ; *Isolation*, une seule bouge ; *Gainage*, rien ne bouge, les muscles tiennent la position.
- **Principal** : les muscles qui font le travail. Entre parenthèses, la zone qui travaille le plus. Sans parenthèses : toute la zone.
- **Aide** : les muscles qui aident.
- **Sources** : les études ou le manuel qui le montrent (liste complète en bas, avec les liens).

## Règles suivies

- **Sources acceptées** : études publiées et lues sur PubMed, et le manuel d'anatomie OpenStax (Anatomy and Physiology 2e). Une source n'est citée qu'après lecture, au moins de son résumé. Pas de forum, pas de site d'influenceur.
- **ExRx n'est pas cité** : son site refuse la lecture automatique, donc il n'a pas pu être lu.
- **Zone** : une zone n'apparaît que si au moins deux sources montrent la différence. Sinon le muscle est « toute la zone ». Une zone qui découle du rôle du muscle (serrer la main = fléchisseurs de l'avant-bras ; écarter la cuisse = moyen fessier) peut citer le manuel.
- **Type** : on compte les articulations qui bougent à chaque répétition. Soulevé de terre roumain, jambes tendues, good morning, extensions lombaires, hip thrust, pont et kickbacks sont des isolations : seule la hanche bouge. Andersen 2021 classe ainsi le roumain et les extensions lombaires, Schoenfeld 2015 le soulevé jambes tendues ; la même règle vaut pour les autres. Soulevé de terre, sumo et rack pull : hanches et genoux bougent, donc polyarticulaires.
- **Pectoraux** : haut = faisceau claviculaire ; milieu et bas = faisceau sternal. Banc incliné (30 à 45°) → haut ; banc plat → milieu et bas (Rodríguez-Ridao 2020, Cabral 2022, Albarello 2022, Chaves 2020).
- **Banc décliné** : comme le banc plat, « milieu et bas », pas « bas » : Lauver 2016 ne trouve pas plus de bas des pectoraux au décliné qu'à plat.
- **Écartés et presses** : la zone suit la direction de la poussée, comme au développé (plat → milieu et bas ; incliné ou de bas en haut → haut). C'est une déduction à partir des études sur l'inclinaison du banc ; la description le dit (« comme au développé »).
- **Dips** : pas de zone de pectoraux, aucune étude ne la mesure.
- **Nouveau muscle « Épaules (côté) »** (deltoïde moyen) : les élévations latérales le visent en premier, les développés au-dessus de la tête le font beaucoup travailler (Campos 2020, Coratella 2020).
- **Trapèzes** : haut = shrugs, rowing menton, élévations latérales, rack pull, marche du fermier ; milieu et bas = rowings, oiseau, face pull, tractions (Ekstrom 2003, Lehman 2004, Youdas 2010). La zone « milieu et bas » réunit deux parties : la description dit laquelle l'étude a mesurée.
- **Quadriceps « vastes »** : quand la hanche et le genou bougent ensemble (squats, presses, fentes, soulevés), le droit fémoral grossit peu (Kubo 2019, Ema 2016, Kinoshita 2026). Au leg extension : tout le quadriceps.
- **Fessiers** : grand fessier quand la hanche s'étend, moyen fessier quand la cuisse s'écarte ou au gainage latéral (de Almeida Paz 2022, Ekstrom 2007).
- **Mollets** : soléaire au mollet assis (genou plié). Debout ou à la presse, jambes tendues : tout le mollet (Signorile 2002, Kinoshita 2023).
- **Avant-bras** : fléchisseurs quand il faut serrer (soulevés, shrugs, marche du fermier, curl poignets) ; brachio-radial dans les curls, où il aide à plier le coude (Kleiber 2015).
- **Curl marteau** : Kleiber 2015 ne trouve pas plus de brachio-radial en prise neutre qu'en prise classique ; c'est la prise paumes vers le bas qui change sa part. Le curl marteau garde le brachio-radial comme muscle principal, et la description le dit.
- **Triceps** : pas de zone. Maeo 2023 (les triceps grossissent plus bras au-dessus de la tête, la longue portion surtout) et Kholinne 2018 (la longue portion travaille le plus bras le long du corps) ne vont pas dans le même sens.
- **Abdominaux, obliques, dorsaux, lombaires, ischio-jambiers, adducteurs, épaules** : toute la zone. Pour les abdos, Clark 2003 ne trouve aucune différence haut/bas et Gomirato 2023 en voit une : le débat reste ouvert, la description le dit.

## Muscles corrigés

Ces exercices avaient des muscles différents avant cette vérification.

| `id` | exercice | avant (principal / aide) | après (principal / aide) |
|---|---|---|---|
| `pec_deck` | Pec deck (machine) | Pectoraux / — | Pectoraux / Épaules (avant) |
| `ohp` | Développé militaire | Épaules (avant) / Triceps, Trapèzes | Épaules (avant), Épaules (côté) / Triceps, Trapèzes |
| `db_shoulder_press` | Développé haltères assis | Épaules (avant) / Triceps | Épaules (avant), Épaules (côté) / Triceps |
| `lateral_raise` | Élévations latérales | Épaules (avant) / Épaules (arrière), Trapèzes | Épaules (côté) / Épaules (avant), Épaules (arrière), Trapèzes |
| `front_raise` | Élévations frontales | Épaules (avant) / — | Épaules (avant) / Pectoraux |
| `rear_delt_fly` | Oiseau (élévations arrière) | Épaules (arrière) / Trapèzes | Épaules (arrière) / Trapèzes, Épaules (côté) |
| `upright_row` | Rowing menton | Trapèzes, Épaules (avant) / Biceps | Épaules (côté), Trapèzes / Épaules (avant), Épaules (arrière), Biceps |
| `pullup` | Tractions | Dorsaux / Biceps, Épaules (arrière) | Dorsaux / Biceps, Épaules (arrière), Trapèzes |
| `chinup` | Tractions supination | Dorsaux, Biceps / — | Dorsaux, Biceps / Pectoraux |
| `barbell_row` | Rowing barre | Dorsaux / Épaules (arrière), Biceps, Lombaires, Trapèzes | Dorsaux, Trapèzes / Épaules (arrière), Biceps, Lombaires |
| `db_row` | Rowing haltère | Dorsaux / Épaules (arrière), Biceps | Dorsaux, Trapèzes / Épaules (arrière), Biceps |
| `seated_row` | Tirage horizontal (poulie) | Dorsaux / Épaules (arrière), Biceps, Trapèzes | Dorsaux, Trapèzes / Épaules (arrière), Biceps |
| `tbar_row` | Rowing T-bar | Dorsaux / Trapèzes, Biceps, Épaules (arrière) | Dorsaux, Trapèzes / Biceps, Épaules (arrière), Lombaires |
| `pullover` | Pull-over | Dorsaux / Pectoraux, Triceps | Dorsaux, Pectoraux / Triceps |
| `deadlift` | Soulevé de terre | Lombaires, Fessiers, Ischio-jambiers / Quadriceps, Trapèzes, Avant-bras, Dorsaux | Lombaires, Fessiers, Ischio-jambiers, Quadriceps / Trapèzes, Avant-bras, Dorsaux |
| `side_plank` | Gainage latéral (secondes) | Obliques / Abdominaux | Obliques / Abdominaux, Fessiers |
| `shoulder_press_machine` | Développé épaules (machine) | Épaules (avant) / Triceps | Épaules (avant), Épaules (côté) / Triceps |
| `smith_ohp` | Développé militaire à la Smith | Épaules (avant) / Triceps | Épaules (avant), Épaules (côté) / Triceps |
| `arnold_press` | Développé Arnold | Épaules (avant) / Triceps | Épaules (avant), Épaules (côté) / Triceps |
| `lateral_raise_machine` | Élévations latérales (machine) | Épaules (avant) / Épaules (arrière) | Épaules (côté) / Épaules (avant), Épaules (arrière), Trapèzes |
| `cable_lateral_raise` | Élévations latérales à la poulie | Épaules (avant) / Épaules (arrière) | Épaules (côté) / Épaules (avant), Épaules (arrière), Trapèzes |
| `reverse_pec_deck` | Oiseau à la machine (pec deck inversé) | Épaules (arrière) / Trapèzes | Épaules (arrière) / Trapèzes, Épaules (côté) |
| `cable_rear_delt` | Oiseau à la poulie | Épaules (arrière) / Trapèzes | Épaules (arrière) / Trapèzes, Épaules (côté) |
| `assisted_pullup` | Tractions assistées (machine) | Dorsaux / Biceps, Épaules (arrière) | Dorsaux / Biceps, Épaules (arrière), Trapèzes |
| `row_machine` | Rowing assis (machine) | Dorsaux / Épaules (arrière), Biceps, Trapèzes | Dorsaux, Trapèzes / Épaules (arrière), Biceps |
| `chest_supported_row` | Rowing poitrine appuyée | Dorsaux / Épaules (arrière), Biceps, Trapèzes | Dorsaux, Trapèzes / Épaules (arrière), Biceps |
| `inverted_row` | Rowing inversé | Dorsaux / Biceps, Épaules (arrière) | Dorsaux, Trapèzes / Biceps, Épaules (arrière) |
| `sumo_deadlift` | Soulevé de terre sumo | Fessiers, Quadriceps / Ischio-jambiers, Lombaires, Adducteurs, Trapèzes | Fessiers, Quadriceps, Lombaires / Ischio-jambiers, Adducteurs, Trapèzes |
| `farmer_walk` | Marche du fermier (secondes) | Avant-bras, Trapèzes / Abdominaux | Avant-bras, Trapèzes / Abdominaux, Obliques, Lombaires |
| `leg_press_horizontal` | Presse horizontale (machine) | Quadriceps, Fessiers / Ischio-jambiers | Quadriceps, Fessiers / Adducteurs, Ischio-jambiers |
| `side_bend` | Flexions latérales haltère | Obliques / — | Obliques / Lombaires |

## Pectoraux

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `bench` | Développé couché | Polyarticulaire | Pectoraux (milieu et bas) | Triceps, Épaules (avant) | Rodríguez-Ridao 2020, Cabral 2022 |
| `db_bench` | Développé couché haltères | Polyarticulaire | Pectoraux (milieu et bas) | Triceps, Épaules (avant) | Rodríguez-Ridao 2020, Cabral 2022 |
| `incline_bench` | Développé incliné barre | Polyarticulaire | Pectoraux (haut) | Épaules (avant), Triceps | Rodríguez-Ridao 2020, Chaves 2020 |
| `incline_db` | Développé incliné haltères | Polyarticulaire | Pectoraux (haut) | Épaules (avant), Triceps | Rodríguez-Ridao 2020, Cabral 2022 |
| `decline_bench` | Développé décliné | Polyarticulaire | Pectoraux (milieu et bas) | Triceps | Lauver 2016, Rodríguez-Ridao 2020 |
| `fly` | Écarté haltères | Isolation | Pectoraux (milieu et bas) | Épaules (avant) | Rodríguez-Ridao 2020, Solstad 2020 |
| `cable_fly` | Écarté poulie (vis-à-vis) | Isolation | Pectoraux (milieu et bas) | Épaules (avant) | Rodríguez-Ridao 2020, Solstad 2020 |
| `pec_deck` | Pec deck (machine) | Isolation | Pectoraux (milieu et bas) | Épaules (avant) | Rodríguez-Ridao 2020, Solstad 2020 |
| `pushup` | Pompes | Polyarticulaire | Pectoraux (milieu et bas) | Triceps, Épaules (avant), Abdominaux | Calatayud 2015, Rodríguez-Ridao 2020 |
| `chest_press_machine` | Presse pectorale (machine) | Polyarticulaire | Pectoraux (milieu et bas) | Triceps, Épaules (avant) | Rodríguez-Ridao 2020, Cabral 2022 |
| `incline_chest_press_machine` | Presse pectorale inclinée (machine) | Polyarticulaire | Pectoraux (haut) | Épaules (avant), Triceps | Rodríguez-Ridao 2020, Chaves 2020 |
| `hammer_wide_chest` | Presse pectorale large (Hammer Strength) | Polyarticulaire | Pectoraux (milieu et bas) | Épaules (avant), Triceps | Rodríguez-Ridao 2020, Cabral 2022 |
| `smith_bench` | Développé couché à la Smith | Polyarticulaire | Pectoraux (milieu et bas) | Triceps, Épaules (avant) | Rodríguez-Ridao 2020, Cabral 2022 |
| `smith_incline` | Développé incliné à la Smith | Polyarticulaire | Pectoraux (haut) | Épaules (avant), Triceps | Rodríguez-Ridao 2020, Chaves 2020 |
| `incline_fly` | Écarté incliné haltères | Isolation | Pectoraux (haut) | Épaules (avant) | Rodríguez-Ridao 2020, Chaves 2020 |
| `low_cable_fly` | Écarté poulie basse | Isolation | Pectoraux (haut) | Épaules (avant) | Rodríguez-Ridao 2020, Cabral 2022 |

## Épaules (avant)

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `ohp` | Développé militaire | Polyarticulaire | Épaules (avant), Épaules (côté) | Triceps, Trapèzes | Campos 2020 |
| `db_shoulder_press` | Développé haltères assis | Polyarticulaire | Épaules (avant), Épaules (côté) | Triceps | Campos 2020 |
| `front_raise` | Élévations frontales | Isolation | Épaules (avant) | Pectoraux | Coratella 2020 |
| `shoulder_press_machine` | Développé épaules (machine) | Polyarticulaire | Épaules (avant), Épaules (côté) | Triceps | Campos 2020 |
| `smith_ohp` | Développé militaire à la Smith | Polyarticulaire | Épaules (avant), Épaules (côté) | Triceps | Campos 2020 |
| `arnold_press` | Développé Arnold | Polyarticulaire | Épaules (avant), Épaules (côté) | Triceps | Campos 2020 |

## Épaules (côté)

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `lateral_raise` | Élévations latérales | Isolation | Épaules (côté) | Épaules (avant), Épaules (arrière), Trapèzes (haut) | Coratella 2020, Campos 2020 |
| `upright_row` | Rowing menton | Polyarticulaire | Épaules (côté), Trapèzes (haut) | Épaules (avant), Épaules (arrière), Biceps | McAllister 2013, Manuel OpenStax (épaule et bras) |
| `lateral_raise_machine` | Élévations latérales (machine) | Isolation | Épaules (côté) | Épaules (avant), Épaules (arrière), Trapèzes (haut) | Coratella 2020, Campos 2020 |
| `cable_lateral_raise` | Élévations latérales à la poulie | Isolation | Épaules (côté) | Épaules (avant), Épaules (arrière), Trapèzes (haut) | Coratella 2020, Campos 2020 |

## Épaules (arrière)

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `rear_delt_fly` | Oiseau (élévations arrière) | Isolation | Épaules (arrière) | Trapèzes (milieu et bas), Épaules (côté) | Franke 2015, Ekstrom 2003 |
| `face_pull` | Face pull | Polyarticulaire | Épaules (arrière) | Trapèzes (milieu et bas) | Ekstrom 2003, Manuel OpenStax (épaule et bras) |
| `reverse_pec_deck` | Oiseau à la machine (pec deck inversé) | Isolation | Épaules (arrière) | Trapèzes (milieu et bas), Épaules (côté) | Franke 2015, Ekstrom 2003 |
| `cable_rear_delt` | Oiseau à la poulie | Isolation | Épaules (arrière) | Trapèzes (milieu et bas), Épaules (côté) | Franke 2015, Ekstrom 2003 |

## Biceps

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `barbell_curl` | Curl barre | Isolation | Biceps | Avant-bras (brachio-radial) | Gentil 2015, Kleiber 2015 |
| `db_curl` | Curl haltères | Isolation | Biceps | Avant-bras (brachio-radial) | Oliveira 2009, Kleiber 2015 |
| `hammer_curl` | Curl marteau | Isolation | Biceps, Avant-bras (brachio-radial) | — | Kleiber 2015, Manuel OpenStax (épaule et bras) |
| `preacher_curl` | Curl pupitre | Isolation | Biceps | — | Oliveira 2009 |
| `ez_curl` | Curl barre EZ | Isolation | Biceps | Avant-bras (brachio-radial) | Kleiber 2015, Manuel OpenStax (épaule et bras) |
| `cable_curl` | Curl à la poulie | Isolation | Biceps | Avant-bras (brachio-radial) | Kleiber 2015, Manuel OpenStax (épaule et bras) |
| `preacher_curl_machine` | Curl pupitre (machine) | Isolation | Biceps | — | Oliveira 2009 |
| `incline_db_curl` | Curl incliné haltères | Isolation | Biceps | — | Oliveira 2009 |
| `concentration_curl` | Curl concentré | Isolation | Biceps | — | Manuel OpenStax (épaule et bras) |

## Triceps

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `dips` | Dips | Polyarticulaire | Triceps, Pectoraux | Épaules (avant) | McKenzie 2022 (dips), McKenzie 2022 (bancs) |
| `triceps_pushdown` | Extensions triceps poulie (barre) | Isolation | Triceps | — | Maeo 2023, Manuel OpenStax (épaule et bras) |
| `skull_crusher` | Barre au front | Isolation | Triceps | — | Kholinne 2018, Manuel OpenStax (épaule et bras) |
| `overhead_ext` | Extensions triceps nuque | Isolation | Triceps | — | Maeo 2023 |
| `close_grip_bench` | Développé couché prise serrée | Polyarticulaire | Triceps | Pectoraux, Épaules (avant) | Lehman 2005 |
| `dip_machine` | Dips assistés (machine) | Polyarticulaire | Triceps, Pectoraux | Épaules (avant) | McKenzie 2022 (dips) |
| `rope_pushdown` | Extensions triceps à la corde | Isolation | Triceps | — | Maeo 2023, Manuel OpenStax (épaule et bras) |
| `cable_overhead_ext` | Extensions triceps poulie au-dessus de la tête | Isolation | Triceps | — | Maeo 2023 |
| `triceps_machine` | Extensions triceps (machine) | Isolation | Triceps | — | Manuel OpenStax (épaule et bras) |
| `kickback` | Kickback triceps | Isolation | Triceps | — | Manuel OpenStax (épaule et bras) |
| `bench_dips` | Dips entre deux bancs | Polyarticulaire | Triceps | Pectoraux, Épaules (avant) | McKenzie 2022 (bancs) |

## Avant-bras

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `wrist_curl` | Curl poignets | Isolation | Avant-bras (fléchisseurs) | — | Manuel OpenStax (épaule et bras) |
| `reverse_curl` | Curl inversé | Isolation | Avant-bras (brachio-radial), Biceps | — | Kleiber 2015, Manuel OpenStax (épaule et bras) |
| `farmer_walk` | Marche du fermier (secondes) | Gainage | Avant-bras (fléchisseurs), Trapèzes (haut) | Abdominaux, Obliques, Lombaires | Ellestad 2024, Manuel OpenStax (épaule et bras) |

## Abdominaux

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `plank` | Gainage (secondes) | Gainage | Abdominaux | Obliques, Lombaires | Schoenfeld 2014 |
| `crunch` | Crunch | Isolation | Abdominaux | — | Gomirato 2023, Clark 2003 |
| `cable_crunch` | Crunch poulie | Isolation | Abdominaux | — | Manuel OpenStax (abdos) |
| `leg_raise` | Relevés de jambes | Isolation | Abdominaux | Obliques | Gomirato 2023, Clark 2003 |
| `ab_wheel` | Roue abdominale | Gainage | Abdominaux | Dorsaux, Obliques | Escamilla 2006 |
| `ab_crunch_machine` | Crunch (machine) | Isolation | Abdominaux | — | Manuel OpenStax (abdos) |
| `situp` | Relevé de buste (sit-up) | Isolation | Abdominaux | Obliques | Gomirato 2023, Escamilla 2006 |
| `hanging_leg_raise` | Relevés de jambes suspendu | Isolation | Abdominaux | Obliques | Escamilla 2006 |
| `captain_chair` | Relevés de genoux (chaise romaine) | Isolation | Abdominaux | Obliques | Escamilla 2006 |

## Obliques

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `side_plank` | Gainage latéral (secondes) | Gainage | Obliques | Abdominaux, Fessiers (moyen fessier) | Ekstrom 2007 |
| `russian_twist` | Rotations russes | Isolation | Obliques | Abdominaux | Manuel OpenStax (abdos) |
| `torso_rotation_machine` | Rotation du buste (machine) | Isolation | Obliques | Abdominaux | Manuel OpenStax (abdos) |
| `cable_woodchop` | Bûcheron à la poulie | Polyarticulaire | Obliques | Abdominaux | Manuel OpenStax (abdos) |
| `side_bend` | Flexions latérales haltère | Isolation | Obliques | Lombaires | Manuel OpenStax (abdos) |
| `pallof_press` | Pallof press | Gainage | Obliques, Abdominaux | — | Manuel OpenStax (abdos) |

## Trapèzes

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `shrug` | Shrugs | Isolation | Trapèzes (haut) | Avant-bras (fléchisseurs) | Ekstrom 2003, Manuel OpenStax (épaule et bras) |
| `db_shrug` | Shrugs haltères | Isolation | Trapèzes (haut) | Avant-bras (fléchisseurs) | Ekstrom 2003, Manuel OpenStax (épaule et bras) |

## Dorsaux

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `pullup` | Tractions | Polyarticulaire | Dorsaux | Biceps, Épaules (arrière), Trapèzes (milieu et bas) | Youdas 2010 |
| `chinup` | Tractions supination | Polyarticulaire | Dorsaux, Biceps | Pectoraux | Youdas 2010 |
| `lat_pulldown` | Tirage vertical (poulie) | Polyarticulaire | Dorsaux | Biceps, Épaules (arrière) | Lusk 2010, Lehman 2004 |
| `barbell_row` | Rowing barre | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Épaules (arrière), Biceps, Lombaires | Fenwick 2009, Lehman 2004 |
| `db_row` | Rowing haltère | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Épaules (arrière), Biceps | Lehman 2004, Manuel OpenStax (épaule et bras) |
| `seated_row` | Tirage horizontal (poulie) | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Épaules (arrière), Biceps | Lehman 2004 |
| `tbar_row` | Rowing T-bar | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Biceps, Épaules (arrière), Lombaires | Fenwick 2009, Lehman 2004 |
| `pullover` | Pull-over | Isolation | Dorsaux, Pectoraux | Triceps | Marchetti 2011 |
| `assisted_pullup` | Tractions assistées (machine) | Polyarticulaire | Dorsaux | Biceps, Épaules (arrière), Trapèzes (milieu et bas) | Youdas 2010 |
| `lat_pulldown_close` | Tirage vertical prise serrée | Polyarticulaire | Dorsaux | Biceps | Lusk 2010 |
| `lat_pulldown_machine` | Tirage vertical (machine) | Polyarticulaire | Dorsaux | Biceps, Épaules (arrière) | Lusk 2010, Lehman 2004 |
| `row_machine` | Rowing assis (machine) | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Épaules (arrière), Biceps | Lehman 2004 |
| `chest_supported_row` | Rowing poitrine appuyée | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Épaules (arrière), Biceps | Lehman 2004, Fenwick 2009 |
| `straight_arm_pulldown` | Pull-over à la poulie (bras tendus) | Isolation | Dorsaux | Triceps | Manuel OpenStax (épaule et bras) |
| `inverted_row` | Rowing inversé | Polyarticulaire | Dorsaux, Trapèzes (milieu et bas) | Biceps, Épaules (arrière) | Fenwick 2009 |

## Lombaires

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `deadlift` | Soulevé de terre | Polyarticulaire | Lombaires, Fessiers (grand fessier), Ischio-jambiers, Quadriceps (vastes) | Trapèzes, Avant-bras (fléchisseurs), Dorsaux | Martín-Fuentes 2020, Escamilla 2002 |
| `back_extension` | Extensions lombaires | Isolation | Lombaires | Fessiers (grand fessier), Ischio-jambiers | Andersen 2021 |
| `back_extension_machine` | Extensions lombaires (machine) | Isolation | Lombaires | Fessiers (grand fessier) | Andersen 2021 |
| `rack_pull` | Rack pull | Polyarticulaire | Lombaires, Trapèzes (haut) | Fessiers (grand fessier), Ischio-jambiers, Avant-bras (fléchisseurs) | Escamilla 2002, Martín-Fuentes 2020 |

## Fessiers

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `hip_thrust` | Hip thrust | Isolation | Fessiers (grand fessier) | Ischio-jambiers, Quadriceps (vastes) | Contreras 2015, Neto 2020 |
| `abductor_machine` | Abducteurs (machine) | Isolation | Fessiers (moyen fessier) | — | de Almeida Paz 2022, Manuel OpenStax (hanche et jambe) |
| `sumo_deadlift` | Soulevé de terre sumo | Polyarticulaire | Fessiers (grand fessier), Quadriceps (vastes), Lombaires | Ischio-jambiers, Adducteurs, Trapèzes | Escamilla 2002 |
| `glute_kickback_machine` | Kickback fessier (machine) | Isolation | Fessiers (grand fessier) | Ischio-jambiers | Manuel OpenStax (hanche et jambe) |
| `cable_kickback` | Kickback fessier à la poulie | Isolation | Fessiers (grand fessier) | Ischio-jambiers | Manuel OpenStax (hanche et jambe) |
| `hip_thrust_machine` | Hip thrust (machine) | Isolation | Fessiers (grand fessier) | Ischio-jambiers | Contreras 2015 |
| `glute_bridge` | Pont fessier | Isolation | Fessiers (grand fessier) | Ischio-jambiers | Manuel OpenStax (hanche et jambe) |

## Quadriceps

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `squat` | Squat | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Adducteurs, Ischio-jambiers, Lombaires | Kubo 2019, Ema 2016 |
| `front_squat` | Squat avant | Polyarticulaire | Quadriceps (vastes) | Fessiers (grand fessier), Abdominaux | Kubo 2019, Ema 2016 |
| `leg_press` | Presse à cuisses inclinée (machine) | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Adducteurs, Ischio-jambiers | Kinoshita 2026, Ema 2016 |
| `hack_squat` | Hack squat (machine) | Polyarticulaire | Quadriceps (vastes) | Fessiers (grand fessier) | Kubo 2019, Ema 2016 |
| `lunge` | Fentes | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Ischio-jambiers, Adducteurs | Neto 2020, Ekstrom 2007 |
| `bulgarian_split` | Fentes bulgares | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Ischio-jambiers, Adducteurs | Neto 2020 |
| `leg_extension` | Leg extension (machine) | Isolation | Quadriceps | — | Kinoshita 2026, Ema 2016 |
| `smith_squat` | Squat à la Smith | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Ischio-jambiers | Kubo 2019, Ema 2016 |
| `goblet_squat` | Goblet squat | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Adducteurs | Kubo 2019 |
| `pendulum_squat` | Pendulum squat (machine) | Polyarticulaire | Quadriceps (vastes) | Fessiers (grand fessier) | Kubo 2019, Ema 2016 |
| `leg_press_horizontal` | Presse horizontale (machine) | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Adducteurs, Ischio-jambiers | Kinoshita 2026, Ema 2016 |
| `step_up` | Montées sur banc (step-up) | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Ischio-jambiers | Neto 2020, Ekstrom 2007 |
| `walking_lunge` | Fentes marchées | Polyarticulaire | Quadriceps (vastes), Fessiers (grand fessier) | Ischio-jambiers, Adducteurs | Neto 2020 |

## Ischio-jambiers

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `rdl` | Soulevé de terre roumain | Isolation | Ischio-jambiers, Fessiers (grand fessier) | Lombaires, Avant-bras (fléchisseurs) | McAllister 2014, Andersen 2021 |
| `stiff_leg_dl` | Soulevé de terre jambes tendues | Isolation | Ischio-jambiers | Fessiers, Lombaires | Schoenfeld 2015, Martín-Fuentes 2020 |
| `leg_curl` | Leg curl allongé (machine) | Isolation | Ischio-jambiers | Mollets | Schoenfeld 2015, Maeo 2021 |
| `good_morning` | Good morning | Isolation | Ischio-jambiers, Lombaires | Fessiers (grand fessier) | McAllister 2014, Manuel OpenStax (hanche et jambe) |
| `seated_leg_curl` | Leg curl assis (machine) | Isolation | Ischio-jambiers | Mollets | Maeo 2021 |

## Adducteurs

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `adductor_machine` | Adducteurs (machine) | Isolation | Adducteurs | — | Manuel OpenStax (hanche et jambe) |

## Mollets

| `id` | exercice | type | principal (zone) | aide | sources |
|---|---|---|---|---|---|
| `standing_calf` | Mollets debout (machine) | Isolation | Mollets | — | Kinoshita 2023, Signorile 2002 |
| `seated_calf` | Mollets assis (machine) | Isolation | Mollets (soléaire) | — | Signorile 2002, Kinoshita 2023 |
| `calf_press` | Mollets à la presse | Isolation | Mollets | — | Kinoshita 2023, Signorile 2002 |

## Références

- **Rodríguez-Ridao 2020** — Rodríguez-Ridao D, et al. Effect of Five Bench Inclinations on the Electromyographic Activity of the Pectoralis Major, Anterior Deltoid, and Triceps Brachii during the Bench Press Exercise. Int J Environ Res Public Health, 2020. <https://pubmed.ncbi.nlm.nih.gov/33049982/>
  Ce qu'elle montre : Banc à 30° : le haut des pectoraux travaille le plus. Banc plat : le milieu et le bas travaillent le plus. Au-delà de 45° : plus d'épaule avant, moins de pectoraux.
- **Lauver 2016** — Lauver JD, et al. Influence of bench angle on upper extremity muscular activation during bench press exercise. Eur J Sport Sci, 2016. <https://pubmed.ncbi.nlm.nih.gov/25799093/>
  Ce qu'elle montre : Le banc décliné (−15°) ne fait pas plus travailler le bas des pectoraux que le banc plat ; le haut travaille plus à 30 et 45°.
- **Cabral 2022** — Cabral HV, et al. Non-uniform excitation of the pectoralis major muscle during flat and inclined bench press exercises. Scand J Med Sci Sports, 2022. <https://pubmed.ncbi.nlm.nih.gov/34644424/>
  Ce qu'elle montre : Banc plat : surtout la partie sternale (milieu et bas). Banc incliné à 45° : surtout la partie claviculaire (haut).
- **Chaves 2020** — Chaves SFN, et al. Effects of Horizontal and Incline Bench Press on Neuromuscular Adaptations in Untrained Young Men. Int J Exerc Sci, 2020. <https://pubmed.ncbi.nlm.nih.gov/32922646/>
  Ce qu'elle montre : L'entraînement au développé incliné épaissit le plus le haut des pectoraux.
- **Solstad 2020** — Solstad TE, et al. A Comparison of Muscle Activation between Barbell Bench Press and Dumbbell Flyes in Resistance-Trained Males. J Sports Sci Med, 2020. <https://pubmed.ncbi.nlm.nih.gov/33239937/>
  Ce qu'elle montre : Le développé couché active plus les pectoraux, l'épaule avant et les triceps que l'écarté haltères.
- **Calatayud 2015** — Calatayud J, et al. Bench press and push-up at comparable levels of muscle activity results in similar strength gains. J Strength Cond Res, 2015. <https://pubmed.ncbi.nlm.nih.gov/24983847/>
  Ce qu'elle montre : Des pompes avec élastique, aussi dures que le développé couché, activent les muscles autant et font gagner autant de force.
- **McKenzie 2022 (dips)** — McKenzie A, et al. Fatigue Increases Muscle Activations but Does Not Change Maximal Joint Angles during the Bar Dip. Int J Environ Res Public Health, 2022. <https://pubmed.ncbi.nlm.nih.gov/36361276/>
  Ce qu'elle montre : Aux dips (barres), les pectoraux et les triceps sont les moteurs principaux.
- **McKenzie 2022 (bancs)** — McKenzie A, et al. Bench, Bar, and Ring Dips: Do Kinematics and Muscle Activity Differ? Int J Environ Res Public Health, 2022. <https://pubmed.ncbi.nlm.nih.gov/36293792/>
  Ce qu'elle montre : Les dips entre deux bancs font surtout travailler les triceps ; les dips aux barres activent plus les muscles.
- **Lehman 2005** — Lehman GJ. The influence of grip width and forearm pronation/supination on upper-body myoelectric activity during the flat bench press. J Strength Cond Res, 2005. <https://pubmed.ncbi.nlm.nih.gov/16095407/>
  Ce qu'elle montre : Mains serrées : plus de triceps, moins de partie sternale des pectoraux.
- **Campos 2020** — Campos YAC, et al. Different Shoulder Exercises Affect the Activation of Deltoid Portions in Resistance-Trained Individuals. J Hum Kinet, 2020. <https://pubmed.ncbi.nlm.nih.gov/33312291/>
  Ce qu'elle montre : Le développé au-dessus de la tête active le plus l'avant de l'épaule ; les élévations latérales et le développé activent le plus le côté.
- **Coratella 2020** — Coratella G, et al. An Electromyographic Analysis of Lateral Raise Variations and Frontal Raise in Competitive Bodybuilders. Int J Environ Res Public Health, 2020. <https://pubmed.ncbi.nlm.nih.gov/32824894/>
  Ce qu'elle montre : Élévations latérales : le côté de l'épaule travaille le plus (bras neutre) ; bras tourné vers l'intérieur, plus d'arrière d'épaule et de haut des trapèzes. Élévations frontales : surtout l'avant de l'épaule et les pectoraux.
- **McAllister 2013** — McAllister MJ, et al. Effect of grip width on electromyographic activity during the upright row. J Strength Cond Res, 2013. <https://pubmed.ncbi.nlm.nih.gov/22362088/>
  Ce qu'elle montre : Rowing menton : les trois parties de l'épaule, le haut et le milieu des trapèzes et les biceps travaillent ; mains écartées, plus d'épaules et de trapèzes, moins de biceps.
- **Ekstrom 2003** — Ekstrom RA, et al. Surface electromyographic analysis of exercises for the trapezius and serratus anterior muscles. J Orthop Sports Phys Ther, 2003. <https://pubmed.ncbi.nlm.nih.gov/12774999/>
  Ce qu'elle montre : Les shrugs activent le plus le haut des trapèzes ; tirer les bras en arrière en les tournant vers l'extérieur active le plus le milieu.
- **Franke 2015** — Franke RdA, et al. Analysis of anterior, middle and posterior deltoid activation during single and multijoint exercises. J Sports Med Phys Fitness, 2015. <https://pubmed.ncbi.nlm.nih.gov/24947920/>
  Ce qu'elle montre : L'oiseau à la machine active plus l'arrière de l'épaule que le rowing assis ou le tirage.
- **Gentil 2015** — Gentil P, et al. Single vs. Multi-Joint Resistance Exercises: Effects on Muscle Strength and Hypertrophy. Asian J Sports Med, 2015. <https://pubmed.ncbi.nlm.nih.gov/26446291/>
  Ce qu'elle montre : Le curl (une seule articulation) et le tirage vertical (plusieurs articulations) font progresser les biceps.
- **Youdas 2010** — Youdas JW, et al. Surface electromyographic activation patterns and elbow joint motion during a pull-up, chin-up, or perfect-pullup rotational exercise. J Strength Cond Res, 2010. <https://pubmed.ncbi.nlm.nih.gov/21068680/>
  Ce qu'elle montre : Tractions : les dorsaux travaillent le plus ; en supination, plus de pectoraux et de biceps ; en pronation, plus de bas des trapèzes.
- **Lehman 2004** — Lehman GJ, et al. Variations in muscle activation levels during traditional latissimus dorsi weight training exercises: An experimental study. Dyn Med, 2004. <https://pubmed.ncbi.nlm.nih.gov/15228624/>
  Ce qu'elle montre : Le rowing assis active plus le milieu des trapèzes et les rhomboïdes que le tirage vertical ; le tirage prise large et le rowing assis font le plus travailler les dorsaux par rapport aux biceps.
- **Lusk 2010** — Lusk SJ, et al. Grip width and forearm orientation effects on muscle activity during the lat pull-down. J Strength Cond Res, 2010. <https://pubmed.ncbi.nlm.nih.gov/20543740/>
  Ce qu'elle montre : Tirage vertical : paumes vers l'avant, plus de dorsaux que paumes vers soi ; l'écart des mains ne change rien.
- **Marchetti 2011** — Marchetti PH, Uchida MC. Effects of the pullover exercise on the pectoralis major and latissimus dorsi muscles as evaluated by EMG. J Appl Biomech, 2011. <https://pubmed.ncbi.nlm.nih.gov/21975179/>
  Ce qu'elle montre : Le pull-over fait plus travailler les pectoraux que les dorsaux.
- **Fenwick 2009** — Fenwick CM, et al. Comparison of different rowing exercises: trunk muscle activation and lumbar spine motion, load, and stiffness. J Strength Cond Res, 2009. <https://pubmed.ncbi.nlm.nih.gov/19620925/>
  Ce qu'elle montre : Le rowing inversé active beaucoup les dorsaux et le haut du dos en chargeant peu la colonne ; le rowing barre penché fait travailler tout le dos et charge le plus la colonne.
- **Martín-Fuentes 2020** — Martín-Fuentes I, et al. Electromyographic activity in deadlift exercise and its variants. A systematic review. PLoS One, 2020. <https://pubmed.ncbi.nlm.nih.gov/32107499/>
  Ce qu'elle montre : Soulevé de terre : les lombaires et les quadriceps travaillent plus que le grand fessier et les ischio-jambiers ; au roumain, les ischio-jambiers plus que les lombaires.
- **Escamilla 2002** — Escamilla RF, et al. An electromyographic analysis of sumo and conventional style deadlifts. Med Sci Sports Exerc, 2002. <https://pubmed.ncbi.nlm.nih.gov/11932579/>
  Ce qu'elle montre : Le sumo fait plus travailler les vastes que le soulevé classique ; les lombaires autant. Le haut des trapèzes et les ischio-jambiers travaillent le plus en fin de mouvement.
- **McAllister 2014** — McAllister MJ, et al. Muscle activation during various hamstring exercises. J Strength Cond Res, 2014. <https://pubmed.ncbi.nlm.nih.gov/24149748/>
  Ce qu'elle montre : Le soulevé de terre roumain active plus les ischio-jambiers que le good morning ou le leg curl.
- **Andersen 2021** — Andersen V, et al. Comparison of Muscle Activity in Three Single-Joint, Hip Extension Exercises in Resistance-Trained Women. J Sports Sci Med, 2021. <https://pubmed.ncbi.nlm.nih.gov/33948095/>
  Ce qu'elle montre : Roumain, extensions au banc et extensions à la machine : les lombaires travaillent autant ; la machine fait moins travailler le grand fessier et les ischio-jambiers.
- **Schoenfeld 2015** — Schoenfeld BJ, et al. Regional differences in muscle activation during hamstrings exercise. J Strength Cond Res, 2015. <https://pubmed.ncbi.nlm.nih.gov/24978835/>
  Ce qu'elle montre : Le leg curl allongé fait plus travailler le bas des ischio-jambiers que le soulevé de terre jambes tendues.
- **Oliveira 2009** — Oliveira LF, et al. Effect of the shoulder position on the biceps brachii emg in different dumbbell curls. J Sports Sci Med, 2009. <https://pubmed.ncbi.nlm.nih.gov/24150552/>
  Ce qu'elle montre : Curl incliné et curl debout activent les biceps de façon proche sur toute la montée ; le curl pupitre seulement au début.
- **Kleiber 2015** — Kleiber T, et al. Muscular coordination of biceps brachii and brachioradialis in elbow flexion with respect to hand position. Front Physiol, 2015. <https://pubmed.ncbi.nlm.nih.gov/26300781/>
  Ce qu'elle montre : Le brachio-radial aide à plier le coude ; sa part change seulement paumes vers le bas, pas en prise neutre.
- **Maeo 2023** — Maeo S, et al. Triceps brachii hypertrophy is substantially greater after elbow extension training performed in the overhead versus neutral arm position. Eur J Sport Sci, 2023. <https://pubmed.ncbi.nlm.nih.gov/35819335/>
  Ce qu'elle montre : Bras au-dessus de la tête, les triceps grossissent plus que bras le long du corps, la longue portion surtout.
- **Kholinne 2018** — Kholinne E, et al. The different role of each head of the triceps brachii muscle in elbow extension. Acta Orthop Traumatol Turc, 2018. <https://pubmed.ncbi.nlm.nih.gov/29503079/>
  Ce qu'elle montre : Les trois parties du triceps n'ont pas le même rôle : il change avec la position du bras.
- **Kubo 2019** — Kubo K, et al. Effects of squat training with different depths on lower limb muscle volumes. Eur J Appl Physiol, 2019. <https://pubmed.ncbi.nlm.nih.gov/31230110/>
  Ce qu'elle montre : Le squat fait grossir les vastes, les adducteurs et le grand fessier, pas le droit fémoral ni les ischio-jambiers.
- **Ema 2016** — Ema R, et al. Unique activation of the quadriceps femoris during single- and multi-joint exercises. Eur J Appl Physiol, 2016. <https://pubmed.ncbi.nlm.nih.gov/27032805/>
  Ce qu'elle montre : Le droit fémoral travaille plus au leg extension qu'à la presse ; les vastes autant.
- **Kinoshita 2026** — Kinoshita M, et al. Hypertrophic Effects of Single- versus Multi-Joint Exercise: A Direct Comparison between Knee Extension and Leg Press. Med Sci Sports Exerc, 2026. <https://pubmed.ncbi.nlm.nih.gov/41630124/>
  Ce qu'elle montre : Le leg extension fait grossir le droit fémoral (+13 %), la presse presque pas (+1 %) ; les vastes autant ; la presse fait aussi grossir le grand fessier et les adducteurs.
- **Maeo 2021** — Maeo S, et al. Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths. Med Sci Sports Exerc, 2021. <https://pubmed.ncbi.nlm.nih.gov/33009197/>
  Ce qu'elle montre : Le leg curl assis fait plus grossir les ischio-jambiers que le leg curl allongé.
- **Contreras 2015** — Contreras B, et al. A Comparison of Gluteus Maximus, Biceps Femoris, and Vastus Lateralis Electromyographic Activity in the Back Squat and Barbell Hip Thrust Exercises. J Appl Biomech, 2015. <https://pubmed.ncbi.nlm.nih.gov/26214739/>
  Ce qu'elle montre : Le hip thrust active plus le grand fessier (haut et bas) et les ischio-jambiers que le squat.
- **Neto 2020** — Neto WK, et al. Gluteus Maximus Activation during Common Strength and Hypertrophy Exercises: A Systematic Review. J Sports Sci Med, 2020. <https://pubmed.ncbi.nlm.nih.gov/32132843/>
  Ce qu'elle montre : Step-up, hip thrust, soulevés de terre, fentes et squats activent très fortement le grand fessier.
- **de Almeida Paz 2022** — de Almeida Paz I, et al. Hip abduction machine is better than free weights to target the gluteus medius while minimizing tensor fascia latae activation. J Bodyw Mov Ther, 2022. <https://pubmed.ncbi.nlm.nih.gov/35500965/>
  Ce qu'elle montre : La machine à abducteurs fait travailler le moyen fessier autant que les exercices au sol, avec moins de tenseur du fascia lata.
- **Kinoshita 2023** — Kinoshita M, et al. Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training. Front Physiol, 2023. <https://pubmed.ncbi.nlm.nih.gov/38156065/>
  Ce qu'elle montre : Debout, les jumeaux grossissent ; assis, presque pas. Le soléaire grossit autant dans les deux.
- **Signorile 2002** — Signorile JF, et al. Selective recruitment of the triceps surae muscles with changes in knee angle. J Strength Cond Res, 2002. <https://pubmed.ncbi.nlm.nih.gov/12173959/>
  Ce qu'elle montre : Genou plié à 90°, c'est le soléaire qui travaille ; jambe tendue, les jumeaux travaillent plus.
- **Escamilla 2006** — Escamilla RF, et al. Electromyographic analysis of traditional and nontraditional abdominal exercises: implications for rehabilitation and training. Phys Ther, 2006. <https://pubmed.ncbi.nlm.nih.gov/16649890/>
  Ce qu'elle montre : La roue, les relevés de genoux suspendu et le crunch inversé activent le plus les abdos et les obliques ; les muscles qui plient la hanche aussi.
- **Clark 2003** — Clark KM, et al. Electromyographic comparison of the upper and lower rectus abdominis during abdominal exercises. J Strength Cond Res, 2003. <https://pubmed.ncbi.nlm.nih.gov/12930172/>
  Ce qu'elle montre : Aucune différence entre le haut et le bas des abdos, dans six exercices.
- **Gomirato 2023** — Gomirato AP, Grenier SG. Diagnostic Ultrasound Shows Preferential Activation of Rectus Abdominis Segments with Exercises Targeting Upper Versus Lower Segments. Int J Exerc Sci, 2023. <https://pubmed.ncbi.nlm.nih.gov/38288259/>
  Ce qu'elle montre : Le crunch et le sit-up font plus travailler les abdos que le relevé de jambes ; le haut ou le bas des abdos reste débattu.
- **Ellestad 2024** — Ellestad SH, et al. The Quantification of Muscle Activation During the Loaded Carry Movement Pattern. Int J Exerc Sci, 2024. <https://pubmed.ncbi.nlm.nih.gov/38665162/>
  Ce qu'elle montre : Marcher avec les charges fait plus travailler les abdos, les obliques et les lombaires que rester immobile.
- **Ekstrom 2007** — Ekstrom RA, et al. Electromyographic analysis of core trunk, hip, and thigh muscles during 9 rehabilitation exercises. J Orthop Sports Phys Ther, 2007. <https://pubmed.ncbi.nlm.nih.gov/18560185/>
  Ce qu'elle montre : Le gainage latéral fait travailler le moyen fessier et les obliques ; fentes et step-up font travailler le vaste interne.
- **Schoenfeld 2014** — Schoenfeld BJ, et al. An electromyographic comparison of a modified version of the plank with a long lever and posterior tilt versus the traditional plank exercise. Sports Biomech, 2014. <https://pubmed.ncbi.nlm.nih.gov/25325773/>
  Ce qu'elle montre : La planche fait travailler les abdos et les obliques ; coudes plus loin et bassin basculé, encore plus.
- **Manuel OpenStax (épaule et bras)** — OpenStax. Anatomy and Physiology 2e, 11.5 Muscles of the Pectoral Girdle and Upper Limbs. OpenStax (Rice University). <https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs>
  Ce qu'elle montre : Rôle de chaque muscle : les trapèzes lèvent les épaules et serrent les omoplates, le grand dorsal ramène le bras, les biceps et le brachio-radial plient le coude, les triceps le tendent, les fléchisseurs plient le poignet et serrent la main.
- **Manuel OpenStax (abdos)** — OpenStax. Anatomy and Physiology 2e, 11.4 Axial Muscles of the Abdominal Wall and Thorax. OpenStax (Rice University). <https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax>
  Ce qu'elle montre : Le grand droit plie le tronc ; les obliques le tournent et le penchent sur le côté ; le carré des lombes penche le tronc sur le côté.
- **Manuel OpenStax (hanche et jambe)** — OpenStax. Anatomy and Physiology 2e, 11.6 Appendicular Muscles of the Pelvic Girdle and Lower Limbs. OpenStax (Rice University). <https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs>
  Ce qu'elle montre : Le grand fessier tire la cuisse en arrière, le moyen fessier l'écarte, les adducteurs la ramènent ; les ischio-jambiers plient le genou ; le droit fémoral croise aussi la hanche.

Lu aussi, et cité seulement ici : **Albarello 2022** — Albarello JCDS, et al. Non-uniform excitation of pectoralis major induced by changes in bench press inclination leads to uneven variations in the cross-sectional area measured by panoramic ultrasonography. J Electromyogr Kinesiol, 2022. <https://pubmed.ncbi.nlm.nih.gov/36334406/> Ce qu'elle montre : banc incliné, la partie claviculaire (haut) travaille et gonfle plus ; banc plat, la partie sternale.
