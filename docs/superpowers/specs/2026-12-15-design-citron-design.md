# Nouveau design « noir et citron » + tableau de bord

## Intention

L'utilisateur veut que l'app ressemble à ses 6 captures d'inspiration : fond noir, vert citron fluo, cartes arrondies, gros titres épais en majuscules, anneaux de progression, barres vertes. Le but : une app belle et motivante à ouvrir à la salle. Validé par « Ça me va ».

## Approches

- Relooking seul : mêmes écrans, nouvelles couleurs et formes. Rapide, rien ne bouge.
- **Relooking + tableau de bord d'accueil : retenu.** Plus motivant, comme les images 2, 3 et 5. Coût : un réglage en plus (objectif de séances par semaine) et l'accueil change de forme.

## Ce qui change

1. **Couleurs** : noir profond, cartes gris très foncé, vert citron (`#c8f031` environ) pour tout ce qui compte, texte blanc. L'orange disparaît partout (boutons, chrono, graphiques, charges des dessins, icône de l'app). Texte noir sur fond citron.
2. **Titres** : gros, très gras, en majuscules, resserrés.
3. **Accueil (tableau de bord)**, de haut en bas :
   - « Salut 👋 » et la date du jour ;
   - la bande des 7 jours de la semaine (lundi à dimanche), aujourd'hui en pastille citron, un point vert sous les jours avec une séance terminée ;
   - une carte avec un anneau « 3/4 séances cette semaine » (objectif réglable), le volume et le temps d'entraînement de la semaine ;
   - une grosse carte « Prochaine séance » avec son nom, ses muscles, son nombre d'exercices, le dessin animé de son premier exercice et un rond citron ▶ pour démarrer. Si une séance est en cours, la carte devient « Reprendre ». La prochaine séance est celle qui suit, dans « Mes séances », la dernière séance terminée qui porte le même nom ; sinon la première ;
   - puis le rappel de sauvegarde, « Séance libre », « Mes séances », « Programmes », comme aujourd'hui.
4. **Séance en cours** : anneau « exercices finis / total » en haut ; les champs kg et reps deviennent des pilules ; le rond de validation devient citron plein quand la série est validée ; la série en cours est marquée d'un point citron.
5. **Ajouter un exercice** : des boutons de filtre par muscle en haut (Tout, puis un par groupe présent), qui se combinent avec la recherche.
6. **Corps** : carte du corps du gris (pas travaillé) au citron vif (très travaillé) ; bouton face/dos en interrupteur à deux pastilles.
7. **Historique, Mesures, Réglages** : couleurs et formes du nouveau style ; barres et courbes citron.
8. **Réglages** : nouveau champ « Objectif : séances par semaine » (1 à 14, 3 par défaut).
9. **Barre du bas** : onglet actif en citron. **Icône de l'app** : haltère citron sur noir.

## Contraintes

- Les données ne bougent pas. Une ancienne sauvegarde sans objectif reste valable (objectif 3).
- L'objectif lu depuis une sauvegarde est borné et converti en nombre avant affichage (fichier de sauvegarde = entrée non fiable).
- Hors ligne : version du cache `muscu-v3`, tout nouveau fichier dans la liste du cache.
- Pas de photos de personnes (droits d'auteur) : les dessins animés jouent ce rôle.
- Contrastes lisibles, cibles tactiles d'au moins 44 px, « Réduire les animations » respecté.

## Laissé au constructeur

- Police des titres : une police condensée libre (licence OFL) embarquée si elle est récupérable, sinon la police système très grasse.
- Nuances exactes, rayons, espacements, détails des icônes.
- Libellés des groupes de filtre.
