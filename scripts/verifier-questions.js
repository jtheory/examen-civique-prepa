// Vérifie la banque de questions : node scripts/verifier-questions.js
const path = require('path');
global.window = {};
for (const f of ['questions.js', 'scenarios.js']) require(path.join(__dirname, '..', 'public', f));

const toutes = [...window.CONNAISSANCES, ...window.SITUATIONS];
const vues = new Set(), parNotion = {};
let erreurs = 0, plusLongue = 0;
const erreur = (m, t) => { erreurs++; console.error(`ERREUR ${m} : ${t}`); };

for (const [notion, texte, bonne, brutes, page] of toutes) {
  const mauvaises = brutes.map(x => [].concat(x)[0]);
  for (const x of brutes) if (Array.isArray(x) && (x.length !== 2 || !x[1])) erreur('note de mauvaise réponse mal formée', texte);
  parNotion[notion] = (parNotion[notion] || 0) + 1;
  if (mauvaises.length !== 3) erreur('il faut 3 mauvaises réponses', texte);
  if (new Set([bonne, ...mauvaises].map(x => x.toLowerCase())).size !== mauvaises.length + 1) erreur('choix en double', texte);
  if (typeof page !== 'string') erreur('page manquante ("" si hors livret)', texte);
  if (vues.has(texte)) erreur('question en double', texte);
  vues.add(texte);
  if (bonne.length > Math.max(...mauvaises.map(x => x.length))) plusLongue++;
}
console.log(parNotion);
console.log(`${toutes.length} questions, ${erreurs} erreur(s). Bonne réponse la plus longue : ${Math.round(100 * plusLongue / toutes.length)} % (idéal : environ 25 %).`);
process.exit(erreurs ? 1 : 0);
