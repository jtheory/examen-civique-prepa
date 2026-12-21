# Sources

Documents de référence, pour rédiger et vérifier le contenu de l'application. **L'application ne les utilise pas** : ses questions et ses réponses sont dans `public/`, et ce sont elles qui font foi.

- Trois textes **extraits des documents officiels** (livret, liste des questions, manuel), fidèlement : voir « À savoir » plus bas. Les PDF ne sont pas dans le dépôt, qui est public ; leur texte suffit pour travailler.
- Deux textes **rédigés pour le projet** (réponses courtes, fiches de révision), d'après ces documents. Ce sont des notes de travail : elles peuvent être en retard sur l'application.

| Fichier | Contenu | Document d'origine |
|---|---|---|
| [livret-du-citoyen-2026.md](livret-du-citoyen-2026.md) | Texte complet du Livret du citoyen, 83 pages (mai 2026) | `LIVRET DU CITOYEN 2026.pdf` ([page officielle](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html)) |
| [questions-de-connaissance-20251212.md](questions-de-connaissance-20251212.md) | Les 259 intitulés officiels, par thème, sans réponses | `examen-civique-naturalisation-questions-de-connaissance-20251212.pdf` ([page officielle](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html)) |
| [manuel-du-candidat-2026-09.md](manuel-du-candidat-2026-09.md) | Format de l'examen, règles, programme officiel (pages 28 à 31), 44 pages (version B, septembre 2026) | Manuel du candidat ([PDF officiel](https://www.france-education-international.fr/document/manuelcandidatexamencivique)) |
| [examen-civique-questions.md](examen-civique-questions.md) | Réponses courtes aux 259 questions, avec la page du livret | Rédigé à partir des deux documents ci-dessus |
| [fiches-revision.md](fiches-revision.md) | Dates, chiffres, confusions fréquentes, entretien | Rédigé à partir du livret |

## Trouver une page du livret

Chaque page commence par `<!-- page N -->`. N est le numéro utilisé dans `public/questions.js` et `public/scenarios.js`. Exemple pour la page 12 :

```bash
sed -n '/<!-- page 12 -->/,/<!-- page 13 -->/p' sources/livret-du-citoyen-2026.md
```

## À savoir

- Les textes ont été comparés avec l'image des pages en décembre 2026. Les schémas, cartes et tableaux en image sont transcrits. Les photos sont seulement décrites.
- Les fautes présentes dans les documents officiels sont conservées.
- Une question est en double dans la liste officielle (« Qui peut se présenter aux élections présidentielles ? »). L'application a donc 258 questions de connaissance, et non 259.
- Dans `examen-civique-questions.md`, « found online » indique une réponse absente du livret, avec sa source.

## Ajouter un document

Garder le PDF en local, ajouter son texte ici en `.md` avec les repères de page, puis compléter le tableau. Comparer avec l'image des pages : la couche texte d'un PDF peut être incomplète.
