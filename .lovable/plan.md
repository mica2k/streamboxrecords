# Ajuster les cartes de `/selection`

## Objectif
Présenter une carte volontairement minimale avant le vote, puis permettre de consulter les informations détaillées après le vote sans révéler prématurément les résultats.

## Modifications prévues
- Avant le vote, limiter chaque artiste de la sélection à son nom, son genre, sa ville, son lecteur et le bouton de vote.
- Après le vote de l’investisseur, ajouter « Voir la fiche » et une animation de retournement par carte.
- Au verso, afficher uniquement les informations disponibles : score SBR, auditeurs Spotify, abonnés Instagram, dernier titre, angle SBR et liens sociaux/musicaux présents.
- Ajouter « Retour » pour revenir au recto, avec une transition réduite pour les personnes ayant désactivé les animations.
- Ne jamais afficher les nombres de votes aux investisseurs pendant l’ouverture du vote ; les rendre visibles sur cette page uniquement après la clôture. L’admin conserve ses résultats en direct.
- Rafraîchir le cache de sélection depuis le Sheet afin de relire les nouvelles colonnes.

## Détails techniques
- Gérer séparément l’état recto/verso de chaque carte dans la page.
- Ajuster la réponse serveur de chargement pour ne retourner les décomptes qu’après un vote personnel ou après clôture, puis contrôler leur affichage côté page.
- Conserver le chargement différé et la hauteur réservée des lecteurs.
- Déployer la fonction serveur modifiée, déclencher le rafraîchissement du cache, puis vérifier la page et les erreurs de compilation.
