'use strict';
// ── Données ─────────────────────────────────────────────
const THEMES = [
  ['Principes et valeurs de la République', { devise: 3, laicite: 2, sit1: 6 }],
  ['Système institutionnel et politique', { democratie: 3, orga: 2, europe: 1 }],
  ['Droits et devoirs', { droits: 2, devoirs: 3, sit2: 6 }],
  ['Histoire, géographie et culture', { histoire: 3, geo: 3, patrimoine: 2 }],
  ['Vivre dans la société française', { installer: 1, soins: 1, travailler: 1, parental: 1 }],
];
// Dernière vérification des sources officielles (aussi dans le README ; voir « Keeping up to date » dans CLAUDE.md).
// Un an plus tard, l'accueil prévient que le contenu est peut-être dépassé.
const VERIFIE = '2026-12-19';
const verifieLe = new Date(VERIFIE + 'T12:00').toLocaleDateString('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});
const DUREE = 45 * 60 * 1000,
  SEUIL = 32;
const themeDe = (n) => THEMES.findIndex((t) => n in t[1]);
const hash = (s) => {
  let h = 5381;
  for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return h.toString(36);
};
// Un choix est un texte, ou [texte, note, liens] : une mauvaise réponse peut porter une note (« Débarquement en Normandie »),
// et tout choix des liens, vers une date de la frise (« #debarquement », « #- » pour aucune), un lieu de la carte (« @normandie »)
// ou une case du schéma des institutions (« %senat »).
// Les lieux et les cases après le premier, sur la bonne réponse, sont des repères montrés avec elle (la région d'un chef-lieu…)
const choixLu = (x) => {
  const [t, ...r] = [].concat(x),
    liens = (c) => r.filter((s) => s.startsWith(c)).map((s) => s.slice(1)),
    lieux = liens('@'),
    inst = liens('%');
  return {
    t,
    note: r.find((s) => !/^[#@%]/.test(s)),
    date: r.find((s) => s.startsWith('#'))?.slice(1),
    lieu: lieux[0],
    reperes: lieux.slice(1),
    inst: inst[0],
    instCtx: inst.slice(1),
  };
};
const QS = [...window.CONNAISSANCES, ...window.SITUATIONS].map(([n, t, a, w, p, e, m]) => {
  const cs = [a, ...w].map(choixLu),
    par = (k) => Object.fromEntries(cs.filter((c) => c[k]).map((c) => [c.t, c[k]]));
  return {
    id: hash(t),
    n,
    t,
    a: cs[0].t,
    w: cs.slice(1).map((c) => c.t),
    no: par('note'),
    date: par('date'),
    lieu: par('lieu'),
    reperes: cs[0].reperes,
    inst: par('inst'),
    instCtx: cs[0].instCtx,
    p,
    e,
    m,
    th: themeDe(n),
    sit: n.startsWith('sit'),
  };
});
const parId = Object.fromEntries(QS.map((q) => [q.id, q]));

// ── Sauvegarde locale ───────────────────────────────────
const CLE = 'examen-civique-1';
const S = { prog: {}, exams: [], exam: null, opt: { nb: '10', corr: true, ambiance: 'sobre', son: true } };
let ses = null; // séance d'entraînement en cours, gardée elle aussi : le téléphone peut recharger l'appli à tout moment
try {
  const v = JSON.parse(localStorage.getItem(CLE));
  if (v) {
    if (v.ses?.file.every((id) => parId[id]))
      ses = { ...v.ses, file: v.ses.file.map((id) => parId[id]), r2: new Set(v.ses.r2) };
    Object.assign(S.opt, v.opt);
    S.prog = v.prog || {};
    S.exams = v.exams || [];
    S.exam = v.exam || null;
    S.v = v.v;
  } else S.v = 2;
} catch {}
// Anciens réglages, retirés : on répond toujours d'abord à voix haute, avec les mises en situation (elles sont à l'examen)
for (const k of ['voix', 'quoi', 'themes', 'sit']) delete S.opt[k];
if (!['10', '20', '40'].includes(S.opt.nb)) S.opt.nb = '10';
if (S.exam && !S.exam.qs.every((x) => parId[x.id])) S.exam = null;
const sauver = () => {
  try {
    localStorage.setItem(
      CLE,
      JSON.stringify({ ...S, ses: ses && { ...ses, file: ses.file.map((q) => q.id), r2: [...ses.r2] } }),
    );
  } catch {}
};
FETE.regler(() => ({ on: S.opt.ambiance === 'ludique', son: S.opt.son }));
// « Réduire les mouvements » : la carte change de vue d'un coup, sans glisser. Par défaut, le réglage du téléphone.
const mouvementsSysteme = matchMedia('(prefers-reduced-motion: reduce)');
const calme = () => S.opt.calme ?? mouvementsSysteme.matches;
const appliquerCalme = () => document.documentElement.classList.toggle('calme', calme());
appliquerCalme();
mouvementsSysteme.addEventListener?.('change', appliquerCalme);
// su = « Je la savais » ; juste = bonne réponse, sans avis ; choix = juste mais marquée « À revoir » ; faux = erreur
const aRevoir = (q) => ['faux', 'choix'].includes(S.prog[q.id]?.s);
function noter(q, juste, su) {
  // su : true, false ou null (pas d'avis)
  const avant = S.prog[q.id]?.s;
  S.prog[q.id] = {
    s: !juste
      ? 'faux'
      : su === true
        ? 'su'
        : su === false
          ? 'choix'
          : ['su', 'choix'].includes(avant)
            ? avant
            : 'juste',
    d: Date.now(),
  };
}
// Anciennes versions : les bonnes réponses d'examen blanc étaient classées « À revoir » par erreur
if (!S.v) {
  for (const p of Object.values(S.prog))
    if (p.s === 'choix' && S.exams.some((x) => Math.abs(x.d - p.d) < 1000)) p.s = 'juste';
  S.v = 2;
  sauver();
}

// ── Outils ──────────────────────────────────────────────
const app = document.getElementById('app');
function h(tag, at, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k in e && typeof v === 'boolean') e[k] = v;
    else e.setAttribute(k, v);
  }
  // espaces insécables : « » : ; ? ! ne passent jamais seuls à la ligne
  e.append(
    ...kids
      .flat()
      .filter((x) => x != null && x !== false)
      .map((x) => (typeof x === 'string' ? x.replace(/ (?=[»:;?!])/g, '\u00a0').replace(/« /g, '«\u00a0') : x)),
  );
  return e;
}
const melange = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const choixDe = (q) => melange([q.a, ...q.w]);
const btn = (txt, f, cls = '') => h('button', { class: 'btn ' + cls, type: 'button', onclick: f }, txt);
const aller = (r) => {
  if (location.hash === '#/' + r) rendre();
  else location.hash = '#/' + r;
};
const fermer = (nom, f) => h('button', { class: 'fermer', type: 'button', 'aria-label': nom, onclick: f }, '✕');
const page = (...k) => {
  document.body.classList.remove('jeu');
  app.replaceChildren(...k.flat().filter(Boolean));
  scrollTo(0, 0);
  app.focus({ preventScroll: true });
};
const pageJeu = (...k) => {
  page(...k);
  document.body.classList.add('jeu');
}; // sans la barre de navigation
const note = (q, o) => o !== q.a && q.no[o] && h('span', { class: 'onote' }, q.no[o]); // ce que désigne vraiment une mauvaise réponse
const ref = (q) => (q.p ? `Livret du citoyen, p. ${q.p}` : 'Hors livret');
// Après une réponse : la carte si la question porte sur un lieu, le schéma si elle porte sur une institution, la frise si la réponse est une année
const illustration = (q, choix) => {
  const l = CarteVue.pour(q),
    i = !l && InstitutionsVue.pour(q),
    d = !l && !i && FriseVue.pour(q);
  return l
    ? CarteVue.creer({ focus: l, choix })
    : i
      ? InstitutionsVue.creer({ focus: i, choix })
      : d
        ? FriseVue.creer({ focus: d, choix })
        : null;
};
const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

// ── Accueil ─────────────────────────────────────────────
let installer = null;
addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installer = e;
  if (!location.hash.slice(2)) rendre();
});
const installee = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;

const demarrer = (file) => {
  ses = { file, fait: 0, r: { su: 0, juste: 0, revoir: 0 }, r2: new Set() };
  sauver();
  aller('entrainement/session');
};
// Combien de questions d'une liste sont acquises, justes ou à revoir
function bilan(qs) {
  const c = { su: 0, juste: 0, revoir: 0 };
  for (const q of qs) {
    const p = S.prog[q.id];
    if (p) c[aRevoir(q) ? 'revoir' : p.s]++;
  }
  return c;
}
const barre = (c, n) =>
  h(
    'span',
    { class: 'stats', 'aria-hidden': 'true' },
    ['su', 'juste', 'revoir']
      .filter((k) => c[k])
      .map((k) => h('i', { class: 's-' + k, style: `width:${(100 * c[k]) / n}%` })),
  );
// La légende de la barre, avec les nombres : « 12 acquises · 30 justes · 5 à revoir · 275 jamais vues »
const chiffres = (c, n) =>
  h(
    'span',
    { class: 'key' },
    [
      ['su', 'acquise', 'acquises'],
      ['juste', 'juste', 'justes'],
      ['revoir', 'à revoir', 'à revoir'],
      ['neuf', 'jamais vue', 'jamais vues'],
    ].map(([k, un, plus]) => {
      const v = k === 'neuf' ? n - c.su - c.juste - c.revoir : c[k];
      return v > 0 && h('span', {}, h('i', { class: 's-' + k }), `${v} ${v > 1 ? plus : un}`);
    }),
  );
const mode = (titre, texte, f, cls = '', ...k) =>
  h('button', { class: 'mode ' + cls, type: 'button', onclick: f }, h('strong', {}, titre), h('span', {}, texte), ...k);
function accueil() {
  const debut = !Object.keys(S.prog).length && !S.exams.length,
    rev = QS.filter(aRevoir),
    c = bilan(QS);
  page(
    h(
      'header',
      { class: 'hero' },
      h('img', { src: 'logo.svg', alt: '', width: '85', height: '110' }),
      h('div', {}, h('h1', {}, 'Examen Civique'), h('p', {}, 'Entraînement non officiel pour la naturalisation')),
    ),
    Date.now() - new Date(VERIFIE + 'T12:00') > 365 * 24 * 3600 * 1000 &&
      h(
        'p',
        { class: 'note' },
        `Le contenu a été vérifié pour la dernière fois le ${verifieLe}. L’examen a peut-être changé depuis : comparez avec les `,
        h('a', { href: '#/infos' }, 'sources officielles'),
        '.',
      ),
    ses && !S.exam
      ? mode(
          'Reprendre la séance',
          `Encore ${ses.file.length} question${ses.file.length > 1 ? 's' : ''}`,
          () => aller('entrainement/session'),
          'fort',
        )
      : S.exam
        ? mode(
            'Reprendre l’examen blanc',
            `Temps restant : ${mmss(S.exam.fin - (S.exam.pause || Date.now()))}`,
            () => aller('examen/passer'),
            'fort',
          )
        : rev.length > 0 &&
          mode(
            `Revoir ${Math.min(rev.length, 20)} question${rev.length > 1 ? 's' : ''}`,
            'Vos erreurs et les questions que vous avez marquées',
            () => demarrer(prioriser(rev, 20)),
            'fort',
          ),
    // Puis l'entraînement, puis l'examen blanc ; au tout début, l'entraînement est le bouton principal
    mode(
      'S’entraîner par thème',
      debut ? 'Un thème ou tous, 10, 20 ou 40 questions' : `Vos ${QS.length} questions :`,
      () => aller('entrainement'),
      debut ? (ses ? '' : 'fort') : 'progres',
      !debut && barre(c, QS.length),
      !debut && chiffres(c, QS.length),
    ),
    !S.exam && mode('Examen blanc', '40 questions en 45 minutes, comme à l’examen officiel', () => aller('examen')),
    !installee() &&
      h(
        'details',
        { class: 'carte', open: debut },
        h('summary', {}, 'Installer sur votre téléphone'),
        installer &&
          btn('Installer l’application', async () => {
            installer.prompt();
            await installer.userChoice;
            installer = null;
            rendre();
          }),
        h(
          'ul',
          {},
          h('li', {}, h('b', {}, 'iPhone : '), 'dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».'),
          h(
            'li',
            {},
            h('b', {}, 'Android : '),
            'dans Chrome, ouvrez le menu ⋮, puis « Installer l’application » ou « Ajouter à l’écran d’accueil ».',
          ),
        ),
        h(
          'p',
          { class: 'small soft' },
          'Sur iPhone, installez-la avant de commencer : les progrès enregistrés dans Safari n’apparaissent pas dans l’application installée.',
        ),
      ),
    S.exams.length > 0 &&
      h(
        'section',
        {},
        h('h2', {}, 'Vos examens blancs'),
        h(
          'div',
          { class: 'carte' },
          h(
            'table',
            {},
            h(
              'tbody',
              {},
              S.exams.slice(0, 5).map((x) =>
                h(
                  'tr',
                  {},
                  h(
                    'td',
                    {},
                    new Date(x.d).toLocaleString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                    }),
                  ),
                  h('td', {}, h('b', { class: x.s >= SEUIL ? 'vert' : '' }, `${x.s}/40`)),
                ),
              ),
            ),
          ),
        ),
      ),
    mode(
      'Infos et partage',
      'Partager l’application, sources officielles, réglages, vos données',
      () => aller('infos'),
      'discret',
    ),
  );
}

// ── Préférences : rarement changées, donc en bas de page et en petit ──
const ICONES = {
  son: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11',
  muet: 'M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5',
  coche: 'M5 12.5l4.5 4.5L19 7.5',
  marque: 'M7 4h10v16l-5-4-5 4z',
};
const icone = (d) => {
  const s = h('span', { class: 'ic' });
  s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  return s;
};
function preferences() {
  const o = S.opt,
    son = h('span', {});
  const bouton = () => {
    const b = h(
      'button',
      {
        class: 'icone',
        type: 'button',
        'aria-label': 'Sons',
        title: 'Sons',
        'aria-pressed': String(o.son),
        onclick: () => {
          o.son = !o.son;
          sauver();
          b.setAttribute('aria-pressed', String(o.son));
          b.replaceChildren(icone(o.son ? ICONES.son : ICONES.muet));
          FETE.jouer('juste');
        },
      },
      icone(o.son ? ICONES.son : ICONES.muet),
    );
    return b;
  };
  const majSon = () => son.replaceChildren(...(o.ambiance === 'ludique' ? [bouton()] : []));
  majSon();
  return h(
    'section',
    {},
    h('h2', {}, 'Préférences'),
    h(
      'div',
      { class: 'carte prefs' },
      h(
        'label',
        { class: 'ligne' },
        h(
          'span',
          {},
          'Réduire les mouvements',
          h('span', { class: 'small soft bloc' }, 'La carte change de vue sans glisser'),
        ),
        h('input', {
          type: 'checkbox',
          role: 'switch',
          class: 'switch',
          checked: calme(),
          onchange: (e) => {
            o.calme = e.target.checked;
            sauver();
            appliquerCalme();
          },
        }),
      ),
      h(
        'div',
        { class: 'ligne' },
        h('span', { id: 'l-amb' }, 'Ambiance'),
        h(
          'div',
          { class: 'amb' },
          h(
            'div',
            { class: 'seg petit', role: 'radiogroup', 'aria-labelledby': 'l-amb' },
            [
              ['sobre', 'Sobre'],
              ['ludique', 'Ludique'],
            ].map(([v, t]) =>
              h(
                'label',
                {},
                h('input', {
                  type: 'radio',
                  name: 'ambiance',
                  value: v,
                  checked: o.ambiance === v,
                  onchange: (e) => {
                    o.ambiance = v;
                    sauver();
                    majSon();
                    if (v === 'ludique') {
                      FETE.jouer('juste');
                      FETE.eclat(e.target.parentNode);
                    }
                  },
                }),
                t,
              ),
            ),
          ),
          son,
        ),
      ),
    ),
  );
}

// ── Entraînement ────────────────────────────────────────
// Toucher un thème, ou « Tous les thèmes », lance la séance : il ne reste qu'à régler le nombre de questions
function reglages() {
  const o = S.opt,
    rev = QS.filter(aRevoir);
  const ligne = (nom, qs, legende) => {
    const c = bilan(qs);
    return h(
      'button',
      { class: 'theme', type: 'button', onclick: () => demarrer(prioriser(qs, +o.nb)) },
      h(
        'span',
        { class: 'corps' },
        h(
          'span',
          { class: 'top' },
          h('b', {}, nom),
          h('span', { class: 'small soft' }, `${c.su + c.juste}/${qs.length}`),
        ),
        barre(c, qs.length),
        legende && chiffres(c, qs.length),
      ),
      h('span', { class: 'fleche', 'aria-hidden': 'true' }, '›'),
    );
  };
  page(
    h('h1', {}, 'Entraînement'),
    h(
      'fieldset',
      { class: 'groupe' },
      h('legend', {}, 'Questions par séance'),
      h(
        'div',
        { class: 'seg' },
        ['10', '20', '40'].map((v) =>
          h(
            'label',
            {},
            h('input', {
              type: 'radio',
              name: 'nb',
              value: v,
              checked: o.nb === v,
              onchange: () => {
                o.nb = v;
                sauver();
              },
            }),
            v,
          ),
        ),
      ),
    ),
    h(
      'div',
      { class: 'carte themes' },
      ligne('Tous les thèmes', QS, Object.keys(S.prog).length > 0),
      THEMES.map(([nom], i) =>
        ligne(
          nom,
          QS.filter((q) => q.th === i),
        ),
      ),
    ),
    Object.keys(S.prog).length > 0 &&
      h(
        'p',
        { class: 'small soft' },
        h('b', {}, 'Acquises'),
        ' : vous avez répondu « Je la savais ». ',
        h('b', {}, 'Justes'),
        ' : bonne réponse, sans plus. ',
        h('b', {}, 'À revoir'),
        ' : vos erreurs et les questions marquées.',
      ),
    rev.length > 0 &&
      mode(
        'Seulement les questions à revoir',
        `${rev.length} question${rev.length > 1 ? 's' : ''} : vos erreurs et celles que vous avez marquées`,
        () => demarrer(prioriser(rev, +o.nb)),
      ),
    preferences(),
  );
}
function prioriser(qs, n) {
  // surtout des nouvelles ; un tiers environ d'erreurs et de « À revoir », réparties dans la séance, pas au début
  const rang = { faux: 0, choix: 1, juste: 3, su: 4 },
    ordre = (l) =>
      melange(l).sort((a, b) => {
        const p = S.prog[a.id],
          r = S.prog[b.id];
        return rang[p.s] - rang[r.s] || p.d - r.d;
      });
  const rev = ordre(qs.filter(aRevoir)),
    neuves = melange(qs.filter((q) => !S.prog[q.id])),
    vues = ordre(qs.filter((q) => S.prog[q.id] && !aRevoir(q)));
  n = Math.min(n, qs.length);
  const nr = Math.min(rev.length, Math.max(Math.ceil(n / 3), n - neuves.length)); // plus de « À revoir » s'il ne reste pas assez de nouvelles
  const base = [...neuves, ...vues].slice(0, n - nr),
    file = [...base];
  rev.slice(0, nr).forEach((q, k) => file.splice(Math.round(((k + 1) * base.length) / (nr + 1)) + k, 0, q)); // jamais en tête quand il y a des nouvelles
  return file;
}
function session() {
  if (!ses) return aller('entrainement');
  if (!ses.file.length) return finSession();
  const q = ses.file[0],
    opts = choixDe(q);
  const zone = h('div', { 'aria-live': 'polite' });
  const entete = h(
    'div',
    { class: 'bar' },
    fermer('Terminer la séance', () => {
      if (ses.fait) finSession();
      else {
        ses = null;
        sauver();
        aller('');
      }
    }),
    h(
      'div',
      { class: 'stats', 'aria-hidden': 'true' },
      h('i', { class: 's-juste', style: `width:${(100 * ses.fait) / (ses.fait + ses.file.length)}%` }),
    ),
    h('span', { class: 'small' }, `Encore ${ses.file.length}`),
  );
  const suite = (juste, su) => {
    noter(q, juste, su);
    sauver();
    if (!ses.r2.has(q.id)) {
      ses.r2.add(q.id);
      ses.fait++;
      ses.r[aRevoir(q) ? 'revoir' : S.prog[q.id].s]++;
    }
    ses.file.shift();
    if (!juste) ses.file.splice(Math.min(5, ses.file.length), 0, q); // revient un peu plus tard
    sauver();
    session();
  };
  const montrer = () => {
    const bs = opts.map((o) =>
      h('button', { class: 'opt', type: 'button', onclick: () => repondre(o) }, h('span', {}, o)),
    );
    const suites = h('div', {});
    zone.replaceChildren(h('div', { class: 'opts' }, bs), suites);
    function repondre(o) {
      const juste = o === q.a;
      ses.serie = juste ? (ses.serie || 0) + 1 : 0;
      bs.forEach((b, i) => {
        b.disabled = true;
        const n = note(q, opts[i]);
        if (n) b.firstChild.append(n);
        if (opts[i] === q.a) {
          b.classList.add('good');
          b.append(h('small', {}, 'Bonne réponse'));
        } else if (opts[i] === o) {
          b.classList.add('bad');
          b.append(h('small', {}, 'Votre choix'));
        }
      });
      const palier = FETE.on() && juste && ses.serie % 5 === 0; // 5, 10, 15… : médaille qui passe, rien dans le retour
      const serie = palier && h('p', { class: 'vh' }, `${ses.serie} bonnes réponses d’affilée.`);
      const fb = h(
        'div',
        { class: 'fb ' + (juste ? 'ok' : 'ko') },
        h('p', {}, h('b', {}, juste ? 'C’est juste.' : 'Ce n’est pas la bonne réponse.')),
        serie,
        q.e && h('p', {}, q.e),
        h('p', { class: 'small soft' }, ref(q)),
      );
      const plan = illustration(q, o);
      if (!juste)
        suites.replaceChildren(
          fb,
          btn('Continuer', () => suite(false), 'main'),
        );
      else {
        // Ces deux boutons servent surtout de « suivante » : pas de son. En « Ludique », une étiquette monte du bouton choisi
        // (« ✓ Acquise », ou un marque-page « Notée à revoir ») et reste lisible environ une seconde pendant que la question suivante arrive.
        let parti = false; // un seul clic compte
        const choisir = (b, su, ic, txt) => {
          if (parti) return;
          parti = true;
          FETE.envol(b, icone(ic), txt);
          if (!FETE.on() || calme()) return suite(true, su);
          setTimeout(() => suite(true, su), 250);
        };
        const revoir = btn('À revoir', () => choisir(revoir, false, ICONES.marque, 'Notée à revoir'));
        const savais = btn('Je la savais', () => choisir(savais, true, ICONES.coche, 'Acquise'), 'main');
        suites.replaceChildren(fb, h('div', { class: 'duo' }, revoir, savais));
      }
      if (juste) {
        FETE.jouer(palier ? 'serie' : 'juste');
        FETE.pop(bs[opts.indexOf(q.a)]);
        if (palier) FETE.medaille(ses.serie);
        else FETE.eclat(bs[opts.indexOf(q.a)], 16);
      } else {
        FETE.jouer('faux');
        FETE.secouer(bs[opts.indexOf(o)]);
      }
      if (plan) fb.after(plan);
      suites.scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
    }
  };
  pageJeu(
    entete,
    h('p', { class: 'tag' }, THEMES[q.th][0] + (q.sit ? ' · Mise en situation' : '')),
    h('p', { class: 'q', role: 'heading', 'aria-level': '1' }, q.t),
    zone,
  );
  const propositions = /proposition/i.test(q.t); // « Quelle proposition est correcte ? » : la réponse dépend des choix
  const aide = q.sit
    ? 'Que dit la règle, et pourquoi ?'
    : q.m
      ? 'Plusieurs réponses sont possibles : donnez au moins un exemple.'
      : propositions && 'Dites-le à voix haute.';
  zone.append(
    h(
      'div',
      { class: 'say' },
      h(
        'p',
        {},
        h('b', {}, propositions && !q.sit ? 'Que savez-vous sur ce sujet ?' : 'Dites votre réponse à voix haute.'),
      ),
      aide && h('p', { class: 'small' }, aide),
    ),
    btn('Voir les choix', montrer, 'main'),
  );
}
function finSession() {
  const { r, fait } = ses;
  ses = null;
  sauver();
  const ligne = (t, n) => h('tr', {}, h('td', {}, t), h('td', {}, String(n)));
  const parfait = FETE.on() && fait >= 3 && !r.revoir;
  page(
    h('h1', {}, 'Séance terminée'),
    parfait && h('p', { class: 'bravo' }, 'Sans faute !'),
    h('p', {}, fait > 1 ? `${fait} questions travaillées, résultat au premier essai :` : 'Une question travaillée :'),
    h(
      'div',
      { class: 'carte' },
      h(
        'table',
        {},
        h('tbody', {}, ligne('Acquises', r.su), r.juste > 0 && ligne('Justes', r.juste), ligne('À revoir', r.revoir)),
      ),
    ),
    btn('Nouvelle séance', () => aller('entrainement'), 'main'),
    btn('Accueil', () => aller('')),
  );
  if (parfait) {
    FETE.jouer('reussi');
    FETE.pluie();
  } else FETE.jouer('fin');
}

// ── Examen blanc ────────────────────────────────────────
let tic = null,
  vientDeValider = false;
function introExamen() {
  if (S.exam) return aller('examen/passer');
  const indice = h('p', { class: 'small soft' }),
    aide = () => {
      indice.textContent = S.opt.corr ? 'Le chrono s’arrête pendant chaque correction.' : 'Comme à l’examen officiel.';
    };
  aide();
  page(
    h('h1', {}, 'Examen blanc'),
    h(
      'ul',
      {},
      h('li', {}, '40 questions en 45 minutes'),
      h('li', {}, '32 bonnes réponses pour réussir'),
      h('li', {}, 'Une réponse validée est définitive'),
      h('li', {}, 'Une question passée revient à la fin'),
    ),
    h(
      'p',
      { class: 'note' },
      h('b', {}, 'Attention : '),
      'valider sans choisir de réponse compte comme une erreur, ici et à l’examen officiel.',
    ),
    h(
      'fieldset',
      { class: 'carte' },
      h('legend', {}, 'Corrections'),
      h(
        'div',
        { class: 'seg' },
        [
          [true, 'Après chaque question'],
          [false, 'À la fin'],
        ].map(([v, t]) =>
          h(
            'label',
            {},
            h('input', {
              type: 'radio',
              name: 'corr',
              checked: S.opt.corr === v,
              onchange: () => {
                S.opt.corr = v;
                sauver();
                aide();
              },
            }),
            t,
          ),
        ),
      ),
      indice,
    ),
    btn(
      'Commencer',
      () => {
        const qs = [];
        for (const [, plan] of THEMES)
          for (const [n, k] of Object.entries(plan)) qs.push(...melange(QS.filter((q) => q.n === n)).slice(0, k));
        S.exam = {
          debut: Date.now(),
          fin: Date.now() + DUREE,
          qs: melange(qs).map((q) => ({ id: q.id, o: choixDe(q), r: null, v: false })),
          file: [...Array(40).keys()],
          sel: null,
          corr: S.opt.corr,
          montre: null,
          pause: null,
        };
        sauver();
        aller('examen/passer');
      },
      'main',
    ),
  );
}
const abandon = () =>
  fermer('Abandonner l’examen', () => {
    if (confirm('Abandonner cet examen blanc ? Il ne sera pas enregistré.')) {
      S.exam = null;
      sauver();
      aller('');
    }
  });
const etat = (X, x) =>
  !x.v ? (x.p ? 'p' : '') : !X.corr ? 'd' : x.r === null ? 'n' : x.r === parId[x.id].a ? 'ok' : 'ko';
const entete = (X, temps, i) => [
  h(
    'div',
    { class: 'bar' },
    abandon(),
    temps,
    h('span', { class: 'small' }, `${X.qs.filter((x) => x.v).length}/40 validées`),
  ),
  h(
    'div',
    { class: 'dots', 'aria-hidden': 'true' },
    X.qs.map((x, k) => h('i', { class: etat(X, x) + (k === i ? ' c' : '') })),
  ),
];
// Correction immédiate : le chronomètre est en pause
function correction(X) {
  clearInterval(tic);
  const it = X.qs[X.montre],
    q = parId[it.id],
    e = etat(X, it),
    frais = vientDeValider;
  vientDeValider = false;
  const suite = () => {
    X.fin += Date.now() - X.pause;
    X.pause = X.montre = null;
    sauver();
    examen();
  };
  pageJeu(
    entete(
      X,
      h('span', { class: 'time' }, mmss(X.fin - X.pause), h('span', { class: 'small soft' }, ' en pause')),
      X.montre,
    ),
    h('p', { class: 'q', role: 'heading', 'aria-level': '1' }, q.t),
    h(
      'div',
      { class: 'opts' },
      it.o.map((o) =>
        h(
          'div',
          { class: 'opt fixe ' + (o === q.a ? 'good' : o === it.r ? 'bad' : '') },
          h('span', {}, o, note(q, o)),
          o === q.a ? h('small', {}, 'Bonne réponse') : o === it.r && h('small', {}, 'Votre choix'),
        ),
      ),
    ),
    h(
      'div',
      { class: 'fb ' + e, role: 'status' },
      h(
        'p',
        {},
        h(
          'b',
          {},
          { ok: 'C’est juste.', ko: 'Ce n’est pas la bonne réponse.', n: 'Vous n’avez pas choisi de réponse.' }[e],
        ),
      ),
      q.e && h('p', {}, q.e),
      h('p', { class: 'small soft' }, ref(q)),
    ),
    illustration(q, it.r),
    btn(X.file.length ? 'Question suivante' : 'Voir le résultat', suite, 'main'),
  );
  if (frais && e === 'ok') {
    FETE.jouer('juste');
    FETE.pop(app.querySelector('.opt.good'));
    FETE.eclat(app.querySelector('.opt.good'));
  } else if (frais && e === 'ko') {
    FETE.jouer('faux');
    FETE.secouer(app.querySelector('.opt.bad'));
  }
}
function examen() {
  const X = S.exam;
  if (!X) return aller('examen');
  if (X.montre != null) return correction(X);
  if (Date.now() >= X.fin || !X.file.length) return finExamen();
  const i = X.file[0],
    it = X.qs[i],
    q = parId[it.id];
  const temps = h('span', { class: 'time', role: 'timer' });
  const maj = () => {
    const ms = X.fin - Date.now();
    if (ms <= 0) return finExamen();
    temps.textContent = mmss(ms);
    temps.classList.toggle('low', ms < 5 * 60000);
  };
  const avancer = () => {
    X.sel = null;
    sauver();
    examen();
  };
  pageJeu(
    entete(X, temps, i),
    h('p', { class: 'q', role: 'heading', 'aria-level': '1' }, q.t),
    h('p', { class: 'tag' }, 'Sélectionnez la bonne réponse'),
    h(
      'div',
      { class: 'opts', role: 'radiogroup', 'aria-label': 'Réponses' },
      it.o.map((o) =>
        h(
          'label',
          { class: 'opt' },
          h('input', {
            type: 'radio',
            name: 'r',
            checked: X.sel === o,
            onchange: () => {
              X.sel = o;
              sauver();
            },
          }),
          h('span', {}, o),
        ),
      ),
    ),
    h(
      'div',
      { class: X.file.length > 1 ? 'duo' : '' },
      X.file.length > 1 &&
        btn('Passer', () => {
          it.p = true;
          X.file.push(X.file.shift());
          avancer();
        }),
      btn(
        'Valider',
        () => {
          it.r = X.sel;
          it.v = true;
          X.file.shift();
          if (X.corr) {
            X.montre = i;
            X.pause = Date.now();
            vientDeValider = true;
          }
          avancer();
        },
        'main',
      ),
    ),
  );
  clearInterval(tic);
  tic = setInterval(maj, 500);
  maj();
}
let dernier = null;
function finExamen() {
  clearInterval(tic);
  const X = S.exam;
  const det = X.qs.map((x) => ({ q: parId[x.id], r: x.r, v: x.v, ok: x.v && x.r === parId[x.id].a }));
  det.forEach((x) => {
    if (x.v) noter(x.q, x.ok, null);
  });
  dernier = { det, s: det.filter((x) => x.ok).length, duree: Math.min(DUREE, DUREE - (X.fin - Date.now())) };
  S.exams = [{ d: Date.now(), s: dernier.s }, ...S.exams].slice(0, 30);
  S.exam = null;
  sauver();
  history.replaceState(null, '', '#/examen/resultat');
  resultat();
}
function resultat() {
  if (!dernier) return aller('');
  const { det, s, duree } = dernier,
    rates = det.filter((x) => !x.ok),
    fete = FETE.on(),
    anim = fete && !dernier.vu;
  dernier.vu = true;
  const score = h('p', { class: 'score', 'aria-hidden': anim ? 'true' : null }, `${anim ? 0 : s}/40`);
  const titre = h(
    'div',
    { class: anim ? 'attente' : '' },
    h(
      'h1',
      {},
      anim && h('span', { class: 'sr' }, `${s}/40. `),
      s >= SEUIL ? 'Examen blanc réussi' : 'Pas encore réussi',
    ),
    h(
      'p',
      {},
      s >= SEUIL
        ? `Il fallait 32 bonnes réponses. Temps utilisé : ${mmss(duree)}.`
        : `Il manque ${SEUIL - s} bonne${SEUIL - s > 1 ? 's' : ''} réponse${SEUIL - s > 1 ? 's' : ''} pour atteindre 32. Temps utilisé : ${mmss(duree)}.`,
    ),
  );
  const hero = h('header', { class: 'hero bilan' + (fete && !anim && s >= SEUIL ? ' reussi' : '') }, score, titre);
  // Ambiance ludique : jauge jusqu'au seuil de 32, puis points bonus au-delà
  const plein = h('i', { class: 'plein' }),
    bonus = h('i', { class: 'bonus' }),
    etiq = h('span', { class: 'etiq' });
  const jauge =
    fete &&
    h(
      'div',
      { class: 'jauge', 'aria-hidden': 'true' },
      h('div', { class: 'rail' }, plein, bonus, h('b', { class: 'seuil' })),
      h('div', { class: 'legende' }, h('span', {}, 'Réussite : 32'), etiq),
    );
  const afficher = (i) => {
    score.textContent = `${i}/40`;
    plein.style.width = `${(100 * Math.min(i, SEUIL)) / 40}%`;
    bonus.style.width = `${(100 * Math.max(0, i - SEUIL)) / 40}%`;
    etiq.textContent = i === 40 ? 'Sans faute !' : i > SEUIL ? `+${i - SEUIL} en bonus` : '';
    jauge.classList.toggle('ok', i >= SEUIL);
  };
  if (fete) afficher(anim ? 0 : s);
  if (anim) {
    let passe = false;
    const finir = FETE.compter(
      score,
      s,
      SEUIL,
      (i, saut) => {
        afficher(i);
        if (i >= SEUIL && !passe) {
          passe = true;
          hero.classList.add('reussi');
          FETE.jouer('reussi');
          FETE.pop(score);
          FETE.eclat(score, 36);
        } else if (!saut && i > SEUIL) {
          FETE.jouer('bonus', i - SEUIL - 1);
          FETE.pop(etiq);
          FETE.eclat(etiq, 8);
        } else if (!saut) FETE.jouer('tic', i);
      },
      () => {
        titre.classList.remove('attente');
        if (s >= SEUIL) {
          FETE.pluie();
          FETE.jouer('applaudir', (s - SEUIL) / (40 - SEUIL));
          if (s >= 38) FETE.feux([4, 6, 9][s - 38]);
        } else FETE.jouer('fin');
      },
    );
    hero.addEventListener('click', finir);
  }
  page(
    hero,
    jauge,
    h(
      'div',
      { class: 'carte' },
      h(
        'table',
        {},
        h(
          'tbody',
          {},
          THEMES.map((t, i) => {
            const l = det.filter((x) => x.q.th === i);
            return h('tr', {}, h('td', {}, t[0]), h('td', {}, `${l.filter((x) => x.ok).length}/${l.length}`));
          }),
        ),
      ),
    ),
    rates.length > 0 && btn('S’entraîner sur ces erreurs', () => demarrer(melange(rates.map((x) => x.q))), 'main'),
    btn('Accueil', () => aller('')),
    rates.length > 0 &&
      h(
        'section',
        {},
        h('h2', {}, 'Corrections'),
        rates.map(({ q, r }) =>
          h(
            'div',
            { class: 'err' },
            h('p', {}, h('b', {}, q.t)),
            h('p', { class: 'ko' }, r ? `Votre réponse : ${r}` : 'Pas de réponse', r && note(q, r)),
            h('p', { class: 'ok' }, `Bonne réponse : ${q.a}`),
            q.e && h('p', { class: 'small' }, q.e),
            h('p', { class: 'small soft' }, ref(q)),
          ),
        ),
      ),
  );
}

// ── Repères : ce qu'on consulte, à côté de l'entraînement ──
// Chaque repère a son aperçu : on reconnaît d'un coup d'œil ce qu'on va ouvrir
function reperes() {
  const rep = (route, titre, question, texte, apercu) =>
    h(
      'button',
      { class: 'rep', type: 'button', onclick: () => aller(route) },
      h('span', { class: 'apercu', 'aria-hidden': 'true' }, apercu),
      h(
        'span',
        { class: 'rep-t' },
        h('strong', {}, titre),
        h('span', { class: 'rep-q' }, question),
        h('span', { class: 'small soft' }, texte),
      ),
    );
  // La frise en miniature, comme la vraie : l'année, le point sur la ligne, l'événement (coupé au bord)
  const frise = h(
    'span',
    { class: 'mini-frise' },
    window.FRISE.E.filter((e) => e.z === 1 && e.an >= 1789)
      .slice(0, 7)
      .map((e) => h('span', { class: 'ev' }, h('b', {}, String(e.an)), h('i', {}), h('span', {}, e.t))),
  );
  // Le schéma en miniature, avec les couleurs de la légende : élu, élu par des élus, nommé
  const puce = (cls, t) => h('span', { class: 'in-d ' + cls }, t);
  const schema = h(
    'span',
    { class: 'mini-inst' },
    puce('autre', 'Les citoyens'),
    h('span', { class: 'fl-i' }, 'élisent ↓'),
    h('span', { class: 'ligne-i' }, puce('direct', 'Président'), puce('direct', 'Députés')),
    h('span', { class: 'ligne-i' }, puce('nomme', 'Gouvernement'), puce('indirect', 'Sénateurs')),
  );
  page(
    h('h1', {}, 'Repères'),
    h(
      'p',
      { class: 'small soft' },
      'Pour situer les réponses. Les questions vous y renvoient aussi après chaque réponse.',
    ),
    rep(
      'carte',
      'Carte',
      'Où ?',
      'Régions, outre-mer, fleuves, montagnes',
      CarteVue.creer({ vue: 'metropole', mini: true, noms: false }),
    ),
    rep('frise', 'Frise des dates', 'Quand ?', 'De la Révolution à aujourd’hui', frise),
    rep('institutions', 'Institutions', 'Qui décide ?', 'Qui est élu, qui est nommé, pour combien de temps', schema),
  );
}

// ── Carte ───────────────────────────────────────────────
function carte() {
  const grande = CarteVue.creer({ libre: true, vue: 'metropole' });
  // L'outre-mer, une petite carte par zone, comme dans un atlas
  const ZONES = [
    [
      'antilles',
      'Antilles',
      'Mer des Caraïbes',
      [
        ['Guadeloupe', 'drom'],
        ['Martinique', 'drom'],
        ['Saint-Martin', 'com'],
        ['Saint-Barthélemy', 'com'],
      ],
    ],
    ['guyane', 'Guyane', 'Amérique du Sud, frontière avec le Brésil', [['Guyane', 'drom']]],
    [
      'ocean-indien',
      'Océan Indien',
      'Près de Madagascar',
      [
        ['Mayotte', 'drom'],
        ['La Réunion', 'drom'],
      ],
    ],
    [
      'saint-pierre',
      'Saint-Pierre-et-Miquelon',
      'Atlantique Nord, près du Canada',
      [['Saint-Pierre-et-Miquelon', 'com']],
    ],
    [
      'pacifique',
      'Nouvelle-Calédonie et Wallis',
      'Océan Pacifique',
      [
        ['Nouvelle-Calédonie', 'com'],
        ['Wallis-et-Futuna', 'com'],
      ],
    ],
    ['polynesie', 'Polynésie française', 'Océan Pacifique, avec Tahiti', [['Polynésie française', 'com']]],
  ];
  page(
    h('h1', {}, 'Carte'),
    h(
      'p',
      { class: 'small soft' },
      'Seulement ce que demandent les questions. Glissez pour vous déplacer, pincez pour zoomer.',
    ),
    grande,
    h('h2', {}, 'L’outre-mer d’un coup d’œil'),
    h(
      'div',
      { class: 'atlas' },
      ZONES.map(([vue, titre, ou, terrs]) =>
        h(
          'button',
          {
            class: 'zone',
            type: 'button',
            onclick: () => {
              grande.aller(vue);
              grande.scrollIntoView({ behavior: calme() ? 'auto' : 'smooth', block: 'center' });
            },
          },
          CarteVue.creer({ vue, mini: true, noms: terrs.length > 1 }),
          h('b', {}, titre),
          h('span', { class: 'small soft' }, ou),
          h(
            'span',
            { class: 'terrs' },
            terrs.map(([n, s]) => h('span', {}, h('i', { class: s }), n)),
          ),
        ),
      ),
    ),
    h(
      'p',
      { class: 'legende-carte' },
      h('span', {}, h('i', { class: 'drom' }), 'Département et région d’outre-mer'),
      h('span', {}, h('i', { class: 'com' }), 'Collectivité (la Nouvelle-Calédonie a un statut particulier)'),
    ),
  );
}

// ── Frise ───────────────────────────────────────────────
function frise() {
  const F = window.FRISE,
    grande = FriseVue.creer({ libre: true });
  let cat = null;
  const choisir = (c) => {
    cat = c;
    filtres.querySelectorAll('.cb').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === String(c))));
    grande.filtrer(c);
  };
  // Un jour de l'année : on revient à toutes les catégories si sa date était filtrée
  const voir = (e) => {
    if (cat && e.c !== cat) choisir(null);
    grande.montrer(e);
  };
  const filtres = h(
    'div',
    { class: 'seg-puces', role: 'group', 'aria-label': 'Catégorie' },
    [[null, 'Tout'], ...Object.entries(F.CATS)].map(([c, t]) =>
      h(
        'button',
        {
          type: 'button',
          class: 'cb',
          'data-c': String(c),
          'aria-pressed': String(c === cat),
          onclick: () => choisir(c),
        },
        t,
      ),
    ),
  );
  page(
    h('h1', {}, 'Frise des dates'),
    h('div', { class: 'frise-filtres' }, filtres),
    grande,
    h('h2', {}, 'Les jours de l’année'),
    h(
      'div',
      { class: 'carte jours' },
      F.JOURS.map(([jour, t, , id]) => {
        const e = F.PAR_ID[id];
        return h(
          'button',
          { class: 'jour', type: 'button', onclick: () => voir(e) },
          h('b', {}, jour),
          h('span', {}, t, h('span', { class: 'small soft bloc' }, `Sur la frise : ${e.date}`)),
        );
      }),
    ),
  );
}

// ── Institutions ────────────────────────────────────────
function institutions() {
  const D = h('span', { class: 'in-d direct' }, 'Élu au suffrage direct'),
    Ind = h('span', { class: 'in-d indirect' }, 'Élu par des élus'),
    N = h('span', { class: 'in-d nomme' }, 'Nommé');
  page(
    h('h1', {}, 'Institutions'),
    h('p', { class: 'small soft' }, 'Qui est élu, qui est nommé, pour combien de temps, et à quoi il sert.'),
    h('p', { class: 'in-legende' }, D, Ind, N),
    InstitutionsVue.creer({ libre: true }),
  );
}

// ── À propos ────────────────────────────────────────────
function infos() {
  const a = (u, t) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
  const DG = 'https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/';
  const lien = 'https://examen-civique-prepa.netlify.app/';
  const DEPOT = 'https://github.com/jtheory/examen-civique-prepa';
  const copier = h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: async () => {
        try {
          await navigator.clipboard.writeText(lien);
          copier.textContent = 'Lien copié';
        } catch {
          prompt('Copiez ce lien :', lien);
        }
      },
    },
    'Copier le lien',
  );
  pageJeu(
    h(
      'div',
      { class: 'bar' },
      fermer('Fermer', () => aller('')),
      h('span', {}),
    ),
    h('h1', {}, 'Infos'),
    h('p', {}, 'Une application gratuite et indépendante pour préparer l’examen civique de la naturalisation.'),
    h('h2', {}, 'Partager'),
    h(
      'div',
      { class: 'carte qr' },
      h('img', { src: 'qr.svg', alt: 'QR code de l’application', width: '200', height: '200' }),
      h('p', { class: 'small' }, 'Scannez ce code avec un autre téléphone.'),
    ),
    navigator.share &&
      btn(
        'Envoyer le lien',
        () =>
          navigator
            .share({ title: 'Examen Civique', text: 'Pour préparer l’examen civique de la naturalisation', url: lien })
            .catch(() => {}),
        'main',
      ),
    copier,
    h('h2', {}, 'Sources officielles'),
    h(
      'ul',
      {},
      h(
        'li',
        {},
        a(
          DG + 'questions-de-connaissance-pour-lexamen-civique-nationalite-francaise.html',
          `Les ${window.CONNAISSANCES.length} questions de connaissance`,
        ),
        ' (décembre 2025)',
      ),
      h('li', {}, a(DG + 'livret-du-citoyen.html', 'Livret du citoyen'), ' (2026)'),
      h(
        'li',
        {},
        a('https://www.france-education-international.fr/document/manuelcandidatexamencivique', 'Manuel du candidat'),
        ' (septembre 2026)',
      ),
    ),
    h(
      'p',
      { class: 'small soft' },
      `Dernière vérification des sources : ${verifieLe}. Les choix de réponses, les explications et les ${window.SITUATIONS.length} mises en situation sont rédigés pour l’application, avec l’aide d’une IA.`,
    ),
    h('h2', {}, 'Projet libre'),
    h(
      'p',
      {},
      'L’application est libre : son code est sous licence AGPL, ses questions et explications sous licence CC BY-SA. Chacun peut signaler une erreur ou proposer une amélioration.',
    ),
    h(
      'ul',
      {},
      h('li', {}, a(DEPOT, 'Le projet sur GitHub')),
      h('li', {}, a(DEPOT + '/issues/new?template=erreur.yml', 'Signaler une erreur'), ' (compte GitHub gratuit)'),
    ),
    preferences(),
    h('h2', {}, 'Vos données'),
    h('p', {}, 'Vos progrès restent sur cet appareil.'),
    h(
      'button',
      {
        class: 'btn danger',
        type: 'button',
        onclick: () => {
          if (confirm('Effacer définitivement tous vos progrès et vos résultats sur cet appareil ?')) {
            S.prog = {};
            S.exams = [];
            S.exam = null;
            dernier = null;
            sauver();
            aller('');
          }
        },
      },
      'Effacer mes progrès',
    ),
  );
}

// ── Navigation ──────────────────────────────────────────
const ROUTES = {
  '': accueil,
  entrainement: reglages,
  'entrainement/session': session,
  examen: introExamen,
  'examen/passer': examen,
  'examen/resultat': resultat,
  carte: carte,
  frise: frise,
  institutions: institutions,
  reperes: reperes,
  infos: infos,
};
function rendre() {
  let r = location.hash.slice(2).split('/')[0];
  if (['carte', 'frise', 'institutions'].includes(r)) r = 'reperes'; // l'onglet reste allumé dans chaque repère
  document
    .querySelectorAll('nav a')
    .forEach((a) =>
      a.getAttribute('href') === '#/' + r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
    );
  clearInterval(tic);
  (Object.hasOwn(ROUTES, location.hash.slice(2)) ? ROUTES[location.hash.slice(2)] : accueil)();
}
addEventListener('hashchange', rendre);
rendre();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
