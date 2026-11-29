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
- `core/` : interface, chargement du référentiel et sauvegarde.
- `data/UE*/EC*.json` : socle des cours et connaissances.

## Importer les parties d'un cours
Dans l'EC12, ouvre un cours puis utilise « Importer / mettre à jour ce cours ».
Le JSON importé peut être un objet `course` contenant `id`, `titre` et `parties`, ou un objet avec une propriété `cours`.
Chaque connaissance doit avoir un identifiant stable `id` et un intitulé `intitule`.

Exemple minimal :
```json
{
  "id": "EC12_C01",
  "titre": "Cours 1 — Introduction générale à la psychologie de la lecture",
  "parties": [
    {
      "id": "P01",
      "titre": "Partie 1 — Exemple",
      "connaissances": [
        {"id": "EC12_C01_P01_K001", "intitule": "Connaître ..."}
      ]
    }
  ]
}
```

## Progression
Les validations et les cours importés depuis l'interface sont conservés dans le `localStorage` du navigateur, séparément des fichiers JSON publiés. Utiliser les boutons d'export et d'import pour sauvegarder ou restaurer à la fois la progression et les cours importés. Pour retrouver les validations après une mise à jour des cours, conserver les mêmes identifiants de connaissances.
