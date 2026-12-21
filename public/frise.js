// Contenu sous licence CC BY-SA 4.0 (voir LICENSE-CC-BY-SA-4.0 et la section Licence du README).
// Frise des dates : seulement des dates du Livret du citoyen (page donnée), sauf celles marquées « hors livret » (page "").
// Vérifier chaque date dans sources/livret-du-citoyen-2026.md avant d'en ajouter une. Les pages ne sont pas affichées dans l'appli.
// e(identifiant, année, date affichée, texte, catégorie, page, importance, options)
//   importance : 1 repère majeur (en gras), 2 important, 3 détail (plus discret). Toutes les dates sont toujours affichées.
//   identifiant : unique et stable ; une réponse de questions.js le cite (« #loi-1905 ») pour pointer vers cette date.
//   options : fin (dernière année d'une période), q (1 : une question de l'examen porte sur cet événement)
window.FRISE = (() => {
  const CATS = { pol: 'Régimes et politique', guerre: 'Guerres', droits: 'Droits et lois', europe: 'Europe et monde', culture: 'Symboles et culture' };
  const E = [];
  const e = (id, an, date, t, c, p, z, plus = {}) => E.push({ id, an, date, t, c, p, z, ...plus });

  e('nantes', 1598, '1598', 'Édit de Nantes (Henri IV) : fin des guerres de religion', 'pol', '39', 2);
  e('bastille', 1789, '14 juillet 1789', 'Prise de la Bastille : début de la Révolution', 'pol', '40, 57', 1, { q: 1 });
  e('ddhc', 1789, '26 août 1789', 'Déclaration des droits de l’homme et du citoyen', 'droits', '40, 79', 1, { q: 1 });
  e('federation', 1790, '14 juillet 1790', 'Fête de la Fédération', 'culture', '8, 57', 2, { q: 1 });
  e('premiere-republique', 1792, '1792', 'Fin de la monarchie : Première République', 'pol', '40', 1);
  e('marseillaise', 1792, '1792', 'La Marseillaise, écrite par Rouget de Lisle', 'culture', '8, 55', 2, { q: 1 });
  e('louis-xvi', 1793, '1793', 'Louis XVI guillotiné, place de la Concorde', 'pol', '40', 2, { q: 1 });
  e('louvre', 1793, '1793', 'Création du musée du Louvre', 'culture', '54', 3);
  e('drapeau', 1794, '1794', 'Le drapeau tricolore devient le drapeau officiel', 'culture', '8', 3);
  e('bonaparte', 1799, '1799', 'Napoléon Bonaparte prend le pouvoir', 'pol', '40', 3);
  e('esclavage-retabli', 1802, '1802', 'Napoléon rétablit l’esclavage', 'droits', '41', 3);
  e('premier-empire', 1804, '1804', 'Napoléon Ier empereur : Premier Empire', 'pol', '41', 1, { q: 1 });
  e('code-civil', 1804, '1804', 'Code civil', 'droits', '25, 41', 2, { q: 1 });
  e('waterloo', 1815, '1815', 'Waterloo : Napoléon abdique, la monarchie revient', 'pol', '41', 2);
  e('monarchie-juillet', 1830, '1830', 'Révolution de 1830 : Monarchie de Juillet (Louis-Philippe)', 'pol', '41', 3);
  e('liberte-guidant', 1830, '1830', '« La Liberté guidant le peuple », de Delacroix', 'culture', '26', 3, { q: 1 });
  e('abolition-esclavage', 1848, '1848', 'Abolition de l’esclavage (Victor Schoelcher)', 'droits', '42', 1, { q: 1 });
  e('suffrage-hommes', 1848, '1848', 'Premier suffrage universel, réservé aux hommes', 'droits', '17', 2);
  e('deuxieme-republique', 1848, '1848', 'Deuxième République', 'pol', '42', 2);
  e('second-empire', 1852, '1852', 'Napoléon III empereur : Second Empire', 'pol', '42', 2);
  e('troisieme-republique', 1870, '1870', 'Défaite contre la Prusse : Troisième République', 'pol', '42, 43', 2);
  e('fete-nationale', 1880, '1880', 'Le 14 juillet devient la fête nationale', 'culture', '8, 57', 2, { q: 1 });
  e('ecole-gratuite', 1881, '1881', 'École publique gratuite (Jules Ferry)', 'droits', '43', 1, { q: 1 });
  e('liberte-presse', 1881, '29 juillet 1881', 'Loi sur la liberté de la presse', 'droits', '43', 3);
  e('ecole-laique', 1882, '1882', 'École laïque et obligatoire (Jules Ferry)', 'droits', '43', 2, { q: 1 });
  e('syndicats', 1884, '21 mars 1884', 'Loi autorisant les syndicats', 'droits', '43', 3);
  e('tour-eiffel', 1889, '1889', 'Tour Eiffel, pour l’Exposition universelle', 'culture', '56', 2, { q: 1 });
  e('loi-1901', 1901, '1er juillet 1901', 'Loi sur la liberté d’association', 'droits', '31, 43', 1, { q: 1 });
  e('tour-de-france', 1903, '1903', 'Premier Tour de France', 'culture', '58', 3);
  e('loi-1905', 1905, '9 décembre 1905', 'Loi de séparation des Églises et de l’État (laïcité)', 'droits', '11, 43', 1, { q: 1 });
  e('guerre-14-18', 1914, '1914 – 1918', 'Première Guerre mondiale', 'guerre', '43', 1, { fin: 1918, q: 1 });
  e('armistice-1918', 1918, '11 novembre 1918', 'Armistice de la Première Guerre mondiale', 'guerre', '43', 2, { q: 1 });
  e('versailles', 1919, '28 juin 1919', 'Traité de Versailles', 'guerre', '43', 3);
  e('guerre-39-45', 1939, '1939 – 1945', 'Seconde Guerre mondiale', 'guerre', '43', 1, { fin: 1945, q: 1 });
  e('appel-18-juin', 1940, '18 juin 1940', 'Appel du général de Gaulle, à la BBC', 'guerre', '44', 1, { q: 1 });
  e('vote-femmes', 1944, 'avril 1944', 'Droit de vote des femmes (premier vote en 1945)', 'droits', '17', 1, { q: 1 });
  e('debarquement', 1944, '6 juin 1944', 'Débarquement en Normandie', 'guerre', '44', 2, { q: 1 });
  e('liberation-paris', 1944, '25 août 1944', 'Libération de Paris', 'guerre', '44', 2, { q: 1 });
  e('capitulation', 1945, '8 mai 1945', 'Capitulation de l’Allemagne', 'guerre', '44', 2, { q: 1 });
  e('securite-sociale', 1945, '1945', 'Création de la Sécurité sociale', 'droits', '68', 2, { q: 1 });
  e('onu', 1945, '1945', 'Création de l’ONU', 'europe', '49', 2, { q: 1 });
  e('quatrieme-republique', 1946, '1946', 'Quatrième République', 'pol', '44', 3);
  e('preambule-1946', 1946, '1946', 'Préambule de la Constitution : égalité femmes-hommes', 'droits', '6', 3);
  e('indochine', 1946, '1946 – 1954', 'Guerre d’Indochine', 'guerre', '45', 3, { fin: 1954 });
  e('premier-mai', 1947, '1947', 'Le 1er mai devient un jour férié', 'culture', '58', 3);
  e('schuman', 1950, '9 mai 1950', 'Déclaration de Robert Schuman', 'europe', '23', 2, { q: 1 });
  e('ceca', 1951, '1951', 'CECA : Communauté européenne du charbon et de l’acier', 'europe', '22', 2, { q: 1 });
  e('algerie', 1954, '1954 – 1962', 'Guerre d’Algérie', 'guerre', '45', 2, { fin: 1962 });
  e('traite-rome', 1957, '1957', 'Traité de Rome : la CEE, six pays fondateurs', 'europe', '22', 1, { q: 1 });
  e('ve-republique', 1958, '4 octobre 1958', 'Constitution de la Ve République (de Gaulle)', 'pol', '45', 1, { q: 1 });
  e('commission-europeenne', 1958, '1958', 'Création de la Commission européenne', 'europe', '23', 3);
  e('election-president', 1962, '1962', 'Président élu au suffrage universel direct', 'pol', '', 2, { q: 1 });
  e('mai-68', 1968, 'mai 1968', 'Mai 68', 'pol', '45', 2);
  e('elargissement-1973', 1973, '1973', 'Royaume-Uni, Irlande et Danemark entrent', 'europe', '22', 3);
  e('majorite-18', 1974, '1974', 'Majorité à 18 ans (Giscard d’Estaing)', 'droits', '46', 2, { q: 1 });
  e('loi-veil', 1975, '17 janvier 1975', 'Loi Veil : l’avortement est dépénalisé', 'droits', '46', 1, { q: 1 });
  e('abolition-peine-mort', 1981, '1981', 'Abolition de la peine de mort (Badinter, Mitterrand)', 'droits', '46', 1, { q: 1 });
  e('grece', 1981, '1981', 'La Grèce entre', 'europe', '22', 3);
  e('fete-musique', 1982, '1982', 'Première Fête de la musique', 'culture', '58', 3);
  e('journees-patrimoine', 1984, '1984', 'Premières Journées du patrimoine', 'culture', '53', 3);
  e('hymne-europeen', 1985, '1985', 'L’Ode à la joie devient l’hymne européen', 'europe', '23', 3, { q: 1 });
  e('espagne-portugal', 1986, '1986', 'L’Espagne et le Portugal entrent', 'europe', '22', 3);
  e('maastricht', 1992, '1992', 'Traité de Maastricht : Union européenne, citoyenneté européenne', 'europe', '22, 23', 1, { q: 1 });
  e('elargissement-1995', 1995, '1995', 'Autriche, Suède et Finlande entrent', 'europe', '22', 3);
  e('fin-service-militaire', 1997, '1997', 'Fin du service militaire obligatoire', 'droits', '35', 3);
  e('coupe-monde-1998', 1998, '12 juillet 1998', 'La France gagne la Coupe du monde de football', 'culture', '59', 3);
  e('charte-ue', 2000, '2000', 'Charte des droits fondamentaux de l’Union européenne', 'europe', '22', 3);
  e('loi-taubira', 2001, '2001', 'Loi Taubira : l’esclavage est un crime contre l’humanité', 'droits', '42', 2);
  e('euro', 2002, '1er janvier 2002', 'Pièces et billets en euros', 'europe', '23', 1, { q: 1 });
  e('signes-religieux', 2004, '15 mars 2004', 'Loi sur les signes religieux à l’école', 'droits', '13', 2, { q: 1 });
  e('charte-environnement', 2004, '2004', 'Charte de l’environnement', 'droits', '25, 31', 3);
  e('elargissement-2004', 2004, '2004', 'Dix pays entrent, dont la Pologne', 'europe', '22', 3);
  e('roumanie-bulgarie', 2007, '2007', 'La Roumanie et la Bulgarie entrent', 'europe', '22', 3);
  e('visage-cache', 2010, '11 octobre 2010', 'Loi interdisant de cacher son visage dans l’espace public', 'droits', '12', 3);
  e('mayotte', 2011, '2011', 'Mayotte devient le 101e département', 'pol', '19', 2, { q: 1 });
  e('defenseur-droits', 2011, '2011', 'Création du Défenseur des droits', 'droits', '30', 3);
  e('mariage-pour-tous', 2013, '17 mai 2013', 'Mariage pour tous', 'droits', '46, 73', 2);
  e('croatie', 2013, '2013', 'La Croatie entre dans l’Union européenne', 'europe', '22', 2, { q: 1 });
  e('brexit', 2020, '2020', 'Brexit : le Royaume-Uni quitte l’Union européenne', 'europe', '22', 2, { q: 1 });
  e('conge-paternite', 2021, '1er juillet 2021', 'Congé paternité de 28 jours', 'droits', '73', 3, { q: 1 });
  e('majorite-numerique', 2023, '7 juillet 2023', 'Majorité numérique à 15 ans', 'droits', '76', 3, { q: 1 });
  e('ivg-constitution', 2024, '8 mars 2024', 'L’IVG est inscrite dans la Constitution', 'droits', '29', 2, { q: 1 });
  e('jo-paris', 2024, '2024', 'Jeux Olympiques et Paralympiques de Paris', 'culture', '59', 3);
  const PAR_ID = Object.fromEntries(E.map(x => [x.id, x]));

  // Les régimes, d'après la frise du livret (p. 38)
  const PERIODES = [
    ['Ancien Régime', 1492, 1789], ['Révolution', 1789, 1792], ['Ire République', 1792, 1804], ['Premier Empire', 1804, 1814],
    ['Restauration', 1814, 1830], ['Monarchie de Juillet', 1830, 1848], ['IIe République', 1848, 1852], ['Second Empire', 1852, 1870],
    ['IIIe République', 1870, 1940], ['Vichy', 1940, 1944], ['Gouvernement provisoire', 1944, 1946], ['IVe République', 1946, 1958], ['Ve République', 1958, 2027],
  ];

  // Les jours fêtés ou commémorés chaque année, et l'identifiant de la date d'où ils viennent
  const JOURS = [
    ['1er mai', 'Fête du Travail', '58', 'premier-mai'],
    ['8 mai', 'Fin de la Seconde Guerre mondiale (jour férié)', '44', 'capitulation'],
    ['9 mai', 'Journée de l’Europe', '23', 'schuman'],
    ['10 mai', 'Mémoire de la traite, de l’esclavage et de leurs abolitions', '42', 'abolition-esclavage'],
    ['21 juin', 'Fête de la musique', '58', 'fete-musique'],
    ['14 juillet', 'Fête nationale (jour férié)', '57', 'fete-nationale'],
    ['septembre', 'Journées du patrimoine', '53', 'journees-patrimoine'],
    ['11 novembre', 'Armistice de 1918 (jour férié)', '43', 'armistice-1918'],
    ['9 décembre', 'Journée de la laïcité', '10', 'loi-1905'],
  ];
  return { CATS, E, PAR_ID, PERIODES, JOURS };
})();
