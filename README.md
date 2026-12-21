# Examen Civique

Application web (PWA) d'entraînement à l'examen civique de la **naturalisation française**. Gratuite, en français, utilisable hors connexion.

**Outil d'étude personnel et non officiel**, sans lien avec le ministère de l'Intérieur ni France Éducation international.

## Démarrage rapide

1. Ouvrir **https://examen-civique-prepa.netlify.app/** sur son téléphone (ou un ordinateur).
2. L'installer, si on veut, comme une application (les instructions sont sur l'accueil). Elle marche ensuite hors connexion.
3. S'entraîner par thème, puis passer un **examen blanc** quand on se sent prêt. Les progrès restent sur l'appareil.

## Ce qu'on y trouve

- **Entraînement** par thème, à voix haute d'abord, avec les questions de connaissance et les mises en situation. Les réponses sont corrigées d'après le Livret du citoyen, à la page indiquée.
- **Examen blanc** aux conditions de l'examen réel : 40 questions en 45 minutes, même répartition par thème, mêmes règles.
- **Repères** : une carte, une frise des dates et un schéma des institutions, auxquels les réponses renvoient.

L'application ne collecte aucune donnée : pas de compte, pas de statistiques de visite, les progrès restent sur l'appareil. Elle ne se connecte qu'à son propre site.

## Sources

| Contenu | Source |
|---|---|
| Intitulés des questions de connaissance | [Liste du ministère de l'Intérieur](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html), 12 décembre 2025 |
| Réponses et numéros de page | [Livret du citoyen](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html), édition 2026 |
| Format de l'examen | [Manuel du candidat](https://www.france-education-international.fr/document/manuelcandidatexamencivique), version B, septembre 2026 |

Versions vérifiées le 19 décembre 2026. Les PDF ne sont pas dans le dépôt ; leur texte extrait est dans [`sources/`](sources/README.md).

Le ministère ne publie ni les choix de réponses, ni de corrigé, ni les mises en situation. Ceux de l'application ont été rédigés avec l'aide d'une IA (Claude) et peuvent contenir des erreurs.

## Développement

HTML, CSS et JavaScript, sans dépendance ni compilation. Le dossier `public/` est le site, publié tel quel par Netlify.

Lancer en local, puis ouvrir http://localhost:8123 :

```bash
python3 -m http.server 8123 --directory public
```

À savoir avant de modifier :

- Après une modification des questions ou des mises en situation, lancer `node scripts/verifier-questions.js`.
- Dans `public/sw.js` (fonctionnement hors connexion), changer le numéro de `CACHE` à chaque modification de `public/`, sinon les téléphones gardent l'ancienne version ; ajouter à sa liste tout fichier ajouté ou renommé dans `public/`.
- L'identifiant d'une question dépend de son intitulé : modifier un intitulé efface les progrès enregistrés pour cette question.
- `public/carte.js` est généré à partir des données [Natural Earth](https://www.naturalearthdata.com/) (domaine public) : modifier les lieux dans `scripts/construire-carte.js` et reconstruire comme l'explique son en-tête.

## Contribuer

Le projet est libre : erreurs signalées, corrections et améliorations sont les bienvenues. Pour signaler une erreur, [ouvrir une issue](https://github.com/jtheory/examen-civique-prepa/issues/new/choose), en français ou en anglais. Pour proposer une modification, lire [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Copyright © 2026 Rob Whelan et les contributeurs.

Deux licences, selon ce qu'on réutilise :

| Quoi | Licence |
|---|---|
| **Le code** : l'application et les scripts | [GNU AGPL v3 ou ultérieure](LICENSE) (AGPL-3.0-or-later) |
| **Le contenu** rédigé pour l'application : choix de réponses, explications et notes, mises en situation, frise, schéma des institutions, réponses et fiches de `sources/`, logo et icônes | [CC BY-SA 4.0](LICENSE-CC-BY-SA-4.0) |

En bref : une version modifiée de l'application mise en ligne doit publier son code sous AGPL. Le contenu peut être repris ailleurs (fiche, cours, autre application), modifié ou non, à condition de citer « Examen Civique, https://github.com/jtheory/examen-civique-prepa » et de le partager sous la même licence.

Ne sont pas couverts : les textes officiels reproduits dans `sources/` (Livret du citoyen, liste des questions, Manuel du candidat) et les intitulés officiels des questions, qui restent ceux de leurs auteurs ; les données Natural Earth de la carte, dans le domaine public.
