// Frise des dates : seulement des dates du Livret du citoyen (page donnée), sauf celles marquées « hors livret » (page "").
// Vérifier chaque date dans sources/livret-du-citoyen-2026.md avant d'en ajouter une. Les pages ne sont pas affichées dans l'appli.
// e(année, date affichée, texte, catégorie, page, importance, options)
//   importance : 1 repère majeur (en gras), 2 important, 3 détail (plus discret). Toutes les dates sont toujours affichées.
//   options : fin (dernière année d'une période), q (1 : une question de l'examen porte sur cet événement)
window.FRISE = (() => {
  const CATS = { pol: 'Régimes et politique', guerre: 'Guerres', droits: 'Droits et lois', europe: 'Europe et monde', culture: 'Symboles et culture' };
  const E = [];
  const e = (an, date, t, c, p, z, plus = {}) => E.push({ an, date, t, c, p, z, ...plus });

  e(1598, '1598', 'Édit de Nantes (Henri IV) : fin des guerres de religion', 'pol', '39', 2);
  e(1789, '14 juillet 1789', 'Prise de la Bastille : début de la Révolution', 'pol', '40, 57', 1, { q: 1 });
  e(1789, '26 août 1789', 'Déclaration des droits de l’homme et du citoyen', 'droits', '40, 79', 1, { q: 1 });
  e(1790, '14 juillet 1790', 'Fête de la Fédération', 'culture', '8, 57', 2, { q: 1 });
  e(1792, '1792', 'Fin de la monarchie : Première République', 'pol', '40', 1);
  e(1792, '1792', 'La Marseillaise, écrite par Rouget de Lisle', 'culture', '8, 55', 2, { q: 1 });
  e(1793, '1793', 'Louis XVI guillotiné, place de la Concorde', 'pol', '40', 2, { q: 1 });
  e(1793, '1793', 'Création du musée du Louvre', 'culture', '54', 3);
  e(1794, '1794', 'Le drapeau tricolore devient le drapeau officiel', 'culture', '8', 3);
  e(1799, '1799', 'Napoléon Bonaparte prend le pouvoir', 'pol', '40', 3);
  e(1802, '1802', 'Napoléon rétablit l’esclavage', 'droits', '41', 3);
  e(1804, '1804', 'Napoléon Ier empereur : Premier Empire', 'pol', '41', 1, { q: 1 });
  e(1804, '1804', 'Code civil', 'droits', '25, 41', 2, { q: 1 });
  e(1815, '1815', 'Waterloo : Napoléon abdique, la monarchie revient', 'pol', '41', 2);
  e(1830, '1830', 'Révolution de 1830 : Monarchie de Juillet (Louis-Philippe)', 'pol', '41', 3);
  e(1830, '1830', '« La Liberté guidant le peuple », de Delacroix', 'culture', '26', 3, { q: 1 });
  e(1848, '1848', 'Abolition de l’esclavage (Victor Schoelcher)', 'droits', '42', 1, { q: 1 });
  e(1848, '1848', 'Premier suffrage universel, réservé aux hommes', 'droits', '17', 2);
  e(1848, '1848', 'Deuxième République', 'pol', '42', 2);
  e(1852, '1852', 'Napoléon III empereur : Second Empire', 'pol', '42', 2);
  e(1870, '1870', 'Défaite contre la Prusse : Troisième République', 'pol', '42, 43', 2);
  e(1880, '1880', 'Le 14 juillet devient la fête nationale', 'culture', '8, 57', 2, { q: 1 });
  e(1881, '1881', 'École publique gratuite (Jules Ferry)', 'droits', '43', 1, { q: 1 });
  e(1881, '29 juillet 1881', 'Loi sur la liberté de la presse', 'droits', '43', 3);
  e(1882, '1882', 'École laïque et obligatoire (Jules Ferry)', 'droits', '43', 2, { q: 1 });
  e(1884, '21 mars 1884', 'Loi autorisant les syndicats', 'droits', '43', 3);
  e(1889, '1889', 'Tour Eiffel, pour l’Exposition universelle', 'culture', '56', 2, { q: 1 });
  e(1901, '1er juillet 1901', 'Loi sur la liberté d’association', 'droits', '31, 43', 1, { q: 1 });
  e(1903, '1903', 'Premier Tour de France', 'culture', '58', 3);
  e(1905, '9 décembre 1905', 'Loi de séparation des Églises et de l’État (laïcité)', 'droits', '11, 43', 1, { q: 1 });
  e(1914, '1914 – 1918', 'Première Guerre mondiale', 'guerre', '43', 1, { fin: 1918, q: 1 });
  e(1918, '11 novembre 1918', 'Armistice de la Première Guerre mondiale', 'guerre', '43', 2, { q: 1 });
  e(1919, '28 juin 1919', 'Traité de Versailles', 'guerre', '43', 3);
  e(1939, '1939 – 1945', 'Seconde Guerre mondiale', 'guerre', '43', 1, { fin: 1945, q: 1 });
  e(1940, '18 juin 1940', 'Appel du général de Gaulle, à la BBC', 'guerre', '44', 1, { q: 1 });
  e(1944, 'avril 1944', 'Droit de vote des femmes (premier vote en 1945)', 'droits', '17', 1, { q: 1 });
  e(1944, '6 juin 1944', 'Débarquement en Normandie', 'guerre', '44', 2, { q: 1 });
  e(1944, '25 août 1944', 'Libération de Paris', 'guerre', '44', 2, { q: 1 });
  e(1945, '8 mai 1945', 'Capitulation de l’Allemagne', 'guerre', '44', 2, { q: 1 });
  e(1945, '1945', 'Création de la Sécurité sociale', 'droits', '68', 2, { q: 1 });
  e(1945, '1945', 'Création de l’ONU', 'europe', '49', 2, { q: 1 });
  e(1946, '1946', 'Quatrième République', 'pol', '44', 3);
  e(1946, '1946', 'Préambule de la Constitution : égalité femmes-hommes', 'droits', '6', 3);
  e(1946, '1946 – 1954', 'Guerre d’Indochine', 'guerre', '45', 3, { fin: 1954 });
  e(1947, '1947', 'Le 1er mai devient un jour férié', 'culture', '58', 3);
  e(1950, '9 mai 1950', 'Déclaration de Robert Schuman', 'europe', '23', 2, { q: 1 });
  e(1951, '1951', 'CECA : Communauté européenne du charbon et de l’acier', 'europe', '22', 2, { q: 1 });
  e(1954, '1954 – 1962', 'Guerre d’Algérie', 'guerre', '45', 2, { fin: 1962 });
  e(1957, '1957', 'Traité de Rome : la CEE, six pays fondateurs', 'europe', '22', 1, { q: 1 });
  e(1958, '4 octobre 1958', 'Constitution de la Ve République (de Gaulle)', 'pol', '45', 1, { q: 1 });
  e(1958, '1958', 'Création de la Commission européenne', 'europe', '23', 3);
  e(1962, '1962', 'Président élu au suffrage universel direct', 'pol', '', 2, { q: 1 });
  e(1968, 'mai 1968', 'Mai 68', 'pol', '45', 2);
  e(1973, '1973', 'Royaume-Uni, Irlande et Danemark entrent', 'europe', '22', 3);
  e(1974, '1974', 'Majorité à 18 ans (Giscard d’Estaing)', 'droits', '46', 2, { q: 1 });
  e(1975, '17 janvier 1975', 'Loi Veil : l’avortement est dépénalisé', 'droits', '46', 1, { q: 1 });
  e(1981, '1981', 'Abolition de la peine de mort (Badinter, Mitterrand)', 'droits', '46', 1, { q: 1 });
  e(1981, '1981', 'La Grèce entre', 'europe', '22', 3);
  e(1982, '1982', 'Première Fête de la musique', 'culture', '58', 3);
  e(1984, '1984', 'Premières Journées du patrimoine', 'culture', '53', 3);
  e(1985, '1985', 'L’Ode à la joie devient l’hymne européen', 'europe', '23', 3, { q: 1 });
  e(1986, '1986', 'L’Espagne et le Portugal entrent', 'europe', '22', 3);
  e(1992, '1992', 'Traité de Maastricht : Union européenne, citoyenneté européenne', 'europe', '22, 23', 1, { q: 1 });
  e(1995, '1995', 'Autriche, Suède et Finlande entrent', 'europe', '22', 3);
  e(1997, '1997', 'Fin du service militaire obligatoire', 'droits', '35', 3);
  e(1998, '12 juillet 1998', 'La France gagne la Coupe du monde de football', 'culture', '59', 3);
  e(2000, '2000', 'Charte des droits fondamentaux de l’Union européenne', 'europe', '22', 3);
  e(2001, '2001', 'Loi Taubira : l’esclavage est un crime contre l’humanité', 'droits', '42', 2);
  e(2002, '1er janvier 2002', 'Pièces et billets en euros', 'europe', '23', 1, { q: 1 });
  e(2004, '15 mars 2004', 'Loi sur les signes religieux à l’école', 'droits', '13', 2, { q: 1 });
  e(2004, '2004', 'Charte de l’environnement', 'droits', '25, 31', 3);
  e(2004, '2004', 'Dix pays entrent, dont la Pologne', 'europe', '22', 3);
  e(2007, '2007', 'La Roumanie et la Bulgarie entrent', 'europe', '22', 3);
  e(2010, '11 octobre 2010', 'Loi interdisant de cacher son visage dans l’espace public', 'droits', '12', 3);
  e(2011, '2011', 'Mayotte devient le 101e département', 'pol', '19', 2, { q: 1 });
  e(2011, '2011', 'Création du Défenseur des droits', 'droits', '30', 3);
  e(2013, '17 mai 2013', 'Mariage pour tous', 'droits', '46, 73', 2);
  e(2013, '2013', 'La Croatie entre dans l’Union européenne', 'europe', '22', 2, { q: 1 });
  e(2020, '2020', 'Brexit : le Royaume-Uni quitte l’Union européenne', 'europe', '22', 2, { q: 1 });
  e(2021, '1er juillet 2021', 'Congé paternité de 28 jours', 'droits', '73', 3, { q: 1 });
  e(2023, '7 juillet 2023', 'Majorité numérique à 15 ans', 'droits', '76', 3, { q: 1 });
  e(2024, '8 mars 2024', 'L’IVG est inscrite dans la Constitution', 'droits', '29', 2, { q: 1 });
  e(2024, '2024', 'Jeux Olympiques et Paralympiques de Paris', 'culture', '59', 3);
  E.forEach((x, i) => x.id = 'e' + i);

  // Les régimes, d'après la frise du livret (p. 38)
  const PERIODES = [
    ['Ancien Régime', 1492, 1789], ['Révolution', 1789, 1792], ['Ire République', 1792, 1804], ['Premier Empire', 1804, 1814],
    ['Restauration', 1814, 1830], ['Monarchie de Juillet', 1830, 1848], ['IIe République', 1848, 1852], ['Second Empire', 1852, 1870],
    ['IIIe République', 1870, 1940], ['Vichy', 1940, 1944], ['Gouvernement provisoire', 1944, 1946], ['IVe République', 1946, 1958], ['Ve République', 1958, 2027],
  ];

  // Les jours fêtés ou commémorés chaque année, et l'événement d'où ils viennent (année, catégorie)
  const JOURS = [
    ['1er mai', 'Fête du Travail', '58', 1947, 'culture'],
    ['8 mai', 'Fin de la Seconde Guerre mondiale (jour férié)', '44', 1945, 'guerre'],
    ['9 mai', 'Journée de l’Europe', '23', 1950, 'europe'],
    ['10 mai', 'Mémoire de la traite, de l’esclavage et de leurs abolitions', '42', 1848, 'droits'],
    ['21 juin', 'Fête de la musique', '58', 1982, 'culture'],
    ['14 juillet', 'Fête nationale (jour férié)', '57', 1880, 'culture'],
    ['septembre', 'Journées du patrimoine', '53', 1984, 'culture'],
    ['11 novembre', 'Armistice de 1918 (jour férié)', '43', 1918, 'guerre'],
    ['9 décembre', 'Journée de la laïcité', '10', 1905, 'droits'],
  ];
  return { CATS, E, PERIODES, JOURS };
})();
