# Mirror — See your style differently (MVP v0.1)

PWA 100 % locale (HTML/CSS/JS, IndexedDB). Aucune clé API, aucun serveur, aucun compte.

## Mettre en ligne (GitHub Pages)
1. Sur github.com : **New repository** → nom `mirror` → Public → **Create repository**.
2. **uploading an existing file** → glissez TOUT le contenu du dossier `mirror` (y compris `assets`, `.nojekyll`) → **Commit changes**.
3. **Settings → Pages** → Source : *Deploy from a branch* → branche `main`, dossier `/ (root)` → Save.
4. Après ~1 min, le lien apparaît en haut : `https://VOTRE-NOM.github.io/mirror/`.

## Sur téléphone
- iPhone (Safari) : Partager → **Sur l'écran d'accueil**.
- Android (Chrome) : menu ⋮ → **Installer l'application**.

## Police PD Monolina Brush
Dans Adobe Fonts, créez un Web Project, copiez la balise `<link>` dans `index.html` (zone commentée) et vérifiez le nom CSS dans `styles.css` (`--brush`). **Great Vibes est une police provisoire.**

## Fonctionnel / pas encore fait
OK : onboarding, Découvrir (swipe, boutons, clavier, annuler), moteur de scores local (météo, occasion, style, couleurs, préférences, pièces peu portées), moodboards dynamiques, favoris, « Je porte cette tenue », dressing (recherche, catégories, indisponible, suppression), ajout de photos (compression), météo Open-Meteo + météo manuelle, tenue du jour, export JSON, mode démo séparé, PWA hors-ligne.
À faire : visuels photo détourés de démo (actuellement illustrations vectorielles provisoires), recadrage, édition complète d'une fiche, filtres couleur/saison, restauration de sauvegarde, recherche de ville, réglages langue/unités, statistiques « Rediscover », IA réelle (backend sécurisé), détourage auto.
Tests : voir le message de livraison (seule la syntaxe JS a été vérifiée automatiquement).
