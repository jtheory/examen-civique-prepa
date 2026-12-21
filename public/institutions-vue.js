'use strict';
// Schéma des institutions (données : institutions.js). Des cases empilées, lisibles sur un téléphone, sans zoom : on fait défiler.
// Après une question, le schéma s'affiche dans une boîte qui défile (sans animation) jusqu'à la bonne réponse et au choix fait ;
// les autres cases restent visibles mais s'effacent un peu, pour voir où la réponse se place.
const InstitutionsVue = (() => {
  const I = window.INSTITUTIONS;
  const calme = () => document.documentElement.classList.contains('calme');
  const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false && k !== '')); return e; };
  const HL = 'hors livret';
  const texte = x => Array.isArray(x) ? [x[0], ' ', el('span', 'in-hl', HL)] : [x];

  // ── Lien avec les questions : un choix pointe vers sa case (« %president » dans questions.js) ;
  // les cases après la première, sur la bonne réponse, sont des repères montrés avec elle
  function pour(q) {
    const bon = q.inst?.[q.a];
    if (!bon) return null;
    return { bon, opts: Object.fromEntries(q.w.filter(w => q.inst[w]).map(w => [w, q.inst[w]])), ctx: q.instCtx || [] };
  }

  // opts : focus (résultat de pour) et choix (réponse donnée) après une question ; libre : la page Institutions
  function creer({ focus = null, choix = null, libre = false } = {}) {
    const bloc = el('div', 'in-bloc' + (libre ? ' libre' : ' boite'));
    const cases = new Map(); // identifiant → élément
    const marques = {};
    if (focus) {
      for (const id of focus.ctx) marques[id] = ['ctx'];
      if (choix && focus.opts[choix]) marques[focus.opts[choix]] = ['faux', 'Votre choix'];
      marques[focus.bon] = ['bon', 'Bonne réponse'];
      bloc.classList.add('focus');
    }
    const marquer = (e, id) => {
      cases.set(id, e); e.dataset.id = id;
      const m = marques[id];
      if (m) e.classList.add(m[0]);
      return m?.[1] && el('span', 'in-tag', m[1]);
    };

    const boite = id => {
      const x = I.B[id], e = el('div', 'in-n' + (x.d ? '' : ' simple'));
      // Après une question, seules les cases mises en avant gardent leur rôle et leurs détails : le reste du schéma, plus compact, sert de repère
      const tag = marquer(e, id), detail = libre || !!marques[id];
      e.append(...[el('div', 'in-t', el('b', '', x.n), x.s && el('span', 'in-s', x.s), tag),
        (x.qui || x.m) && el('div', 'in-badges', x.qui && el('span', 'in-d ' + x.d, x.qui), x.m && el('span', 'in-m', x.m)),
        (detail || !x.d) && x.r && el('p', 'in-r', ...texte(x.r)),
        detail && x.f?.length && el('ul', 'in-f', ...x.f.map(f => el('li', '', ...texte(f))))].filter(Boolean));
      return e;
    };
    const lien = t => el('div', 'in-l', el('span', '', t));
    const contenu = k => {
      if (typeof k === 'string') return boite(k);
      if (k.l) return lien(k.l);
      if (k.g) { const g = I.G[k.g], e = el('div', 'in-g'), tag = marquer(e, k.g); e.append(...[el('div', 'in-gt', el('b', '', g.n), tag), (libre || marques[k.g]) && el('p', 'in-r', g.r), ...k.k.map(contenu)].filter(Boolean)); return e; }
      if (k.cols) return el('div', 'in-cols', ...k.cols.map(([t, s, ...c]) => el('div', 'in-col', t && el('p', 'in-ct', t, s && el('span', '', s)), ...c.map(contenu))));
      if (k.titre) return el('p', 'in-ct in-titre', k.titre, k.sous && el('span', '', k.sous));
      if (k.grille) return el('div', 'in-grille', ...k.grille.map(boite));
      if (k.renvoi) {
        const r = el('button', 'in-renvoi', k.t);
        r.type = 'button';
        r.onclick = () => montrer(k.renvoi);
        return r;
      }
    };
    for (const s of I.PLAN) bloc.append(el('section', 'in-sec', el(libre ? 'h2' : 'p', 'in-st', s.t, s.sous && el('span', '', s.sous)), ...s.k.map(contenu)));

    // Défilement : dans la boîte, la bonne réponse et le choix fait, les deux visibles si possible ; sur la page, une case choisie
    const haut = e => e.getBoundingClientRect().top - bloc.getBoundingClientRect().top + bloc.scrollTop;
    function viser() {
      const ls = [...bloc.querySelectorAll('.bon, .faux')];
      if (!ls.length) return;
      const h0 = Math.min(...ls.map(haut)), h1 = Math.max(...ls.map(l => haut(l) + l.offsetHeight)), h = bloc.clientHeight;
      bloc.scrollTop = h1 - h0 < h - 30 ? (h0 + h1) / 2 - h / 2 : haut(bloc.querySelector('.bon')) - 20;
    }
    function montrer(id) {
      const e = cases.get(id);
      if (!e) return;
      bloc.querySelectorAll('.choisi').forEach(x => x.classList.remove('choisi'));
      e.classList.add('choisi');
      if (libre) e.scrollIntoView({ block: 'center', behavior: calme() ? 'auto' : 'smooth' });
      else bloc.scrollTo({ top: haut(e) - 20, behavior: calme() ? 'auto' : 'smooth' });
    }
    if (focus) requestAnimationFrame(viser);
    bloc.montrer = montrer;
    return bloc;
  }
  return { pour, creer };
})();
