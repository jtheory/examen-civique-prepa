// Vérifie la banque de questions : node scripts/verifier-questions.js
const path = require('path');
global.window = {};
for (const f of ['questions.js', 'scenarios.js', 'frise.js', 'carte.js', 'institutions.js']) require(path.join(__dirname, '..', 'public', f));

const toutes = [...window.CONNAISSANCES, ...window.SITUATIONS];
const vues = new Set(), parNotion = {};
let erreurs = 0, plusLongue = 0;
const erreur = (m, t) => { erreurs++; console.error(`ERREUR ${m} : ${t}`); };

// Liens vers la frise : « #identifiant » (frise.js), « #- » pour aucune date
const { E, PAR_ID } = window.FRISE;
if (Object.keys(PAR_ID).length !== E.length) erreur('identifiant de date en double', 'frise.js');
const annees = t => (t.match(/\b(1[5-9]\d\d|20[0-4]\d)\b/g) || []).map(Number);
const liees = new Set();
// Liens vers la carte : « @identifiant » (lieux de carte.js, construits par scripts/construire-carte.js)
const LIEUX = window.CARTE.lieux;
const nom = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/^(le |la |les |l'|l’)/, '');
const parNom = Object.fromEntries(Object.entries(LIEUX).map(([id, l]) => [nom(l.n), id]));
// Liens vers le schéma des institutions : « %identifiant » (institutions.js)
const INST = window.INSTITUTIONS, instVues = new Set();
for (const s of INST.PLAN) JSON.stringify(s, (k, v) => { if (typeof v === 'string' && (INST.B[v] || INST.G[v])) instVues.add(v); return v; });
for (const id of [...Object.keys(INST.B), ...Object.keys(INST.G)]) if (!instVues.has(id)) erreur(`case « ${id} » absente du PLAN`, 'institutions.js');

// frise : la frise s'affiche après cette question ; carte : la carte s'affiche ; schema : le schéma des institutions s'affiche
function verifierChoix(x, bonne, texte, frise, carte, schema) {
  const [t, ...r] = [].concat(x), notes = r.filter(s => !/^[#@%]/.test(s)), liens = r.filter(s => s.startsWith('#')).map(s => s.slice(1)), lieux = r.filter(s => s.startsWith('@')).map(s => s.slice(1));
  const cases = r.filter(s => s.startsWith('%')).map(s => s.slice(1));
  if (typeof t !== 'string' || (Array.isArray(x) && !r.length) || r.some(s => typeof s !== 'string' || !s) || notes.length > 1 || liens.length > 1 || (!bonne && lieux.length > 1) || (!bonne && cases.length > 1)) return erreur(`choix mal formé « ${t} »`, texte);
  for (const id of cases) if (!INST.existe(id)) erreur(`« ${t} » : case « %${id} » inconnue dans institutions.js`, texte);
  if (cases.length && !schema) erreur(`« ${t} » pointe vers une institution, mais la bonne réponse n'en a pas : le schéma ne s'affiche pas`, texte);
  if (cases.length && carte) erreur(`« ${t} » : la carte s'affiche pour cette question, pas le schéma`, texte);
  if (liens.length && schema) erreur(`« ${t} » : le schéma s'affiche pour cette question, pas la frise`, texte);
  if (bonne && notes.length) erreur('la bonne réponse ne porte pas de note', texte);
  for (const id of lieux) if (!LIEUX[id]) erreur(`« ${t} » : lieu « @${id} » inconnu dans carte.js`, texte);
  if (lieux.length && !carte) erreur(`« ${t} » pointe vers un lieu, mais la bonne réponse n'en a pas : la carte ne s'affiche pas`, texte);
  if (carte && !lieux.length && parNom[nom(t)]) erreur(`« ${t} » : lien « @${parNom[nom(t)]} » manquant`, texte);
  if (liens.length && carte) erreur(`« ${t} » : la carte s'affiche pour cette question, pas la frise`, texte);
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
  const carte = [].concat(brute).some(s => s.startsWith('@')), schema = !carte && [].concat(brute).some(s => s.startsWith('%')), frise = !carte && !schema && annees(bonne).length > 0;
  verifierChoix(brute, true, texte, frise, carte, schema);
  // Une question sur une année (« Pourquoi l'année 1958… ») montre la frise : la bonne réponse pointe vers sa date
  const aq = annees(texte).filter(a => E.some(e => e.an === a));
  if (!carte && !schema && aq.length && ![].concat(brute).some(s => s.startsWith('#'))) erreur(`la question cite ${aq[0]}, que la frise a : lien manquant sur la bonne réponse (« #- » si aucune date ne correspond)`, texte);
  for (const x of brutes) verifierChoix(x, false, texte, frise, carte, schema);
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
