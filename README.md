# Examen Civique

Application web (PWA) d'entraînement à l'examen civique de la **naturalisation française**. Gratuite, en français, utilisable hors connexion.

**Outil d'étude personnel et non officiel**, sans lien avec le ministère de l'Intérieur ni France Éducation international.

## Démarrage rapide

1. Ouvrir **https://examen-civique-prepa.netlify.app/** sur son téléphone (ou un ordinateur).
2. L'installer, si on veut, comme une application : sur iPhone, Partager puis « Sur l'écran d'accueil » ; sur Android, menu ⋮ puis « Installer l'application ». Elle marche ensuite hors connexion.
3. Commencer par **Entraînement**, puis passer un **Examen blanc** quand on se sent prêt. Les progrès restent sur l'appareil.

Pour partager l'application : page **Infos et partage**, en bas de l'accueil (QR code et lien).

Développeurs : voir [Développement](#développement) pour la lancer en local, et [CONTRIBUTING.md](CONTRIBUTING.md) pour contribuer.

## Fonctionnalités

- **Entraînement** : on coche un ou plusieurs thèmes (chacun avec ses progrès), puis on choisit toutes les questions ou seulement celles à revoir, et combien. On répond à voix haute, puis on affiche les choix. Après une bonne réponse, on choisit « Je la savais » ou « À revoir » ; les questions à revoir reviennent en premier.
- **Après chaque réponse**, les mauvaises réponses qui désignent autre chose (une date, une personne, une institution…) affichent ce qu'elles sont vraiment : « Le 6 juin 1944 — Débarquement en Normandie ».
- **Repères** : la carte, la frise des dates et le schéma des institutions, à consulter librement.
- **Carte** : la métropole (régions, fleuves, montagnes, mers, villes) et l'outre-mer, avec seulement ce que demandent les questions. Après une question de géographie, la carte zoome sur la bonne réponse (et sur votre choix s'il était faux) ; un « atlas » montre chaque zone d'outre-mer.
- **Examen blanc** : 40 questions en 45 minutes, avec la répartition par thème et les règles de navigation de l'examen réel.
- **Ambiance** : « Sobre » par défaut (ni animation ni son) ; « Ludique » fête les bonnes réponses (confettis, sons synthétisés, score qui défile après l'examen blanc avec des points bonus au-delà de 32). Réglable dans Entraînement ou dans Infos et partage ; les animations respectent le réglage « réduire les animations » du téléphone.

## Sources

| Contenu | Source |
|---|---|
| Intitulés des questions de connaissance | [Liste du ministère de l'Intérieur](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html), 12 décembre 2025 |
| Réponses et numéros de page | [Livret du citoyen](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html), édition 2026 |
| Format de l'examen | [Manuel du candidat](https://www.france-education-international.fr/document/manuelcandidatexamencivique), version B, septembre 2026 |

Versions vérifiées le 19 décembre 2026. Les PDF ne sont pas dans le dépôt ; leur texte extrait est dans [`sources/`](sources/README.md).

Le ministère ne publie ni les choix de réponses, ni de corrigé, ni les mises en situation. Ceux de l'application ont été rédigés avec l'aide d'une IA (Claude) et peuvent contenir des erreurs.

## Développement

HTML, CSS et JavaScript, sans dépendance ni compilation.

```
public/               le site, publié tel quel
  questions.js        questions de connaissance
  scenarios.js        mises en situation
  app.js              l'application
  fete.js             ambiance ludique : animations et sons
  carte.js            données de la carte (générées, voir scripts/construire-carte.js)
  carte-vue.js        affichage de la carte : zoom, gestes, lien avec les questions
  sw.js               fonctionnement hors connexion
scripts/              vérification des questions, construction de la carte
sources/              texte extrait des PDF officiels et fiches (PDF non versionnés)
```

Lancer en local, puis ouvrir http://localhost:8123 :

```bash
python3 -m http.server 8123 --directory public
```

Vérifier les questions après une modification :

```bash
node scripts/verifier-questions.js
```

Netlify publie le dossier `public` (voir `netlify.toml`). Si un fichier est ajouté ou renommé dans `public`, mettre à jour la liste de `sw.js`.

Attention : l'identifiant d'une question dépend de son intitulé. Modifier un intitulé efface les progrès enregistrés pour cette question.

## Carte

Données [Natural Earth](https://www.naturalearthdata.com/) (domaine public). Pour reconstruire `public/carte.js`, suivre l'en-tête de `scripts/construire-carte.js`. Les lieux et les intitulés de réponses qui les désignent sont définis dans ce script.

## Contribuer

Le projet est libre : erreurs signalées, corrections et améliorations sont les bienvenues. Pour signaler une erreur, [ouvrir une issue](https://github.com/jtheory/examen-civique-prepa/issues). Pour proposer une modification, lire [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

Copyright © 2026 Rob Whelan et les contributeurs.

Deux licences, selon ce qu'on réutilise :

| Quoi | Licence |
|---|---|
| **Le code** : l'application (`public/app.js`, les `*-vue.js`, `fete.js`, `sw.js`, `index.html`, `style.css`…) et les `scripts/` | [GNU AGPL v3 ou ultérieure](LICENSE) (AGPL-3.0-or-later) |
| **Le contenu** rédigé pour l'application : choix de réponses, explications et notes (`public/questions.js`), mises en situation (`public/scenarios.js`), frise (`public/frise.js`), schéma des institutions (`public/institutions.js`), réponses et fiches (`sources/examen-civique-questions.md`, `sources/fiches-revision.md`), logo et icônes | [CC BY-SA 4.0](LICENSE-CC-BY-SA-4.0) |

En bref : une version modifiée de l'application mise en ligne doit publier son code sous AGPL. Le contenu peut être repris ailleurs (fiche, cours, autre application), modifié ou non, à condition de citer « Examen Civique, https://github.com/jtheory/examen-civique-prepa » et de le partager sous la même licence.

Ne sont pas couverts : les textes officiels reproduits dans `sources/` (Livret du citoyen, liste des questions, Manuel du candidat) et les intitulés officiels des questions, qui restent ceux de leurs auteurs ; les données Natural Earth de la carte, dans le domaine public.
