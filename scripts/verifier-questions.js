// Vérifie la banque de questions : node scripts/verifier-questions.js
const path = require('path');
global.window = {};
for (const f of ['questions.js', 'scenarios.js', 'frise.js']) require(path.join(__dirname, '..', 'public', f));

const toutes = [...window.CONNAISSANCES, ...window.SITUATIONS];
const vues = new Set(), parNotion = {};
let erreurs = 0, plusLongue = 0;
const erreur = (m, t) => { erreurs++; console.error(`ERREUR ${m} : ${t}`); };

// Liens vers la frise : « #identifiant » (frise.js), « #- » pour aucune date
const { E, PAR_ID } = window.FRISE;
if (Object.keys(PAR_ID).length !== E.length) erreur('identifiant de date en double', 'frise.js');
const annees = t => (t.match(/\b(1[5-9]\d\d|20[0-4]\d)\b/g) || []).map(Number);
const liees = new Set();
function verifierChoix(x, bonne, texte, frise) { // frise : la frise s'affiche après cette question
  const [t, ...r] = [].concat(x), notes = r.filter(s => !s.startsWith('#')), liens = r.filter(s => s.startsWith('#')).map(s => s.slice(1));
  if (typeof t !== 'string' || (Array.isArray(x) && !r.length) || r.some(s => typeof s !== 'string' || !s) || notes.length > 1 || liens.length > 1) return erreur(`choix mal formé « ${t} »`, texte);
  if (bonne && notes.length) erreur('la bonne réponse ne porte pas de note', texte);
  const a = annees(t), lien = liens[0];
  if (!lien) { if (frise && a.length && E.some(e => e.an === a[0])) erreur(`« ${t} » : la frise a des dates en ${a[0]}, lien manquant (« #- » si aucune ne correspond)`, texte); return; }
  if (lien === '-') return;
  const e = PAR_ID[lien];
  if (!e) return erreur(`« ${t} » : date « #${lien} » inconnue dans frise.js`, texte);
  if ((a.length && !a.includes(e.an)) || (a.length > 1 && e.fin && e.fin !== a[a.length - 1])) erreur(`« ${t} » pointe vers « ${e.t} » (${e.date}), d'une autre année`, texte);
  if (bonne) { liees.add(lien); if (!e.q) erreur(`« ${e.t} » est la réponse d'une question : marquez-la q: 1 dans frise.js`, texte); }
}

for (const [notion, texte, brute, brutes, page] of toutes) {
  const bonne = [].concat(brute)[0], mauvaises = brutes.map(x => [].concat(x)[0]);
  const frise = annees(bonne).length > 0;
  verifierChoix(brute, true, texte, frise);
  for (const x of brutes) verifierChoix(x, false, texte, frise);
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
