# Contribuer

Examen Civique est un projet libre et gratuit. Toute aide est la bienvenue : signaler une erreur, corriger une réponse, améliorer l'application.

## Signaler une erreur

Le plus utile, et le plus simple. [Ouvrir une issue](https://github.com/jtheory/examen-civique-prepa/issues/new/choose), en français ou en anglais, en indiquant :

- la question (son intitulé, ou une capture d'écran) ;
- ce qui ne va pas, et si possible la page du Livret du citoyen qui le montre.

Pas besoin de savoir programmer.

## Proposer une modification

1. Créer une branche (ou un fork), faire la modification, puis ouvrir une pull request qui explique le changement.
2. Pour une modification importante (nouvelle fonctionnalité, refonte d'un écran), ouvrir d'abord une issue pour en discuter.

L'application est en HTML, CSS et JavaScript, sans dépendance ni compilation. Voir [Développement](README.md#développement) pour la lancer en local.

## Règles pour le contenu

L'application prépare à l'examen, rien de plus. Les sources officielles sont dans [`sources/`](sources/README.md), en texte : pas besoin des PDF.

- **Seulement ce que demande l'examen.** Une réponse, une explication, une note ou un lieu de la carte n'entre dans l'application que si le Livret du citoyen, la liste officielle des questions ou le Manuel du candidat en parle.
- **Vérifier chaque réponse dans le livret**, à la page indiquée avec la question (`sources/livret-du-citoyen-2026.md`). Un fait absent du livret est marqué « hors livret ».
- **Ne pas changer l'intitulé d'une question officielle** : il vient de la liste du ministère, et l'identifiant de la question en dépend (le modifier efface les progrès des utilisateurs pour cette question).
- Après toute modification de `public/questions.js` ou `public/scenarios.js` :

  ```bash
  node scripts/verifier-questions.js
  ```

- Les dates de la frise sont dans `public/frise.js`, chacune avec sa page du livret.
- `public/carte.js` est généré : modifier les lieux dans `scripts/construire-carte.js`, puis reconstruire (voir l'en-tête du script).

## Règles pour le code et le design

- Si un fichier est ajouté ou renommé dans `public/`, mettre à jour la liste de `public/sw.js`. Changer le numéro de `CACHE` dans `sw.js` à chaque modification de `public/`, pour que les téléphones reçoivent la nouvelle version.
- Formater le code avec Prettier (réglages dans `.prettierrc`) : `npx prettier --write public/app.js public/style.css`.
- L'ambiance « Sobre » reste sobre : ni animation ni son. Les fêtes sont pour « Ludique » seulement (`public/fete.js`).
- Pas de bande de couleur sur un côté d'une boîte arrondie pour signaler un encadré : utiliser une forme, un fond ou une icône.
- Ne jamais ajouter de PDF au dépôt (il est public) : ajouter son texte dans `sources/`.

## Licence

En proposant une contribution, vous acceptez qu'elle soit publiée sous les licences du projet : la [GNU AGPL v3 ou ultérieure](LICENSE) pour le code, la [CC BY-SA 4.0](LICENSE-CC-BY-SA-4.0) pour le contenu (questions, explications, mises en situation, frise, institutions, fiches). Le détail est dans le [README](README.md#licence).
