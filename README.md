# Mon suivi de master

Site statique prévu pour GitHub Pages.

## Mise en ligne
1. Décompresser l'archive.
2. Envoyer le contenu du dossier `master-suivi` dans un dépôt GitHub.
3. Dans Settings > Pages, choisir la branche et le dossier racine (`/root`).
4. Ouvrir l'URL GitHub Pages.

Le site utilise `fetch()` pour lire les JSON : il doit être ouvert via GitHub Pages ou un serveur local, pas en double-cliquant sur `index.html`.

## Organisation
- `index.html` : tableau de bord.
- `core/` : interface, chargement du référentiel et sauvegarde de la progression.
- `data/UE*/EC*.json` : référentiel commun des cours et connaissances.

## Référentiel commun
Les cours et connaissances sont lus depuis les fichiers JSON publiés sur GitHub Pages. L'interface ne propose aucune fonction pour importer ou modifier le contenu des cours. Seule la personne ayant les droits d'écriture sur le dépôt GitHub peut publier une nouvelle version du référentiel.

## Progression personnelle
Les connaissances cochées sont enregistrées dans le `localStorage` du navigateur. Chaque utilisateur dispose ainsi de sa propre progression, indépendante de celle des autres. Les boutons d'export et d'import permettent de sauvegarder ou restaurer uniquement cette progression personnelle.
