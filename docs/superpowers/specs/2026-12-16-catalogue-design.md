# Onglet « Exercices » : tous les exercices par catégorie, animés

Validé par l'utilisateur le 16/12/2026 (« C'est parfait go »).

## Intention

Pouvoir parcourir tous les exercices de l'app, rangés par catégorie, avec leur
dessin animé, sans passer par une séance. Aujourd'hui la liste par muscle n'existe
que dans « Ajouter un exercice » (dessins fixes, toucher = ajouter à la séance), et
l'animation ne se voit que sur la fiche d'un exercice.

## Ce qui est décidé

- Un nouvel onglet « Exercices » dans la barre du bas, entre Séance et Historique
  (6 onglets).
- En haut, les catégories à faire défiler : les mêmes groupes que « Ajouter un
  exercice » (muscle principal, dans l'ordre de la liste des muscles, « Autres » en
  dernier). Une seule catégorie affichée à la fois, Pectoraux au départ.
- En dessous, les exercices de la catégorie en grille de 2 : dessin animé et nom.
- Toucher un exercice ouvre sa fiche existante (grand dessin, muscles, records,
  repos). « Retour » ramène à la même catégorie.
- Les exercices perso apparaissent aussi, sans dessin. Les exercices perso masqués
  n'apparaissent pas (comme dans « Ajouter un exercice »).
- Publication groupée avec la presse Hammer Strength déjà prête.

## Non-objectifs

- Pas de recherche dans cet onglet (elle existe dans « Ajouter un exercice »).
- Pas d'ajout à une séance depuis cet onglet.

## Anti-objectifs

- Faire ramer l'iPhone : jamais les 118 animations en même temps, une catégorie
  à la fois.
- Ignorer « Réduire les animations » : dans ce cas les dessins restent fixes.

## Approches considérées

- **Où** : nouvel onglet (choisi : toujours à un geste) ; bouton sur l'accueil
  (barre inchangée, mais caché sous la séance) ; dans « Corps » (mélangé à la carte
  des muscles).
- **Affichage** : grille animée, une catégorie à la fois (choisi) ; liste à
  dessins fixes comme « Ajouter un exercice » (ne montre pas les animations) ;
  toutes les catégories animées d'un coup (trop lourd).

## Laissé au constructeur (mes choix)

- Icône de l'onglet : une grille de 4 carrés, au trait comme les autres icônes.
- Sur la fiche d'un exercice, l'onglet allumé est celui d'où l'on vient (Exercices
  depuis cet onglet, Séance depuis une séance).
- Le regroupement par muscle devient une fonction partagée par « Ajouter un
  exercice » et le nouvel onglet.
- Le retour à la catégorie repart en haut de la grille (pas de mémoire du
  défilement).
