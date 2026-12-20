// Construit public/carte.js à partir de Natural Earth (domaine public, naturalearthdata.com).
//
//   npm i --no-save mapshaper
//   mkdir -p sources/naturalearth && cd sources/naturalearth
//   B=https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson
//   for f in ne_10m_admin_0_countries ne_50m_admin_0_countries ne_10m_admin_1_states_provinces \
//            ne_10m_rivers_lake_centerlines ne_10m_geography_regions_polys ne_10m_geography_marine_polys; do curl -sfLO $B/$f.geojson; done
//   cd ../.. && node scripts/construire-carte.js
//
// La carte ne montre que ce dont les questions ont besoin. Les lieux (plus bas) disent aussi quels
// intitulés de réponse les désignent : « La Réunion », « Les Alpes »… C'est ce qui relie une question à la carte.
const fs = require('fs'), path = require('path');
const mapshaper = require('mapshaper');
const SRC = path.join(__dirname, '..', 'sources', 'naturalearth');
const lire = f => fs.readFileSync(path.join(SRC, f + '.geojson'), 'utf8');

// ── Projection : Mercator, 20 unités par degré. Le monde va de 169° O à 191° E pour garder
// Wallis-et-Futuna à côté de la Nouvelle-Calédonie (l'antiméridien passe entre elles).
const S = 20, LON0 = -169, LATN = 72, LATS = -50;
const my = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI;
const X = lon => (lon - LON0) * S, Y = lat => (my(LATN) - my(lat)) * S;
const W = 360 * S, H = Y(LATS);
const decaler = anneau => anneau.every(([x]) => x < LON0 + 1) ? anneau.map(([x, y]) => [x + 360, y]) : anneau;

function chemin(geom, dec) { // géométrie GeoJSON → attribut d d'un <path>, en coordonnées relatives
  if (!geom) return "";
  const f = 10 ** dec, out = [];
  const lignes = geom.type === 'Polygon' ? geom.coordinates : geom.type === 'MultiPolygon' ? geom.coordinates.flat()
    : geom.type === 'LineString' ? [geom.coordinates] : geom.type === 'MultiLineString' ? geom.coordinates : [];
  const ferme = /Polygon/.test(geom.type);
  for (const brute of lignes) {
    const pts = decaler(brute).map(([lon, lat]) => [Math.round(X(lon) * f), Math.round(Y(Math.max(LATS - 5, Math.min(LATN + 5, lat))) * f)]);
    const u = pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (u.length < (ferme ? 4 : 2)) continue;
    const n = v => String(+(v / f).toFixed(dec)).replace(/^(-?)0\./, '$1.');
    let s = `M${n(u[0][0])} ${n(u[0][1])}l`;
    for (let i = 1; i < u.length - (ferme ? 1 : 0); i++) { const dx = n(u[i][0] - u[i - 1][0]), dy = n(u[i][1] - u[i - 1][1]); s += (i > 1 && dx[0] !== '-' ? ' ' : '') + dx + (dy[0] === '-' ? '' : ' ') + dy; }
    out.push(s + (ferme ? 'z' : ''));
  }
  return out.join('');
}
const boite = geom => { // [ouest, sud, est, nord] en degrés
  const c = JSON.stringify(geom.coordinates).match(/-?\d+(\.\d+)?(e-?\d+)?/g).map(Number);
  let xs = c.filter((_, i) => !(i % 2)), ys = c.filter((_, i) => i % 2);
  if (xs.every(x => x < LON0 + 1)) xs = xs.map(x => x + 360);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
async function ms(fichier, commandes) {
  const sortie = await mapshaper.applyCommands(`-i in.json ${commandes} -o out.json format=geojson`, { 'in.json': lire(fichier) });
  return JSON.parse(sortie['out.json']).features;
}

// ── Lieux. z : zoom à partir duquel le nom s'affiche (1 monde, 2 continent, 3 pays, 4 région, 5 détail).
// a : intitulés de réponses qui désignent ce lieu. t : terr (territoire français), region, mont (chaîne),
// mer, fleuve, ville, site, sommet, ile (île étrangère), pays. gauche : nom à gauche du point (bord de carte, voisins).
const L = [];
const lieu = (id, n, t, lat, lon, z, a = [], plus = {}) => L.push({ id, n, t, lat, lon, z, a, ...plus });
// Outre-mer : départements et régions (drom) et collectivités (com)
lieu('guadeloupe', 'Guadeloupe', 'terr', 16.2, -61.55, 3, ['La Guadeloupe'], { s: 'drom', g: 'antilles' });
lieu('martinique', 'Martinique', 'terr', 14.65, -61.0, 3, ['La Martinique'], { s: 'drom', g: 'antilles' });
lieu('guyane', 'Guyane', 'terr', 4.0, -53.1, 1, ['La Guyane'], { s: 'drom' });
lieu('reunion', 'La Réunion', 'terr', -21.12, 55.53, 2, ['La Réunion'], { s: 'drom', g: 'indien', gauche: 1 });
lieu('mayotte', 'Mayotte', 'terr', -12.82, 45.15, 2, ['Mayotte'], { s: 'drom', g: 'indien' });
lieu('saint-martin', 'Saint-Martin', 'terr', 18.07, -63.06, 3, ['Saint-Martin'], { s: 'com', g: 'antilles' });
lieu('saint-barthelemy', 'Saint-Barthélemy', 'terr', 17.9, -62.83, 3, ['Saint-Barthélemy'], { s: 'com', g: 'antilles', gauche: 1 });
lieu('saint-pierre', 'Saint-Pierre-et-Miquelon', 'terr', 46.9, -56.3, 2, ['Saint-Pierre-et-Miquelon'], { s: 'com', gauche: 1 });
lieu('wallis', 'Wallis-et-Futuna', 'terr', -13.77, -177.16, 2, ['Wallis', 'Wallis-et-Futuna'], { s: 'com', gauche: 1, g: 'pacifique-ouest' });
lieu('polynesie', 'Polynésie française', 'terr', -17.65, -149.45, 1, ['Tahiti', 'La Polynésie française'], { s: 'com' });
lieu('nouvelle-caledonie', 'Nouvelle-Calédonie', 'terr', -21.3, 165.6, 2, ['La Nouvelle-Calédonie'], { s: 'com', g: 'pacifique-ouest' });
lieu('antilles', 'Antilles', 'groupe', 16.3, -61.8, 1, [], { zx: 3, gauche: 1 });
lieu('indien', 'Mayotte, La Réunion', 'groupe', -17.0, 52.0, 1, [], { zx: 2 });
lieu('pacifique-ouest', 'N.-Calédonie, Wallis', 'groupe', -34.0, 183.0, 1, [], { zx: 2, gauche: 1 });
// Métropole : régions
for (const [id, n, lat, lon, a] of [
  ['hauts-de-france', 'Hauts-de-France', 50.0, 2.75, ['Les Hauts-de-France']], ['normandie', 'Normandie', 49.0, 0.1, ['La Normandie']],
  ['ile-de-france', 'Île-de-France', 48.55, 2.6, []], ['grand-est', 'Grand Est', 48.75, 5.6, []], ['bretagne', 'Bretagne', 48.15, -2.9, ['La Bretagne']],
  ['pays-de-la-loire', 'Pays de la Loire', 47.35, -0.75, ['Les Pays de la Loire']], ['centre-val-de-loire', 'Centre-Val de Loire', 47.4, 1.7, []],
  ['bourgogne-franche-comte', 'Bourgogne-Franche-Comté', 47.2, 4.75, []], ['nouvelle-aquitaine', 'Nouvelle-Aquitaine', 45.2, 0.2, []],
  ['auvergne-rhone-alpes', 'Auvergne-Rhône-Alpes', 45.35, 4.6, []], ['occitanie', 'Occitanie', 43.75, 2.2, []],
  ['provence-alpes-cote-d-azur', 'Provence-Alpes-Côte d’Azur', 43.95, 6.2, []], ['corse', 'Corse', 42.15, 9.08, ['La Corse']],
]) lieu(id, n, 'region', lat, lon, 4, a);
lieu('metropole', 'France', 'groupe', 47.0, 2.5, 1, [], { zx: 3 });
// Montagnes, sommets, fleuves, mers
lieu('alpes', 'Alpes', 'mont', 45.4, 6.7, 3, ['Les Alpes']);
lieu('pyrenees', 'Pyrénées', 'mont', 42.75, 0.6, 3, ['Les Pyrénées']);
lieu('jura', 'Jura', 'mont', 46.75, 6.15, 3, ['Le Jura']);
lieu('vosges', 'Vosges', 'mont', 48.15, 6.95, 3, ['Les Vosges']);
lieu('massif-central', 'Massif central', 'mont', 45.25, 3.0, 3, ['Le Massif central']);
lieu('mont-blanc', 'Mont Blanc', 'sommet', 45.83, 6.865, 3, ['Le mont Blanc']);
lieu('ecrins', 'Barre des Écrins', 'sommet', 44.92, 6.36, 4, ['La Barre des Écrins']);
lieu('vignemale', 'Vignemale', 'sommet', 42.77, -0.15, 4, ['Le Vignemale']);
lieu('sancy', 'Puy de Sancy', 'sommet', 45.53, 2.81, 4, ['Le puy de Sancy']);
lieu('seine', 'Seine', 'fleuve', 49.2, 1.2, 4, ['La Seine']);
lieu('loire', 'Loire', 'fleuve', 47.35, 0.4, 4, ['La Loire']);
lieu('rhone', 'Rhône', 'fleuve', 44.4, 4.72, 4, ['Le Rhône']);
lieu('garonne', 'Garonne', 'fleuve', 44.3, 0.45, 4, ['La Garonne']);
lieu('manche', 'Manche', 'mer', 50.0, -2.0, 3, ['La Manche']);
lieu('mer-du-nord', 'Mer du Nord', 'mer', 55.5, 3.5, 2, ['La mer du Nord']);
lieu('atlantique', 'Océan Atlantique', 'mer', 46.0, -7.5, 2, ["L'océan Atlantique"]);
lieu('mediterranee', 'Mer Méditerranée', 'mer', 42.3, 5.2, 2, ['La mer Méditerranée']);
lieu('baltique', 'Mer Baltique', 'mer', 56.0, 18.5, 2, ['La mer Baltique']);
lieu('adriatique', 'Mer Adriatique', 'mer', 43.0, 15.5, 2, ['La mer Adriatique']);
lieu('mer-d-irlande', "Mer d'Irlande", 'mer', 53.8, -5.0, 3, ["La mer d'Irlande"]);
lieu('ocean-indien', 'Océan Indien', 'mer', -8.0, 75.0, 2, ["L'océan Indien"]);
lieu('pacifique', 'Océan Pacifique', 'mer', 2.0, -128.0, 1, []);
lieu('caraibes', 'Mer des Caraïbes', 'mer', 15.0, -72.0, 2, []);
lieu('mozambique', 'Canal du Mozambique', 'mer', -18.0, 41.0, 3, []);
// Villes et sites
for (const [id, n, lat, lon, z, a] of [
  ['paris', 'Paris', 48.857, 2.352, 2, ['Paris', 'Le musée d\'Orsay', 'Le musée du Louvre', 'Aux catacombes de Paris']],
  ['lyon', 'Lyon', 45.764, 4.836, 3, ['Lyon', 'Le musée des Confluences']], ['marseille', 'Marseille', 43.297, 5.37, 3, ['Marseille', 'Marseille-Fos', 'Le Mucem']],
  ['lille', 'Lille', 50.629, 3.057, 3, ['Lille']], ['toulouse', 'Toulouse', 43.605, 1.444, 3, ['Toulouse']], ['bordeaux', 'Bordeaux', 44.838, -0.579, 3, ['Bordeaux']],
  ['nantes', 'Nantes', 47.218, -1.554, 3, ['Nantes']], ['nice', 'Nice', 43.71, 7.262, 3, ['Nice']], ['strasbourg', 'Strasbourg', 48.573, 7.752, 3, ['Strasbourg']],
  ['rennes', 'Rennes', 48.117, -1.678, 3, ['Rennes']], ['montpellier', 'Montpellier', 43.611, 3.877, 4, ['Montpellier', 'Le musée Fabre']],
  ['reims', 'Reims', 49.258, 4.032, 4, ['Reims']], ['orleans', 'Orléans', 47.903, 1.909, 4, ['Orléans']],
  ['versailles', 'Versailles', 48.805, 2.12, 5, ['Versailles', 'Le château de Versailles']], ['saint-denis', 'Saint-Denis', 48.936, 2.354, 5, ['Saint-Denis']],
  ['vincennes', 'Vincennes', 48.847, 2.439, 5, ['Le château de Vincennes']], ['fontainebleau', 'Fontainebleau', 48.405, 2.702, 4, ['Le château de Fontainebleau']],
  ['chambord', 'Chambord', 47.616, 1.517, 4, ['Le château de Chambord']], ['le-havre', 'Le Havre', 49.494, 0.108, 4, ['Le Havre']],
  ['dunkerque', 'Dunkerque', 51.034, 2.377, 4, ['Dunkerque']], ['brest', 'Brest', 48.39, -4.486, 4, ['Brest']], ['quimper', 'Quimper', 47.996, -4.102, 4, ['Quimper']],
  ['la-rochelle', 'La Rochelle', 46.16, -1.151, 4, ['La Rochelle']], ['calais', 'Calais', 50.951, 1.859, 4, ['Calais']],
  ['grenoble', 'Grenoble', 45.189, 5.725, 4, ['Grenoble']], ['clermont', 'Clermont-Ferrand', 45.777, 3.087, 4, ['Clermont-Ferrand']],
  ['saint-etienne', 'Saint-Étienne', 45.44, 4.387, 4, ['Saint-Étienne']], ['toulon', 'Toulon', 43.124, 5.928, 4, ['Toulon']],
  ['avignon', 'Avignon', 43.949, 4.806, 4, ['Avignon', 'Le Palais des Papes']], ['nimes', 'Nîmes', 43.837, 4.36, 4, ['Aux arènes de Nîmes']],
  ['limoges', 'Limoges', 45.834, 1.261, 4, ['Limoges']], ['perpignan', 'Perpignan', 42.689, 2.895, 4, ['Perpignan']], ['besancon', 'Besançon', 47.238, 6.024, 4, ['Besançon']],
]) lieu(id, n, 'ville', lat, lon, z, a);
for (const [id, n, lat, lon, z, a] of [
  ['mont-saint-michel', 'Mont-Saint-Michel', 48.636, -1.511, 4, ['Le Mont-Saint-Michel']], ['lascaux', 'Grotte de Lascaux', 45.054, 1.168, 4, ['À la grotte de Lascaux']],
  ['carnac', 'Alignements de Carnac', 47.584, -3.078, 4, ['Aux alignements de Carnac']], ['chateau-d-if', "Château d'If", 43.28, 5.325, 4, ["Le château d'If"]],
  ['fort-boyard', 'Fort Boyard', 46.0, -1.214, 4, ['Le fort Boyard']], ['debarquement', 'Plages du débarquement', 49.37, -0.75, 4, []],
  ['kourou', 'Kourou', 5.16, -52.65, 4, ['Kourou']], ['cayenne', 'Cayenne', 4.922, -52.313, 4, ['Cayenne']], ['fort-de-france', 'Fort-de-France', 14.616, -61.059, 5, ['Fort-de-France']],
  ['bruxelles', 'Bruxelles', 50.85, 4.352, 4, ['Bruxelles']], ['luxembourg', 'Luxembourg', 49.612, 6.132, 4, ['Luxembourg']],
  ['francfort', 'Francfort', 50.111, 8.682, 4, ['Francfort']], ['la-haye', 'La Haye', 52.07, 4.3, 4, ['La Haye']],
]) lieu(id, n, id === 'debarquement' || id === 'mont-saint-michel' || id === 'lascaux' || id === 'carnac' || id === 'chateau-d-if' || id === 'fort-boyard' ? 'site' : 'ville', lat, lon, z, a);
// Repères étrangers (pièges fréquents)
lieu('jersey', 'Jersey (Royaume-Uni)', 'ile', 49.21, -2.13, 4, ['Jersey']);
lieu('madere', 'Madère (Portugal)', 'ile', 32.75, -16.95, 2, ['Madère']);
lieu('maurice', 'Maurice (indépendante)', 'ile', -20.25, 57.55, 3, ['Maurice']);
lieu('dominique', 'Dominique', 'ile', 15.42, -61.35, 4, []);
lieu('madagascar', 'Madagascar', 'pays', -19.5, 46.7, 2, ['Madagascar']);
lieu('bresil', 'Brésil', 'pays', -3.0, -53.5, 2, []);
lieu('suriname', 'Suriname', 'pays', 4.1, -55.9, 3, []);
for (const [id, n, lat, lon] of [['espagne', 'Espagne', 40.2, -3.7], ['italie', 'Italie', 42.8, 12.5], ['suisse', 'Suisse', 46.8, 8.2], ['allemagne', 'Allemagne', 50.9, 10.2],
  ['belgique', 'Belgique', 50.6, 4.6], ['royaume-uni', 'Royaume-Uni', 52.6, -1.5]]) lieu(id, n, 'pays', lat, lon, 3);

// Vues proposées (ouest, sud, est, nord)
const VUES = {
  metropole: ['Métropole', [-5.6, 41.2, 11.0, 51.3]],
  outremer: ['Outre-mer', [-170, -45, 191, 60]],
  antilles: ['Antilles', [-63.6, 14.2, -59.6, 18.3]],
  'ocean-indien': ['Océan Indien', [38, -24, 63, -10]],
  guyane: ['Guyane', [-55.5, 1.8, -50.8, 6.2]],
  pacifique: ['Nouvelle-Calédonie et Wallis', [160, -25, 186, -10]],
  polynesie: ['Polynésie', [-155, -28, -134, -7]],
  'saint-pierre': ['Saint-Pierre-et-Miquelon', [-57.3, 46.6, -55.6, 47.3]],
  europe: ['Europe', [-20, 30, 30, 62]],
};

(async () => {
  const pays10 = 'FRA,MAF,BLM,SPM,PYF,NCL,WLF,ESP,AND,ITA,CHE,DEU,BEL,LUX,GBR,JEY,GGY,IMN,MCO,NLD,PRT,IRL,AUT,DNK,SMR,VAT,LIE,DMA,LCA,ATG,KNA,MSR,VCT,BRB,GRD,TTO,AIA,SXM,VGB,VIR,PRI,DOM,HTI,SUR,GUY,MDG,MUS,COM,SYC,MOZ,FJI,VUT,TON,WSM'.split(',');
  const francais = { MAF: 'saint-martin', BLM: 'saint-barthelemy', SPM: 'saint-pierre', PYF: 'polynesie', NCL: 'nouvelle-caledonie', WLF: 'wallis' };
  const liste = a => `[${a.map(x => `'${x}'`).join(',')}].includes(ADM0_A3)`;
  const etr50 = await ms('ne_50m_admin_0_countries', `-filter "!${liste(pays10)} && ADM0_A3 != 'ATA'" -simplify interval=15000 keep-shapes`);
  const etr10 = await ms('ne_10m_admin_0_countries', `-filter "${liste(pays10.filter(p => p !== 'FRA' && !francais[p]))}" -simplify interval=2500 keep-shapes`);
  const com = await ms('ne_10m_admin_0_countries', `-filter "${liste(Object.keys(francais))}" -simplify interval=150 keep-shapes`);
  const regions = await ms('ne_10m_admin_1_states_provinces', `-filter "adm0_a3 == 'FRA'" -dissolve region -simplify interval=500 keep-shapes`);
  const monts = await ms('ne_10m_geography_regions_polys', `-filter "['ALPS','PYRENEES','Jura','Vosges','Massif Central'].includes(NAME)" -simplify interval=3000`);
  const fleuves = await ms('ne_10m_rivers_lake_centerlines', `-filter "['Seine','Loire','Rhône','Garonne'].includes(name)" -simplify interval=1500`);
  const mers = await ms('ne_10m_geography_marine_polys', `-filter "['English Channel','North Sea','Baltic Sea','Adriatic Sea','Irish Sea','Mediterranean Sea','Caribbean Sea','Mozambique Channel'].includes(name)" -simplify interval=8000`);

  const idRegion = { 'Guyane française': 'guyane', 'Réunion': 'reunion', "Provence-Alpes-Côte-d'Azur": 'provence-alpes-cote-d-azur' };
  const slug = s => idRegion[s] || s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, '-');
  const idMont = { ALPS: 'alpes', PYRENEES: 'pyrenees', Jura: 'jura', Vosges: 'vosges', 'Massif Central': 'massif-central' };
  const idFleuve = { Seine: 'seine', Loire: 'loire', 'Rhône': 'rhone', Garonne: 'garonne' };
  const idMer = { 'English Channel': 'manche', 'North Sea': 'mer-du-nord', 'Baltic Sea': 'baltique', 'Adriatic Sea': 'adriatique', 'Irish Sea': 'mer-d-irlande', 'Mediterranean Sea': 'mediterranee', 'Caribbean Sea': 'caraibes', 'Mozambique Channel': 'mozambique' };

  const formes = {}, boites = {};
  const ajouter = (id, geom, dec) => {
    if (!geom) return console.warn("géométrie vide :", id);
    formes[id] = (formes[id] || '') + chemin(geom, dec);
    const b = boite(geom), o = boites[id];
    boites[id] = o ? [Math.min(o[0], b[0]), Math.min(o[1], b[1]), Math.max(o[2], b[2]), Math.max(o[3], b[3])] : b;
  };
  for (const f of regions) ajouter(slug(f.properties.region), f.geometry, 1);
  for (const f of com) ajouter(francais[f.properties.ADM0_A3], f.geometry, 2);
  for (const f of monts) ajouter(idMont[f.properties.NAME], f.geometry, 0);
  for (const f of fleuves) ajouter(idFleuve[f.properties.name], f.geometry, 1);
  for (const f of mers) ajouter(idMer[f.properties.name], f.geometry, 0);
  const terre = etr50.map(f => chemin(f.geometry, 0)).join('') + etr10.map(f => chemin(f.geometry, 1)).join('');

  const r = v => Math.round(v * 10) / 10;
  const lieux = {};
  for (const l of L) {
    const b = boites[l.id];
    lieux[l.id] = { n: l.n, t: l.t, x: r(X(l.lon < LON0 ? l.lon + 360 : l.lon)), y: r(Y(l.lat)), z: l.z, ...(l.zx && { zx: l.zx }), ...(l.gauche && { gauche: 1 }), ...(l.s && { s: l.s }), ...(l.g && { g: l.g }), ...(l.a.length && { a: l.a }),
      ...(b && l.t !== 'mer' && { b: [r(X(b[0])), r(Y(b[3])), r(X(b[2])), r(Y(b[1]))] }) };
  }
  for (const id of Object.keys(formes)) if (!lieux[id]) throw new Error('forme sans lieu : ' + id);
  const vues = Object.fromEntries(Object.entries(VUES).map(([k, [n, [o, s, e, nn]]]) => [k, [n, [r(X(o)), r(Y(nn)), r(X(e) - X(o)), r(Y(s) - Y(nn))]]]));
  const js = `// Généré par scripts/construire-carte.js à partir de Natural Earth (domaine public). Ne pas modifier à la main.\n` +
    `window.CARTE = ${JSON.stringify({ w: Math.round(W), h: Math.round(H), terre, formes, lieux, vues })};\n`;
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'carte.js'), js);
  console.log(`public/carte.js : ${Math.round(js.length / 1024)} Ko, ${Object.keys(lieux).length} lieux, ${Object.keys(formes).length} formes`);
})().catch(e => { console.error(e); process.exit(1); });
