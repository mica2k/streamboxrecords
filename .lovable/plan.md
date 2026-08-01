# Plan : rendre Streambox Records encore plus pro

## Objectif
Renforcer la perception premium du label via 3 leviers simultanés : polish visuel, crédibilité du contenu, et optimisation du parcours de conversion.

---

## 1. Design visuel & finitions

### 1.1 Transitions de page
- Ajouter un wrapper de transition entre les routes React Router (`/`, `/vision`, `/demos`, `/investors`).
- Animation : fade + léger slide vertical (300 ms, ease-out), avec `prefers-reduced-motion` en fallback.

### 1.2 Micro-interactions
- Hover states cohérents sur tous les boutons et liens (soulignement animé déjà présent sur `.nav-link-hover`, à étendre aux liens du footer et aux cartes).
- Cartes releases : légère élévation + bordure dorée au hover, ombre subtile.
- Bouton CTA hero : effet de glow doré déjà présent, à affiner avec une transition plus douce.

### 1.3 Hero
- Ajouter un scroll indicator animé en bas du hero (ligne verticale + pulse) pour inciter au défilement.
- Vérifier que le vinyl animé ne masque pas le texte sur très grands écrans.

### 1.4 Typographie fluide
- Remplacer les breakpoints fixes (`text-[2rem] md:text-[3.5rem]`) par `clamp()` dans le hero et les titres de section pour des transitions lisses entre les tailles d'écran.

### 1.5 Loading & états
- Ajouter un skeleton shimmer sur les images studio de `/demos` pendant le chargement.
- Améliorer l'état "Envoi en cours" du formulaire (overlay + spinner sur le bouton principal).

### 1.6 Page 404
- Remplacer la page NotFound actuelle par un écran plus stylisé : vinyl cassé/placeholder, message concis, lien retour accueil.

---

## 2. Contenu & crédibilité

### 2.1 Section Releases
- Transformer les 2 placeholders "To be announced" en un affichage plus engageant :
  - visuel mystérieux premium (vinyl noir mat + typographie dorée),
  - mention "Première sortie — 2025" et "Suite de la programmation — 2026",
  - CTA vers `/demos` pour les artistes intéressés.
- Option : ajouter un compteur ou badge "Bientôt révélé".

### 2.2 Newsletter
- Ajouter un bloc newsletter sur la home (après `ReleasesSection` ou dans `JoinSection`) :
  - champ email simple,
  - promesse : "Soyez les premiers informés des prochaines sorties."
- Backend : stocker les inscriptions dans une nouvelle table `newsletter_subscribers` (email, langue, date) avec RLS.
- Envoi : déclencher un email de bienvenue via `send-transactional-email` (template à créer).

### 2.3 Réseaux sociaux
- Vérifier les liens sociaux dans le footer.
- Si les comptes existent : remplacer les `#` par les vraies URLs.
- Sinon : masquer temporairement les icônes ou ajouter un libellé "Bientôt" pour ne pas donner une impression de site inachevé.

### 2.4 Page contact dédiée
- Créer une route `/contact` avec :
  - adresse complète,
  - email `music@streambox-records.com` et `contact@streambox-records.be`,
  - liens sociaux,
  - formulaire mailto simple (conformément aux contraintes du projet : pas de backend complexe).
- Ajouter le lien dans le footer et/ou la navbar.

### 2.5 SEO & partage social
- Vérifier que l'image Open Graph `public/og-image.jpg` est à jour et bien référencée.
- Ajouter des balises `og:image:width` / `og:image:height`.
- S'assurer que chaque page a un titre et une description unique traduits.

---

## 3. Conversion & parcours

### 3.1 Preuves sociales
- Ajouter 2-3 éléments de confiance sur `/demos` :
  - "Écoute garantie sous 10 à 14 jours",
  - "Label indépendant basé en Belgique",
  - éventuellement un compteur du type "X dossiers reçus cette saison" (si données disponibles).

### 3.2 Chat widget
- Améliorer l'accueil du chat avec un message plus chaleureux et 3 suggestions rapides contextuelles.
- Corriger le warning React `forwardRef` sur `PromptInputTextarea`.
- Ajouter une petite bulle de notification "Une question ?" qui pulse une fois au chargement.

### 3.3 CTA mobile
- Ajouter un bouton flottant "Submit music" sticky en bas de l'écran sur mobile (visible uniquement sur la home), qui pointe vers `/demos#submission-form`.

### 3.4 Formulaire de démo
- Améliorer l'écran de succès avec un récapitulatif clair des prochaines étapes.
- Ajouter une option "Recevoir une copie de ma soumission par email" (case à cocher).
- Vérifier que les messages d'erreur restent affichés après navigation entre les étapes.

### 3.5 Performance
- Convertir les images studio en format WebP avec fallback JPEG.
- Ajouter des dimensions explicites aux images pour éviter le CLS.
- Lazy loading natif sur les images en dessous du fold.

---

## Phases de réalisation suggérées

```text
Phase 1 — Finitions visuelles (transitions, hover, hero, 404)
Phase 2 — Contenu & crédibilité (releases, newsletter, contact, sociaux)
Phase 3 — Conversion (preuves sociales, chat, CTA mobile, formulaire)
Phase 4 — Performance & SEO final (images, OG, tests)
```

---

## Questions à résoudre avant de commencer

1. **Réseaux sociaux** : as-tu des liens Instagram / Spotify / SoundCloud à mettre en place ? Sinon je masque les icônes.
2. **Newsletter** : veux-tu collecter les emails sur la home et les envoyer vers `pascal@streambox.be` ou une autre adresse ?
3. **Page contact** : souhaites-tu une page `/contact` séparée, ou seulement enrichir le footer ?
4. **Releases** : as-tu déjà des infos concrètes sur la première sortie (nom d'artiste, titre, visuel) ou je garde un teaser mystérieux ?

Une fois ces 4 points clarifiés, je peux démarrer la Phase 1 immédiatement.
