'use strict';
// Contenu sous licence CC BY-SA 4.0 (voir LICENSE-CC-BY-SA-4.0 et la section Licence du README).
// Schéma des institutions : qui est élu, qui est nommé, pour combien de temps, et à quoi sert chacun.
// Seulement ce que couvrent le Livret du citoyen (page donnée, non affichée dans l'appli) et le programme du Manuel du candidat :
// un fait absent du livret s'écrit ['texte', 'hors livret'].
// b(identifiant, nom, page, { s: sous-titre, d: désignation, qui: texte de la désignation, m: mandat, r: rôle, f: [faits] })
//   d : 'direct' (élu au suffrage universel direct), 'indirect' (élu par des élus), 'nomme', 'autre' (ni élu ni nommé dans le livret)
//   identifiant : une réponse de questions.js le cite (« %president ») pour montrer cette case après la question.
// PLAN dessine le schéma : un identifiant est une case ; { g: groupe, k: [contenu] } un ensemble (Parlement…), qu'une réponse peut
// aussi citer ; { l: 'nomme' } une flèche vers le bas ; { cols: [[titre, sous-titre, ...contenu], [...]] } deux colonnes côte à côte ;
// { renvoi: 'senat', t: texte } un lien vers une autre case du schéma.
window.INSTITUTIONS = (() => {
  const B = {};
  const b = (id, n, p, o) => { B[id] = { id, n, p, ...o }; };

  // ── L'État
  b('citoyens', 'Les citoyens', '14, 16, 17, 34', { d: 'autre', qui: 'Le peuple souverain',
    r: 'La souveraineté nationale leur appartient : ils l’exercent par leurs représentants élus et par référendum.',
    f: ['Pour voter : être français, avoir 18 ans, ne pas être privé de ses droits civiques, être inscrit sur les listes électorales (en ligne ou à la mairie)',
      'Voter n’est pas obligatoire, mais c’est un devoir civique',
      'La Constitution se modifie par référendum, ou par le Parlement réuni en Congrès'] });
  b('president', 'Président de la République', '16, 47', { d: 'direct', qui: 'Élu au suffrage direct', m: '5 ans, renouvelable une fois',
    r: 'Chef de l’État et des armées',
    f: ['Nomme le Premier ministre, et les ministres sur sa proposition', 'Pour être candidat : 500 parrainages d’élus',
      'S’il meurt, le président du Sénat le remplace jusqu’à l’élection'] });
  b('premier-ministre', 'Premier ministre', '16, 18', { d: 'nomme', qui: 'Nommé par le Président', r: 'Dirige l’action du Gouvernement',
    f: ['Propose les ministres au Président'] });
  b('ministres', 'Les ministres', '16', { d: 'nomme', qui: 'Nommés par le Président', r: 'Proposés par le Premier ministre' });
  b('assemblee', 'Assemblée nationale', '16, 18', { s: '577 députés', d: 'direct', qui: 'Élus au suffrage direct', m: '5 ans',
    r: 'Élus aux élections législatives' });
  b('senat', 'Sénat', '16, 18, 47', { s: '348 sénateurs', d: 'indirect', qui: 'Élus par les élus locaux', m: '6 ans',
    f: ['Son président remplace le Président de la République s’il meurt'] });
  b('juges', 'Les juges', '16, 17, 30', { d: 'autre', qui: 'Indépendants',
    r: 'Règlent les litiges, entre particuliers ou avec l’administration, et sanctionnent les infractions' });
  b('tribunal-police', 'Tribunal de police', '32', { r: 'Contraventions (excès de vitesse…)' });
  b('tribunal-correctionnel', 'Tribunal correctionnel', '32', { r: 'Délits (vol, fraude…)' });
  b('cour-assises', 'Cour d’assises', '33', { r: 'Crimes (meurtre, viol…), avec la cour criminelle' });
  b('prudhommes', 'Conseil de prud’hommes', '73', { r: 'Litiges entre un salarié et son employeur' });
  b('conseil-constitutionnel', 'Conseil constitutionnel', '17', { r: 'Vérifie que les lois respectent la Constitution',
    f: ['Contrôle aussi la régularité des élections nationales'] });
  b('defenseur', 'Défenseur des droits', '30', { d: 'autre', qui: 'Autorité indépendante',
    r: 'Intervient en cas de litige avec une administration, de discrimination ou d’atteinte aux droits', f: ['Créé en 2011, avec des délégués près de chez soi'] });

  // ── Les territoires
  b('region', 'Région', '18, 19', { s: 'Conseil régional', d: 'direct', qui: 'Élu au suffrage direct', m: '6 ans',
    r: 'Lycées, transports, développement économique, formation professionnelle', f: ['18 régions : 13 en métropole, 5 en outre-mer'] });
  b('departement', 'Département', '18, 19', { s: 'Conseil départemental', d: 'direct', qui: 'Élu au suffrage direct', m: '6 ans',
    r: 'Collèges, action sociale, routes départementales, protection de l’enfance, personnes âgées',
    f: ['101 départements : 96 en métropole, 5 en outre-mer (le dernier, Mayotte, en 2011)'] });
  b('conseil-municipal', 'Conseil municipal', '18, 19', { d: 'direct', qui: 'Élu au suffrage direct', m: '6 ans',
    r: 'Élu par les Français et les citoyens de l’Union européenne de la commune' });
  b('maire', 'Maire', '18, 19, 73', { d: 'indirect', qui: 'Élu par le conseil municipal', m: '6 ans',
    r: 'Gère la commune avec le conseil municipal, célèbre les mariages' });
  b('intercommunalite', 'Intercommunalité', '19', { r: 'Communes regroupées : eau, assainissement, déchets, transports urbains' });
  b('prefet', 'Préfet', '19, 41', { d: 'nomme', qui: 'Nommé', r: 'Représente l’État dans la région et dans le département',
    f: ['Dans certaines collectivités d’outre-mer : un haut-commissaire', 'Créé par Napoléon'] });

  // ── L'Union européenne
  b('citoyens-ue', 'Les citoyens européens', '17, 22, 23', { d: 'autre', qui: 'Depuis 1992',
    r: 'Tout Français est aussi citoyen européen : libre de circuler, travailler, étudier et s’installer dans l’Union',
    f: ['Installés dans un autre pays de l’Union, ils y votent aux élections locales (en France : municipales et européennes)'] });
  b('parlement-europeen', 'Parlement européen', '23', { s: 'Députés européens', d: 'direct', qui: 'Élus au suffrage direct', m: '5 ans',
    r: 'Siège à Strasbourg, en France', f: [['Adopte les lois européennes avec le Conseil de l’Union européenne', 'hors livret']] });
  b('commission', 'Commission européenne', '23', { r: 'Organe exécutif de l’Union, à Bruxelles', f: ['Créée en 1958'] });
  b('conseil-ue', 'Conseil de l’Union européenne', '', { r: ['Réunit les ministres des États membres', 'hors livret'],
    f: [['Adopte les lois européennes avec le Parlement européen', 'hors livret']] });
  b('bce', 'Banque centrale européenne', '23', { r: 'À Francfort, pour la monnaie unique : l’euro', f: ['Créée en 1992, mise en place en 1998'] });

  const G = { // ensembles, qu'une réponse peut citer comme une case
    gouvernement: { n: 'Gouvernement', r: 'Détermine et conduit la politique de la Nation, met en œuvre les lois. Issu de la majorité aux législatives.' },
    parlement: { n: 'Parlement', r: 'Vote les lois au nom du peuple et contrôle le Gouvernement' },
    commune: { n: 'Commune', r: 'Écoles maternelles et élémentaires, état civil (naissances, mariages, décès), sport et culture, routes communales. 34 875 communes.' },
  };

  const PLAN = [
    { id: 'etat', t: 'L’État', k: [
      'citoyens',
      { cols: [
        ['Pouvoir exécutif', 'applique les lois', { l: 'élisent' }, 'president', { l: 'nomme' }, { g: 'gouvernement', k: ['premier-ministre', 'ministres'] }],
        ['Pouvoir législatif', 'vote les lois', { l: 'élisent' }, { g: 'parlement', k: ['assemblee', 'senat'] },
          { renvoi: 'region', t: 'Les sénateurs sont élus par les élus des communes, départements et régions' }],
      ] },
      { titre: 'Pouvoir judiciaire', sous: 'rend la justice' },
      'juges', { grille: ['tribunal-police', 'tribunal-correctionnel', 'cour-assises', 'prudhommes'] },
      { titre: 'Contrôler, protéger' },
      { grille: ['conseil-constitutionnel', 'defenseur'] },
    ] },
    { id: 'territoires', t: 'Les territoires', sous: 'Communes, départements, régions', k: [
      { cols: [
        ['Collectivités', 'élues', 'region', 'departement', { g: 'commune', k: ['conseil-municipal', { l: 'élit' }, 'maire'] }, 'intercommunalite'],
        ['L’État sur place', 'nommé', 'prefet', { renvoi: 'senat', t: 'Les élus locaux élisent les sénateurs' }],
      ] },
    ] },
    { id: 'europe', t: 'L’Union européenne', sous: '27 États membres, dont 21 avec l’euro', k: [
      'citoyens-ue',
      { cols: [
        ['', '', { l: 'élisent' }, 'parlement-europeen'],
        ['', '', 'commission', 'conseil-ue', 'bce'],
      ] },
    ] },
  ];
  return { B, G, PLAN, existe: id => !!(B[id] || G[id]) };
})();
