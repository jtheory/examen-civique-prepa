'use strict';
// Carte de France et d'outre-mer : un seul SVG, une seule projection ; zoomer = changer le viewBox.
const CarteVue = (() => {
  const C = window.CARTE, NS = 'http://www.w3.org/2000/svg';
  const s = (tag, at = {}, ...k) => { const e = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(at)) if (v != null) e.setAttribute(a, v); e.append(...k); return e; };
  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Lien entre les questions et la carte ──────────────
  const parNom = {};
  for (const [id, l] of Object.entries(C.lieux)) for (const a of l.a || []) parNom[a] = id;
  // Lieux utiles même s'ils ne sont pas une réponse : la région d'un chef-lieu, le pays d'une frontière…
  const CONTEXTE = [[/région Bretagne/, 'bretagne'], [/Auvergne-Rhône-Alpes/, 'auvergne-rhone-alpes'], [/Provence-Alpes-Côte d'Azur/, 'provence-alpes-cote-d-azur'],
    [/plages du débarquement/, 'debarquement'], [/traverse Paris/, 'paris'], [/frontière avec le Brésil/, 'bresil'], [/France et l'Italie/, 'italie'],
    [/France et l.Espagne/, 'espagne'], [/France et l.Angleterre/, 'royaume-uni'], [/Ariane/, 'guyane'], [/en Normandie/, 'normandie']];
  function pour(q) { // null si la question ne concerne pas un lieu
    const bon = parNom[q.a];
    if (!bon) return null;
    return { bon, opts: Object.fromEntries(q.w.filter(w => parNom[w]).map(w => [w, parNom[w]])), ctx: CONTEXTE.filter(([re]) => re.test(q.t)).map(([, id]) => id) };
  }

  // ── Dessin (une fois, puis cloné) ──────────────────────
  let modele = null;
  const SEUILS = [0, 4, 15, 40, 150]; // zoom minimal pour les niveaux 1 à 5
  function dessiner() {
    const fond = s('g', { class: 'fond' }, s('rect', { class: 'eau', x: -C.w, y: -C.w, width: C.w * 3, height: C.h + C.w * 2 }));
    const mers = s('g'), france = s('g'), reliefs = s('g'), fleuves = s('g'), noms = s('g');
    for (const [id, d] of Object.entries(C.formes)) {
      const t = C.lieux[id].t, p = s('path', { d, 'data-id': id, class: 'f-' + t });
      ({ mer: mers, mont: reliefs, fleuve: fleuves }[t] || france).append(p);
    }
    fond.append(mers, s('path', { class: 'etr', d: C.terre }), france, reliefs, fleuves);
    for (const [id, l] of Object.entries(C.lieux)) {
      const point = ['ville', 'site', 'sommet', 'ile', 'terr'].includes(l.t);
      const g = s('g', { class: `l l-${l.t} z${l.z}` + (l.zx ? ` zx${l.zx}` : '') + (l.s ? ' ' + l.s : ''), 'data-id': id, 'data-x': l.x, 'data-y': l.y });
      if (point) g.append(l.t === 'sommet' ? s('path', { class: 'pt', d: 'M0-5L4.5 3h-9z' }) : s('circle', { class: 'pt', r: l.t === 'terr' ? 9 : 3.2 }));
      const dx = l.t === 'terr' ? 12 : point ? 6 : 0;
      g.append(s('text', l.gauche ? { x: -dx, y: 4, 'text-anchor': 'end' } : point ? { x: dx, y: 4 } : { 'text-anchor': 'middle', y: 4 }, l.n));
      noms.append(g);
    }
    return s('svg', { class: 'plan', role: 'img', 'aria-label': 'Carte de la France et de l’outre-mer', preserveAspectRatio: 'xMidYMid meet' }, fond, noms);
  }

  // ── Une carte ──────────────────────────────────────────
  // opts : { focus (résultat de pour), choix (réponse donnée), libre (gestes : glisser, pincer) }
  function creer({ focus = null, choix = null, libre = false, vue = null, mini = false, noms = true } = {}) {
    modele ||= dessiner();
    const svg = modele.cloneNode(true), etiquettes = [...svg.querySelectorAll('.l')];
    const cadre = document.createElement('div'); cadre.className = 'carte-plan' + (libre ? ' libre' : '');
    cadre.append(svg);
    if (!noms) svg.classList.add('sans-terr');
    let vb = [...C.vues.outremer[1]], anim = null;

    // États : bonne réponse, réponse choisie, autres choix, contexte
    const marquer = (id, cls, vu = true) => svg.querySelectorAll(`[data-id="${id}"]`).forEach(e => e.classList.add(cls, ...(vu ? ['vu'] : [])));
    if (focus) {
      for (const id of focus.ctx) marquer(id, 'ctx');
      for (const id of Object.values(focus.opts)) marquer(id, 'autre', false);
      if (choix && focus.opts[choix]) marquer(focus.opts[choix], 'faux');
      marquer(focus.bon, 'bon');
      for (const g of svg.querySelectorAll('.l-groupe')) g.classList.add('cache'); // sur une question, les noms de groupes gênent
    }

    const largeur = () => svg.clientWidth || 360, hauteur = () => svg.clientHeight || 300;
    function poser(v) {
      const r = largeur() / hauteur(), cx = v[0] + v[2] / 2, cy = v[1] + v[3] / 2;
      if (v[2] / v[3] < r) v = [cx - v[3] * r / 2, v[1], v[3] * r, v[3]]; else v = [v[0], cy - v[2] / r / 2, v[2], v[2] / r];
      vb = v;
      svg.setAttribute('viewBox', v.map(n => +n.toFixed(2)).join(' '));
      const u = v[2] / largeur(), k = C.w / v[2]; // u : unités par pixel ; k : zoom
      svg.setAttribute('data-n', SEUILS.filter(x => k >= x).length);
      for (const g of etiquettes) {
        g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${u})`);
        const l = C.lieux[g.dataset.id];
        // l'île est assez grande : plus besoin du cercle (sauf la Polynésie, faite d'îles minuscules très dispersées)
        if (l.t === 'terr' && g.dataset.id !== 'polynesie') g.classList.toggle('grand', !!l.b && (l.b[2] - l.b[0]) / u > 40);
      }
    }
    // Cadre une boîte [x0, y0, x1, y1] en gardant les proportions de la carte, avec une marge
    function cadrer([x0, y0, x1, y1], marge = .25, min = 6) {
      let w = Math.max(x1 - x0, min), h = Math.max(y1 - y0, min);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = largeur() / hauteur();
      w *= 1 + 2 * marge; h *= 1 + 2 * marge;
      if (w / h < r) w = h * r; else h = w / r;
      return [cx - w / 2, cy - h / 2, w, h];
    }
    const boiteDe = id => { const l = C.lieux[id]; return l.b && l.t !== 'region' ? l.b : [l.x - 3, l.y - 3, l.x + 3, l.y + 3]; };
    const union = bs => bs.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
    function aller(cible, duree = 450) {
      cancelAnimationFrame(anim);
      if (calme() || !duree) return poser(cible);
      const de = vb, t0 = performance.now(), e = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      const pas = now => {
        const t = Math.min(1, (now - t0) / duree), f = e(t);
        // le zoom suit une échelle logarithmique, le centre une ligne droite
        const w = Math.exp(Math.log(de[2]) + (Math.log(cible[2]) - Math.log(de[2])) * f), h = w * cible[3] / cible[2];
        const cx = de[0] + de[2] / 2 + (cible[0] + cible[2] / 2 - de[0] - de[2] / 2) * f, cy = de[1] + de[3] / 2 + (cible[1] + cible[3] / 2 - de[1] - de[3] / 2) * f;
        poser([cx - w / 2, cy - h / 2, w, h]);
        if (t < 1) anim = requestAnimationFrame(pas);
      };
      anim = requestAnimationFrame(pas);
    }
    const versVue = nom => aller(cadrer((([x, y, w, h]) => [x, y, x + w, y + h])(C.vues[nom][1]), .04, 0));
    function ici() { // la bonne réponse et le choix fait, sinon tous les lieux de la question
      const ids = [focus.bon, ...(choix && focus.opts[choix] ? [focus.opts[choix]] : [])];
      const [x0, y0, x1, y1] = union(ids.map(boiteDe));
      return cadrer([x0, y0, x1 + (x1 - x0) * .2, y1], .3, 30); // un peu plus de place à droite, pour les noms
    }
    const zoomer = (f, cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2) => {
      const w = Math.min(C.w * 1.1, Math.max(4, vb[2] * f)), h = w * vb[3] / vb[2];
      return [cx - (cx - vb[0]) * w / vb[2], cy - (cy - vb[1]) * h / vb[3], w, h];
    };

    // Boutons
    const b = (txt, f, label) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'cb'; e.textContent = txt; if (label) e.setAttribute('aria-label', label); e.onclick = f; return e; };
    const puces = document.createElement('div'); puces.className = 'puces';
    puces.append(b('+', () => aller(zoomer(.5)), 'Zoomer'), b('−', () => aller(zoomer(2)), 'Dézoomer'));
    const puce = (txt, f) => { const e = b(txt, () => { puces.querySelectorAll('.cb[aria-pressed]').forEach(x => x.removeAttribute('aria-pressed')); e.setAttribute('aria-pressed', 'true'); f(); }); return e; };
    const viser = id => aller(cadrer(boiteDe(id), .3, 30));
    if (focus) puces.append(puce(C.lieux[focus.bon].n, () => viser(focus.bon)), ...(choix && focus.opts[choix] ? [puce(C.lieux[focus.opts[choix]].n, () => viser(focus.opts[choix]))] : []));
    const dans = (nom, id) => { const [x, y, w, h] = C.vues[nom][1], l = C.lieux[id]; return l.x >= x && l.x <= x + w && l.y >= y && l.y <= y + h; };
    const parent = focus && (dans('metropole', focus.bon) ? 'metropole' : 'outremer');
    const region = focus && Object.keys(C.vues).find(k => !['metropole', 'outremer', 'europe'].includes(k) && dans(k, focus.bon));
    const proches = focus ? ['metropole', 'outremer', region].filter(Boolean) : Object.keys(C.vues);
    for (const k of proches) puces.append(puce(C.vues[k][0], () => versVue(k)));
    const tout = document.createElement('div'); tout.className = 'carte-bloc';
    const legende = Object.assign(document.createElement('p'), { className: 'legende-carte' });
    legende.innerHTML = '<span><i class="drom"></i>Département et région d’outre-mer</span><span><i class="com"></i>Collectivité d’outre-mer</span>';
    tout.append(cadre, ...(mini ? [] : [puces, legende]));
    const actif = () => libre || tout.classList.contains('plein');
    if (!libre && !mini) {
      const fermer = e => { if (e.key === 'Escape') basculer(); };
      const basculer = () => {
        const plein = tout.classList.toggle('plein');
        grand.textContent = plein ? '✕' : '⤢'; grand.setAttribute('aria-label', plein ? 'Fermer la carte' : 'Agrandir la carte');
        document.body.classList.toggle('carte-ouverte', plein);
        plein ? addEventListener('keydown', fermer) : removeEventListener('keydown', fermer);
      };
      const grand = b('⤢', basculer, 'Agrandir la carte'); grand.classList.add('grand-b');
      cadre.append(grand);
    }

    // Gestes (carte en grand) : glisser, pincer, molette
    {
      const doigts = new Map(); let depart = null;
      svg.addEventListener('pointerdown', e => { if (!actif()) return; svg.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); depart = { vb: [...vb], d: [...doigts.values()] }; cancelAnimationFrame(anim); });
      svg.addEventListener('pointermove', e => {
        if (!doigts.has(e.pointerId)) return;
        doigts.set(e.pointerId, [e.clientX, e.clientY]);
        const p = [...doigts.values()], u = depart.vb[2] / largeur(), r = svg.getBoundingClientRect();
        if (p.length === 1 && depart.d.length === 1) poser([depart.vb[0] - (p[0][0] - depart.d[0][0]) * u, depart.vb[1] - (p[0][1] - depart.d[0][1]) * u, depart.vb[2], depart.vb[3]]);
        else if (p.length === 2 && depart.d.length === 2) {
          const dist = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]), mil = q => [(q[0][0] + q[1][0]) / 2 - r.left, (q[0][1] + q[1][1]) / 2 - r.top];
          const f = dist(depart.d) / dist(p), m0 = mil(depart.d), m1 = mil(p);
          const w = depart.vb[2] * f, h = depart.vb[3] * f, ax = depart.vb[0] + m0[0] * u, ay = depart.vb[1] + m0[1] * u;
          poser([ax - m1[0] * w / largeur(), ay - m1[1] * w / largeur(), w, h]);
        }
      });
      const fin = e => { doigts.delete(e.pointerId); depart = { vb: [...vb], d: [...doigts.values()] }; };
      svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin);
      svg.addEventListener('wheel', e => {
        if (!actif()) return;
        e.preventDefault();
        const r = svg.getBoundingClientRect(), u = vb[2] / largeur();
        poser(zoomer(Math.exp(e.deltaY * .002), vb[0] + (e.clientX - r.left) * u, vb[1] + (e.clientY - r.top) * u));
      }, { passive: false });
    }

    // Première vue, une fois la carte dans la page (il faut ses dimensions)
    // Avec une question : on part de la vue d'ensemble et on zoome sur la réponse, pour voir où elle se situe
    const premiere = () => { if (!focus) return versVue(vue || 'metropole'); poser(cadrer((([x, y, w, h]) => [x, y, x + w, y + h])(C.vues[parent][1]), 0, 0)); setTimeout(() => aller(ici(), 900), 250); };
    requestAnimationFrame(() => { poser(vb); premiere(); });
    new ResizeObserver(() => poser(vb)).observe(svg);
    tout.aller = versVue;
    return tout;
  }
  return { pour, creer };
})();
