# Examen Civique

## Git

Commit and push directly on `main`, with the email `github@jtheory.com` (`git config user.email github@jtheory.com`).

## Design

- Never use a coloured stripe on one side of a rounded box (a thick `border-left` or similar) to mark a callout. Use a shape, a background or an icon instead (e.g. the speech bubble for « Dites votre réponse à voix haute »).
- The « Sobre » ambiance stays staid: no animation or sound. Celebrations belong to « Ludique » only (`public/fete.js`).

## Map

`public/carte.js` is generated: edit places (and the answer texts that point to them) in `scripts/construire-carte.js`, then rebuild as its header explains. Don't hand-edit `carte.js`.

## Content

Questions are in `public/questions.js` and `public/scenarios.js`; run `node scripts/verifier-questions.js` after editing them. The timeline's dates are in `public/frise.js`, each with its livret page. Mark facts not found in the Livret du citoyen as « hors livret ».

Don't publish study material that isn't in the exam. A note, an explanation or a fact goes into the app only if the Livret du citoyen, the official question list or the Manuel du candidat covers it (all in `sources/`). This applies to the notes on wrong answers too, and to the places on the map.

## Official documents

- The PDFs are not in the repo, and you don't need them: their full text is in `sources/`. Start with `sources/README.md`. Don't look for the PDFs or ask for them.
- Never add a PDF to this repo (it is public). Add its text to `sources/` instead.
- Check every answer in `sources/livret-du-citoyen-2026.md`, at the page given with the question.
