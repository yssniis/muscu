# Dessins des exercices et bibliothèque complète (design)

Date : 2026-12-15. Validé dans la conversation : approche B, style de l'aperçu, « go ».

## Pourquoi

L'utilisateur s'entraîne dans une salle On Air et utilise beaucoup les machines. Il veut un dessin pour chaque exercice et une bibliothèque qui couvre tout ce qu'on trouve en salle.

## Objectifs

1. **Bibliothèque complète** : environ 120 exercices, contre 59 aujourd'hui.
   - Toutes les machines courantes : presses pectorales, presse épaules, tirages, rowing machine, presses à cuisses, leg curl assis et allongé, fessiers, mollets, crunch machine, tractions et dips assistés, Smith machine, rotation du buste.
   - Les variantes à la poulie, aux haltères et au poids du corps qui manquent.
   - Les identifiants existants sont conservés, pour que l'historique reste valable.
2. **Un pictogramme animé par exercice intégré**
   - Style : silhouette claire, vue de profil (ou de face quand le mouvement est latéral), charge en orange, matériel en gris. Le mouvement passe en boucle entre la position de départ et la position d'arrivée.
   - Où il s'affiche :
     - en petit et fixe dans la liste d'ajout d'exercice ;
     - en grand et animé sur la fiche de l'exercice ;
     - en petit et animé sur la carte de l'exercice pendant la séance.
3. **Liste d'ajout groupée par muscle principal**, avec des titres de groupe, car 120 exercices sans groupes seraient trop longs à faire défiler. La recherche reste disponible.

## Hors sujet

- Dessins pour les exercices créés par l'utilisateur.
- Dessins anatomiques détaillés.
- Noms exacts des machines de la marque On Air : les noms restent génériques.

## Contraintes

- Hors ligne : le nouveau fichier doit être dans le cache, et la version du cache passe à `muscu-v2`.
- « Réduire les animations » activé sur l'iPhone : le pictogramme s'affiche fixe.
- Les segments du corps gardent leur longueur pendant l'animation : on interpole les angles, puis on recalcule les positions.

## Approches

A, images wger : rejetée. Il n'y a que 26 dessins, le reste est fait de photos de qualité inégale, 3 exercices n'ont rien, et chaque image impose un crédit.
**B, pictogrammes dessinés et animés en SVG : retenue.** Le style est homogène, tous les exercices ont un dessin et il n'y a aucun souci de droits.
