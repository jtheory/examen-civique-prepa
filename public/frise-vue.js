'use strict';
// Frise des dates : une liste, de la plus ancienne à la plus récente. Aucune date n'est jamais cachée
// (seul le filtre par catégorie, sur la page Frise, en retire). Pas de zoom : on fait défiler.
// Un long intervalle entre deux dates laisse un peu plus de place (échelle logarithmique), jamais plus d'un quart de l'écran,
// avec la durée écrite (« 191 ans »). Les guerres (dates de début et de fin) épaississent la ligne sur toute leur durée.
// Les régimes (p. 38) sont des intertitres. Pas de numéro de page dans l'appli (ils restent dans frise.js).
const FriseVue = (() => {
  const F = window.FRISE;
  const calme = () => document.documentElement.classList.contains('calme');
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false)); return e; };

  // ── Lien avec les questions : la réponse contient une année (« 1905 », « En 1945 », « 1939 – 1945 »…) ──
  const annees = t => (String(t).match(/\b(1[5-9]\d\d|20[0-4]\d)\b/g) || []).map(Number);
  function pour(q) {
    const bon = annees(q.a);
    if (!bon.length) return null;
    const opts = Object.fromEntries(q.w.map(w => [w, annees(w)]).filter(([, a]) => a.length));
    // Textes qui disent de quel événement il s'agit, du plus sûr au moins sûr
    const indices = { [q.a]: [`${q.a} ${q.e || ''}`, q.t] };
    for (const w in opts) indices[w] = [w, q.no?.[w] || ''];
    return { a: q.a, bon, opts, indices };
  }

  // Position dans l'année d'après le mois (« 14 juillet 1789 » avant « 26 août 1789 ») ; sans mois, le milieu de l'année
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const t0 = ev => { const m = MOIS.findIndex(n => new RegExp(`\\b${n}\\b`).test(ev.date)); return ev.an + (m < 0 ? .5 : (m + .5) / 12); };
  // « 14 juillet 1789 » → année « 1789 », précision « 14 juillet » ; « 1939 – 1945 » reste entier
  const decouper = date => {
    const r = date.match(/^(\d{4})\s*–\s*(\d{4})$/); if (r) return [r[1], `– ${r[2]}`];
    const m = date.match(/^(.*?)\s*(\d{4})$/); return m ? [m[2], m[1]] : [date, ''];
  };
  const periodeDe = t => F.PERIODES.find(([, d, f]) => t >= d && t < f);

  // Place laissée par un intervalle de n années : rien pour la même année, puis de plus en plus, au plus un quart de l'écran
  const ecart = (n, plafond) => n < 1 ? 0 : Math.min(plafond, Math.max(0, 24 * Math.log(1 + n) - 12));

  // opts : focus (résultat de pour) et choix (réponse donnée) après une question ; libre : la page Frise
  function creer({ focus = null, choix = null, libre = false } = {}) {
    const bloc = el('div', 'frise-bloc' + (libre ? ' libre' : ' boite'));
    const liste = el('ol', 'fl');
    bloc.append(liste);
    let cat = null, choisi = null;

    // Années mises en avant après une question : la bonne réponse, le choix fait
    const marques = [];
    if (focus) {
      marques.push({ a: focus.bon, cls: 'bon', txt: 'Bonne réponse' });
      if (choix && choix !== focus.a && focus.opts[choix]) marques.push({ a: focus.opts[choix], cls: 'faux', txt: 'Votre choix' });
    }
    // Une marque désigne les dates de son année (ou la période exacte « 1939 – 1945 ») ; sans date, une ligne à part
    const evs = F.E.map(ev => ({ ...ev, t0: t0(ev), ev }));
    // Plusieurs dates la même année (1945 : capitulation, Sécurité sociale, ONU) : seules celles dont le texte partage un mot
    // avec la réponse (puis son explication, puis la question ; pour un autre choix, sa note) ; sinon toutes
    const VIDES = new Set(['quand', 'quelle', 'quelles', 'annee', 'depuis', 'france', 'francais', 'francaise', 'etait', 'elle', 'avant', 'apres']);
    const mots = t => new Set((String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z]{5,}/g) || []).filter(w => !VIDES.has(w)));
    for (const m of marques) {
      const textes = m.cls === 'bon' ? focus.indices[focus.a] : focus.indices[choix], fin = m.a.length > 1 ? m.a[m.a.length - 1] : null;
      let ev = evs.filter(e => e.an === m.a[0] && (fin ? e.fin === fin : true));
      for (const texte of textes) {
        const proches = ev.filter(e => [...mots(texte)].some(w => mots(e.t).has(w)));
        if (proches.length) { ev = proches; break; }
      }
      if (ev.length) ev.forEach(e => { e.m = m; });
      else evs.push({ an: m.a[0], fin: fin ?? undefined, date: fin ? `${m.a[0]} – ${fin}` : String(m.a[0]), t: '', z: 1, t0: m.a[0] + .5, seule: true, m });
    }
    const marqueDe = e => e.m;
    evs.sort((a, b) => a.t0 - b.t0);

    const lignes = new Map(); // événement → <li>
    function rendre() {
      const plafond = (libre ? innerHeight : bloc.clientHeight || 300) / 4;
      const vus = evs.filter(e => e.seule || !cat || e.c === cat);
      const kids = [];
      let prec = null, per = null;
      for (const e of vus) {
        if (prec) {
          const n = e.an - prec.an, h = ecart(e.t0 - prec.t0, plafond);
          if (h) kids.push(Object.assign(el('li', 'fl-gap', n >= 10 ? `${n} ans` : ''), { style: `height:${h}px` }));
        }
        const p = periodeDe(e.t0);
        if (p && p !== per) { kids.push(el('li', 'fl-per', p[0], ' ', el('span', '', p[1] < 1600 ? `jusqu’en ${p[2]}` : p[2] > 2025 ? `depuis ${p[1]}` : `${p[1]} – ${p[2]}`))); per = p; }
        const m = marqueDe(e), [an, precis] = decouper(e.date);
        const li = el('li', `fl-ev z${e.z}` + (m ? ' ' + m.cls : '') + (e.seule ? ' seule' : '') + (e.ev && e.ev === choisi ? ' choisi' : ''),
          el('span', 'fl-date', el('b', '', an), precis && el('small', '', precis)),
          el('span', 'fl-pt'),
          el('span', 'fl-t', e.t, m && el('span', 'fl-tag', m.txt), e.q && !m && el('small', '', ' · question d’examen')));
        li.dataset.an = e.an; if (e.fin) li.dataset.fin = e.fin;
        if (e.ev) lignes.set(e.ev, li);
        kids.push(li); prec = e;
      }
      liste.replaceChildren(...kids);
      plages();
    }
    // Les guerres : la ligne s'épaissit de la date de début à la dernière date qu'elles couvrent
    function plages() {
      liste.querySelectorAll('.fl-plage').forEach(p => p.remove());
      const evLis = [...liste.querySelectorAll('.fl-ev')], faites = [];
      for (const li of evLis) {
        if (!li.dataset.fin) continue;
        const fin = +li.dataset.fin, i = evLis.indexOf(li);
        let der = li;
        for (const x of evLis.slice(i + 1)) { if (+x.dataset.an <= fin) der = x; else break; }
        const pt = li.querySelector('.fl-pt'), ptDer = der.querySelector('.fl-pt'), haut = pt.offsetTop + pt.offsetHeight / 2; // le point est placé par rapport à la liste
        const bas = der === li ? haut + 18 : ptDer.offsetTop + ptDer.offsetHeight / 2;
        const p = el('i', 'fl-plage' + (li.classList.contains('bon') ? ' bon' : li.classList.contains('faux') ? ' faux' : ''));
        const h = Math.max(18, bas - haut), couloir = faites.filter(([a, b]) => a < haut + h && haut < b).length; // deux périodes qui se recouvrent : côte à côte
        p.style.top = haut + 'px'; p.style.height = h + 'px'; if (couloir) p.style.marginLeft = 9 * couloir + 'px';
        faites.push([haut, haut + h]); liste.append(p);
      }
    }
    // Après une question : la liste défile (sans animation) jusqu'aux réponses, les deux visibles si possible
    function viser() {
      const ls = [...liste.querySelectorAll('.fl-ev.bon, .fl-ev.faux')];
      if (!ls.length) return;
      const haut = Math.min(...ls.map(l => l.offsetTop)), bas = Math.max(...ls.map(l => l.offsetTop + l.offsetHeight)), h = bloc.clientHeight;
      bloc.scrollTop = bas - haut < h - 40 ? (haut + bas) / 2 - h / 2 : liste.querySelector('.fl-ev.bon').offsetTop - h / 3;
    }

    requestAnimationFrame(() => { rendre(); if (focus) viser(); });
    let largeur = 0;
    new ResizeObserver(() => { if (!bloc.isConnected || bloc.clientWidth === largeur) return; largeur = bloc.clientWidth; plages(); }).observe(liste);
    bloc.filtrer = c => { cat = c; rendre(); };
    // Une date choisie ailleurs (jours de l'année) : mise en valeur, et la page défile jusqu'à elle
    bloc.montrer = ev => { choisi = ev; rendre(); lignes.get(ev)?.scrollIntoView({ block: 'center', behavior: calme() ? 'auto' : 'smooth' }); };
    return bloc;
  }
  return { pour, creer };
})();
