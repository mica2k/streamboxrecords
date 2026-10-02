# Ajouter « Comment SBR peut aider »

## Mise en œuvre
- Ajouter le champ `sbr_aide` au cache privé de la sélection et à son mécanisme de remplacement.
- Lire la nouvelle colonne lors du rafraîchissement du Sheet et lors du chargement sécurisé de `/selection`.
- Afficher au verso, après « Pourquoi SBR », les éléments séparés par `·` sous forme de liste à puces.
- Déployer les fonctions concernées, rafraîchir le cache, puis vérifier les données et l’affichage.

## Détails techniques
- Changement additif de la base, sans modifier les données historiques.
- La nouvelle donnée reste accessible uniquement après authentification via la fonction sécurisée existante.
