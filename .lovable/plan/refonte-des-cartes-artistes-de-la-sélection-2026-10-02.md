# Refonte des cartes artistes de la sélection

## À construire
- Simplifier le recto des cartes : identité, lecteur, vote principal et suivi seulement.
- Remplacer le grand bouton de fiche par une petite commande discrète, visible après le vote, avec animation de retournement accessible.
- Recomposer le verso avec statut, chiffres clés formatés, style, faits marquants, angle, source de détection, réseaux et avis enregistrable.
- Ajouter les colonnes `style`, `statut`, `faits_marquants` et `detecte_via` au cache privé de sélection et à son import Google Sheet.
- Rafraîchir le cache après déploiement et vérifier les vues mobile et ordinateur.

## Garanties conservées
- Les totaux de votes restent invisibles avant la clôture sur la page investisseur.
- Un changement de vote renvoie le nouveau choix au script avec `type = "vote"`.
- Un suivi envoie `type = "suivi"` avec investisseur, semaine et artiste.
- Toutes les données restent derrière la connexion et la fonction serveur.
