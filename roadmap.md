# Roadmap

- [x] Corriger les actions visibles, l’écoute, l’étoile, la fin de sélection, la carte ordinateur, le squelette et le menu sans modifier le dashboard ni le serveur de vote.
- [x] Vérifier la lecture Spotify réelle et le déblocage immédiat sur mobile et ordinateur ; confirmation, récapitulatif et propositions vérifiés avec requêtes interceptées, huit tests passés.
- [ ] Afficher toutes les sélections passées dans Mes résultats : seule la sélection précédente est exposée aux investisseurs par le serveur existant, dont les modifications sont exclues de cette demande.

- [x] Refondre uniquement le dashboard en quatre vues analytiques, filtres URL et croisés, export et relance copiée ; aucune modification des votes.
- [x] Vérifier les règles de calcul et les parcours desktop/mobile du dashboard avec réponses interceptées ; lecture de la source réelle vérifiée séparément.

- [x] Adapter le vote à deux semaines et maintenir la sélection ouverte jusqu’au changement de semaine du Sheet ; date réelle d’ouverture, tests et affichage simulé vérifiés.
- [ ] Vérifier un vote réel connecté : session investisseur personnalisée indisponible dans les outils ; aucun vote ni e-mail réel envoyé pendant les tests.

- [x] Ajouter le dashboard admin privé et son lien, avec lecture seule des quatre onglets (lecture réelle vérifiée).
- [x] Vérifier les calculs, le refus sans session et l’affichage mobile/ordinateur avec données de test.
- [ ] Vérifier le parcours réel connecté comme admin : attente d’une connexion admin dans l’aperçu (session investisseur personnalisée non disponible dans les outils).

- [x] Empêcher l’envoi prématuré des candidatures et vérifier les quatre étapes jusqu’à la confirmation (requêtes interceptées, aucun e-mail réel envoyé).

- [x] Corriger Margaux en Margot et permettre la modification des noms par l’admin sans changer les votes ni les codes.

- [x] Limiter le vote principal à un choix par investisseur et semaine, modifiable avant clôture.
- [x] Ajouter les suivis multiples, persistés séparément et envoyés au Sheet.
- [x] Ajouter les nouvelles données artistes au cache et à l’import Google Sheet.
- [x] Recomposer le recto et le verso des cartes artistes.
- [x] Rafraîchir les données et vérifier /selection sur mobile et ordinateur.
- [x] Réduire l’écoute minimale du Swipe à 10 secondes.
- [x] Adapter la carte Swipe à toute la hauteur mobile disponible avec fiche défilable.
- [x] Simplifier l’écran d’accueil et retirer les emojis des textes investisseurs.
- [x] Précharger les images utilisées dans le récapitulatif.
- [x] Remplacer le compteur de cartes par des barres de progression sur la photo.
- [x] Ajouter une remise à zéro confirmée des swipes, avis et vote hebdomadaire.
- [x] Conserver les artistes passés et présenter les résultats hebdomadaires complets.
- [x] Automatiser le rafraîchissement de la sélection avec un cache maximal de cinq minutes et une tâche horaire.

- [x] Écoute à l’aveugle, ordre personnel, vote indépendant, duels, durée d’écoute et compteur mobile.
- [ ] Ajouter l’onglet « duels » et la colonne « ecoute_s » côté Google Apps Script (le script Google n’est pas modifiable depuis ici).
