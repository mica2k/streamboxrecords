# Vote unique et suivis d’artistes

## Résultat attendu
- Chaque investisseur conserve un seul vote principal par semaine.
- Un nouveau choix « Je signerais » remplace immédiatement l’ancien jusqu’à la clôture.
- Chaque investisseur peut suivre plusieurs artistes avec « Je suivrais » ; ces choix restent séparés du classement.
- Chaque nouveau suivi est transmis au script avec `type = "suivi"`.

## Mise en œuvre
- Ajouter une table privée dédiée aux suivis, protégée et accessible uniquement par la fonction serveur.
- Garantir côté base un seul vote principal par investisseur et semaine, en conservant le choix le plus récent si d’anciennes données contiennent plusieurs choix.
- Transformer l’enregistrement du vote principal en remplacement atomique côté serveur.
- Ajouter une action serveur pour activer ou retirer un suivi et transmettre uniquement les nouveaux suivis au script.
- Retourner le vote principal et les suivis de l’investisseur lors du chargement.
- Adapter chaque carte avec le vote principal sélectionné, la possibilité de changer de choix, et le bouton secondaire « Je suivrais ».
- Vérifier la compilation, déployer la fonction serveur et tester les protections essentielles.
