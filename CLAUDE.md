# Examen Civique

## Git

Only when `origin` is `jtheory/examen-civique-prepa` itself (the maintainer's sessions): commit and push directly on `main`.

In a fork or a contributor's clone, keep your own git identity, work on a branch and open a pull request (see `CONTRIBUTING.md`).

## Design

- Never use a coloured stripe on one side of a rounded box (a thick `border-left` or similar) to mark a callout. Use a shape, a background or an icon instead (e.g. the speech bubble for « Dites votre réponse à voix haute »).
- The « Sobre » ambiance stays staid: no animation or sound. Celebrations belong to « Ludique » only (`public/fete.js`).

## Map

`public/carte.js` is generated: edit places in `scripts/construire-carte.js`, then rebuild as its header explains. Don't hand-edit `carte.js`.

Answers point to the map, the timeline and the institutions diagram by ID, in `public/questions.js`: `@place` for a place of `construire-carte.js`, `#date` for a date of `public/frise.js`, `%box` for a box of `public/institutions.js` (see the comments at the top of `questions.js`). `scripts/verifier-questions.js` checks the links.

## Content

Questions are in `public/questions.js` and `public/scenarios.js`; run `node scripts/verifier-questions.js` after editing them. The timeline's dates are in `public/frise.js`, each with its livret page. Mark facts not found in the Livret du citoyen as « hors livret ».

Don't publish study material that isn't in the exam. A note, an explanation or a fact goes into the app only if the Livret du citoyen, the official question list or the Manuel du candidat covers it (all in `sources/`). This applies to the notes on wrong answers too, and to the places on the map.

## Keeping up to date

Sources last checked: **19 December 2026**. If that is more than 3 months ago, start the session by checking for new versions on the official pages linked in `sources/README.md` (question list, Livret du citoyen, Manuel du candidat), and tell the user what you found before other work.

- Nothing new: update the date here, in `README.md` (« Versions vérifiées le… ») and `VERIFIE` (ISO date) at the top of `public/app.js`, which also drives the « peut-être dépassé » notice on the home page a year later; bump `CACHE` in `public/sw.js`.
- A new version: get its text (extract it from the PDF if you can download it, otherwise ask the user for the PDF), replace the file in `sources/` (keep page markers), then diff old and new. Update questions, answers, explanations and their livret pages (page numbers usually move), the timeline's pages in `public/frise.js`, the exam rules in `app.js` if the Manuel changed, and the dates in the table of `sources/README.md`. Run `node scripts/verifier-questions.js`, then update the three dates.

## Official documents

- The PDFs are not in the repo, and you don't need them: their full text is in `sources/`. Start with `sources/README.md`. Don't look for the PDFs or ask for them, except to add a new version (see « Keeping up to date »).
- Never add a PDF to this repo (it is public). Add its text to `sources/` instead.
- Check every answer in `sources/livret-du-citoyen-2026.md`, at the page given with the question.
