# Muscu — app web perso de musculation (design)

Date : 2026-12-15

## Pourquoi

Une app pour une seule personne, utilisée sur iPhone à la salle. Elle est
ajoutée à l'écran d'accueil depuis Safari et s'ouvre en plein écran comme une
vraie app. Elle sert à noter chaque série, suivre ses séances et sa
progression, voir quels muscles sont en retard, et suivre son poids et son IMC.

## Objectifs

1. **Suivi des exercices** : chaque série (exercice, poids, répétitions) est
   notée. Pour chaque exercice, l'app affiche ce qui a été fait la dernière fois.
2. **Statistiques** : un résumé à la fin de chaque séance, l'historique, la
   progression par exercice et des stats globales.
3. **Séances personnalisées** : on crée, modifie et supprime ses propres
   modèles de séance.
4. **Programmes tout faits** : Push/Pull/Legs, Haut/Bas et Full body, que l'on
   peut modifier.
5. **Chrono de repos** : il démarre tout seul après chaque série et se règle
   pendant la séance.
6. **Carte du corps** : une planche anatomique face/dos dont les muscles sont
   colorés selon le travail des 7 derniers jours, avec une animation de
   rotation pour passer de la face au dos.
7. **Mesures** : courbes du poids, de l'IMC et du tour de taille (facultatif).
8. **Sauvegarde** : exporter et importer toutes les données dans un fichier.

## Hors sujet (non-objectifs)

- Comptes, connexion ou synchronisation entre appareils.
- Échauffements séparés, supersets ou drop sets.
- Conseils automatiques de charge, IA ou génération de programme par
  questionnaire.
- Notifications quand l'écran est verrouillé : impossible sans serveur.
- Unités en livres : tout est en kg et en cm.
- Thème clair : l'app est en sombre uniquement.

## Ce qui serait un échec même si « ça marche »

- Perdre des séances : app fermée en pleine séance, mise à jour de l'app,
  import raté.
- Devoir taper plus de 2 fois pour noter une série.
- Une app lente à ouvrir ou qui ne marche pas sans réseau à la salle.
- Mettre des données personnelles en ligne. Le dépôt est public, mais les
  données restent sur le téléphone.

## Contraintes

- iPhone, Safari, mode « écran d'accueil » (plein écran).
- Le dépôt GitHub `yssniis/muscu` est public, car GitHub Pages est gratuit
  seulement pour les dépôts publics.
- Les données sont stockées sur le téléphone. Supprimer l'icône supprime les
  données, d'où l'export.
- iOS ne permet pas de faire sonner ou vibrer une page web écran verrouillé.
  L'app garde donc l'écran allumé pendant une séance.

## Approches envisagées

| Approche | Pour | Contre | Choix |
|---|---|---|---|
| **A. App web sur GitHub Pages** | Gratuite, adresse à soi, plein écran, marche hors réseau | Code public, et il fallait créer un dépôt | **Retenue** |
| B. Page publiée depuis Claude | Rien à installer | S'ouvre dans claude.ai : connexion requise, pas hors ligne, pas plein écran | Écartée |
| C. App iPhone native | La plus intégrée | Mac + compte Apple payant, réinstallation régulière | Écartée d'emblée |

Pour la carte du corps, une **planche 2D face/dos** a été choisie plutôt qu'un
mannequin 3D. Raisons : elle est plus lisible et plus légère, et aucun modèle
3D découpé par muscle n'est disponible gratuitement.

## Ce que l'utilisateur voit

Une barre d'onglets en bas : **Séance · Historique · Corps · Mesures ·
Réglages**.

### Séance (accueil)

- Si une séance est en cours, un bandeau « Reprendre la séance » s'affiche.
- Un bouton « Séance libre » et la liste de mes modèles. Un tap sur un modèle
  lance la séance.
- « + Nouveau modèle », et un bouton par modèle pour le modifier ou le
  supprimer. Un modèle a un nom et une liste ordonnée d'exercices. Pour chaque
  exercice, on règle le nombre de séries et la fourchette de répétitions (par
  exemple 3 × 8–12). On peut ajouter, retirer, monter ou descendre un exercice.
- « Ajouter un programme » : Push/Pull/Legs, Haut/Bas ou Full body. Les
  séances du programme sont copiées dans « mes modèles », où on peut les
  modifier.

### Séance en cours

```
Push            ⏱ 00:42:10     [Terminer]
──────────────────────────────────────────
Développé couché          dernière fois : 3×8 @ 70 kg
  1   70 kg × 8   ✓
  2   70 kg × 8   ✓
  3   [70] kg × [8]   ○      ← valeurs pré-remplies
  + série
──────────────────────────────────────────
     Repos 1:24   [−15 s] [+15 s] [Passer]
```

- Chaque ligne de série est pré-remplie avec la même série de la dernière
  séance qui contenait cet exercice. S'il y a plus de séries que la dernière
  fois, la ligne reprend la dernière série. Si l'exercice n'a jamais été fait,
  elle reprend l'objectif du modèle, avec un poids vide.
- On corrige le poids ou les répétitions si besoin, puis un tap sur ○ valide
  la série (✓) et lance le chrono de repos.
- On peut ajouter ou supprimer une série, ajouter un exercice depuis la
  bibliothèque, et retirer un exercice.
- **Poids du corps** (tractions, dips…) : un poids de 0 signifie « poids du
  corps ». On peut aussi saisir un lest.
- La séance est enregistrée à chaque modification : si l'app est fermée, on
  reprend où on en était. Une seule séance peut être en cours à la fois.
- « Terminer » demande confirmation. Les séries non validées sont alors
  supprimées et le résumé s'affiche.

### Chrono de repos

- Durée par défaut : celle de l'exercice (90 s si rien n'est réglé).
- Boutons −15 s et +15 s, plus « Passer ».
- « Garder cette durée pour cet exercice » enregistre la nouvelle durée par
  défaut.
- Le chrono est calculé à partir de l'heure de fin. Il reste donc juste même si
  l'app passe en arrière-plan.
- À la fin, un bip retentit si l'app est ouverte, et le bandeau clignote.
- L'écran reste allumé pendant la séance. Si l'iPhone ne le permet pas, une
  note suggère de régler le verrouillage automatique.

### Résumé de fin de séance, et Historique

- **Résumé** : durée, nombre de séries, volume total (somme de poids ×
  répétitions), records battus.
- **Record** : meilleur 1RM estimé jamais atteint sur cet exercice, calculé
  avec la formule d'Epley (poids × (1 + répétitions/30)). Pour un exercice au
  poids du corps (poids 0), le record est le plus grand nombre de répétitions.
- **Historique** : la liste des séances, de la plus récente à la plus ancienne
  (date, nom, durée, volume). Un tap ouvre le détail. Dans le détail, on peut
  corriger un poids ou des répétitions, et supprimer la séance après
  confirmation.
- **Stats globales**, en haut de l'historique : séances par semaine et volume
  par semaine sur les 8 dernières semaines (barres).
- **Par exercice** : un tap sur un nom d'exercice ouvre sa fiche, avec la
  courbe du 1RM estimé (ou des répétitions max au poids du corps) séance par
  séance, le record et les dernières séries.

### Corps

- Une planche anatomique dessinée en SVG, de face et de dos. Un bouton
  « Retourner » la fait pivoter en 3D (rotation CSS) pour passer de la face au
  dos.
- Muscles représentés : pectoraux, épaules (avant), épaules (arrière), biceps,
  triceps, avant-bras, abdominaux, obliques, trapèzes, dorsaux, lombaires,
  fessiers, quadriceps, ischio-jambiers, adducteurs, mollets.
- **Score d'un muscle** : séries validées sur les 7 derniers jours, dans les
  séances terminées uniquement. Une série
  compte 1 pour un muscle principal de l'exercice et 0,5 pour un muscle
  secondaire.
- **Couleurs** : gris pour 0, puis du rouge clair au rouge foncé selon les
  paliers 0 < 4, 4–9, 10–14 et 15 et plus. Le repère courant est 10 à 20
  séries par muscle et par semaine. Une légende explique les couleurs.
- Un tap sur un muscle affiche son nom et son nombre de séries. Une liste
  « les moins travaillés » donne les 3 muscles au score le plus bas.

### Mesures

- La taille (hauteur, en cm) est saisie une fois, dans Réglages ou au premier
  passage.
- « + Mesure » enregistre une date (aujourd'hui par défaut), un poids en kg et,
  si on veut, un tour de taille en cm.
- Courbes : le poids, l'IMC (poids / taille² en m) avec des bandes 18,5, 25 et
  30, et le tour de taille s'il y a des valeurs.
- La liste des mesures permet de supprimer une mesure.

### Réglages

- La taille.
- La bibliothèque d'exercices : liste intégrée d'environ 50 exercices courants,
  chacun avec ses muscles principaux, ses muscles secondaires et sa durée de
  repos.
- « + Exercice perso » : nom, muscles principaux et secondaires, repos. Un
  exercice perso supprimé est masqué de la bibliothèque mais reste dans
  l'historique.
- **Sauvegarde**
  - « Exporter » crée un fichier `muscu-AAAA-MM-JJ.json`, à ranger dans
    Fichiers ou iCloud via le menu de partage.
  - « Importer » lit un fichier, vérifie qu'il est valide, puis remplace tout
    après confirmation. Si le fichier est invalide, un message s'affiche et rien
    n'est modifié.
  - « Dernière sauvegarde : il y a X jours » s'affiche, et devient un rappel
    visible sur l'accueil au-delà de 14 jours.

## Programmes fournis

Ce sont des propositions de départ, toutes modifiables. Objectif par défaut :
3 séries de 8 à 12 répétitions.

- **Push** : développé couché, développé militaire, développé incliné
  haltères, élévations latérales, extensions triceps poulie, dips.
- **Pull** : tractions, rowing barre, tirage horizontal, face pull, curl barre,
  curl marteau.
- **Legs** : squat, soulevé de terre jambes tendues, presse à cuisses, leg
  curl, leg extension, mollets debout.
- **Haut** : développé couché, rowing barre, développé militaire, tractions,
  curl barre, extensions triceps.
- **Bas** : squat, soulevé de terre roumain, fentes, leg curl, mollets, gainage.
- **Full body** : squat, développé couché, rowing barre, développé militaire,
  soulevé de terre roumain, gainage.

## Données

- Tout est enregistré en local sur le téléphone.
- Une sauvegarde est faite à chaque modification.
- Au démarrage, l'app demande au navigateur de ne pas effacer ses données
  (stockage persistant).
- Un modèle de séance et une séance sont indépendants : une séance copie la
  liste d'exercices au démarrage, donc modifier un modèle ne change pas
  l'historique.
- Le format des données porte un numéro de version, pour pouvoir le faire
  évoluer sans tout perdre.

## Comment c'est construit (décidé)

- Un site statique hébergé sur GitHub Pages, à l'adresse
  `https://yssniis.github.io/muscu/`.
- HTML, CSS et JavaScript simples, sans outil de compilation ni bibliothèque
  externe. Les graphiques et la planche sont dessinés en SVG.
- L'app est installable sur l'écran d'accueil (manifeste et icônes) et marche
  hors réseau : tous les fichiers sont mis en cache. Une nouvelle version
  remplace l'ancienne au lancement suivant, sans toucher aux données.
- Les calculs (pré-remplissage, volume, 1RM, records, scores des muscles, IMC,
  validation de l'import) sont séparés de l'affichage et couverts par des tests
  automatiques.

## Laissé au constructeur

- Le dessin exact de la planche anatomique, à condition que chaque muscle de la
  liste soit une zone distincte et tapable.
- La liste exacte des exercices intégrés et leurs muscles.
- Le style visuel, dans les limites suivantes : sombre, gros boutons utilisables
  avec des mains moites, chiffres bien lisibles, et prise en compte de l'encoche
  et de la barre du bas de l'iPhone.
- L'icône de l'app.
- Le découpage en fichiers.
