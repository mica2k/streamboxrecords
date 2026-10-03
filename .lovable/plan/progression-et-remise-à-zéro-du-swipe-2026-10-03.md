# Progression et remise à zéro du Swipe

## Modifications
- Retirer le compteur textuel au-dessus de la carte et rendre cet espace à la carte.
- Ajouter sur la photo une progression fine par artiste, séparée entre la sélection principale et les bonus.
- Demander confirmation avant « Recommencer ».
- Ajouter une action serveur atomique qui efface, pour l’investisseur et la semaine courante, ses swipes, avis et vote de signature, puis envoie au script la ligne de réinitialisation demandée.
- Revenir à la première carte uniquement après confirmation et réussite de l’effacement.

## Vérification
- Contrôler la progression des trois artistes puis celle des cinq bonus.
- Tester annulation et confirmation du redémarrage, ainsi que l’état vide après rechargement.
- Vérifier le rendu téléphone et ordinateur, les erreurs d’exécution et la compilation.

## Détails techniques
- Toutes les suppressions restent derrière la fonction privée `selection` et utilisent la session de l’investisseur.
- Le signal au script est envoyé après persistance, sans pouvoir annuler la remise à zéro si le script externe échoue.
