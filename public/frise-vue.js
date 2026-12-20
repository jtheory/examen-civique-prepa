'use strict';
// Frise des dates, verticale (lisible sur téléphone) : les années descendent.
// Le défilement est celui du navigateur (glisser d'un doigt, avec élan, même sur une date) : la frise est une longue bande,
// et zoomer change sa hauteur (pincer, + et −, ou Ctrl + molette). Le dessin, lui, ne couvre que la partie visible.
const FriseVue = (() => {
  const F = window.FRISE, NS = 'http://www.w3.org/2000/svg';
  const s = (tag, at = {}) => { const e = document.createElementNS(NS, tag); for (const [a, v] of Object.entries(at)) if (v != null) e.setAttribute(a, v); return e; };
  const calme = () => document.documentElement.classList.contains('calme');
  const MIN = 1585, MAX = 2030, TOUT = [MIN, MAX];
  const VUES = [['Tout', TOUT], ['Révolution et Empire', [1785, 1817]], ['XIXe siècle', [1813, 1916]], ['Guerres mondiales', [1910, 1948]], ['Depuis 1945', [1942, 2028]]];

  // ── Lien avec les questions : la réponse contient une année (« 1905 », « En 1945 », « 1939 – 1945 »…) ──
  const annees = t => (String(t).match(/\b(1[5-9]\d\d|20[0-4]\d)\b/g) || []).map(Number);
  function pour(q) {
    const bon = annees(q.a);
    if (!bon.length) return null;
    return { a: q.a, bon, opts: Object.fromEntries(q.w.map(w => [w, annees(w)]).filter(([, a]) => a.length)) };
  }

  // ── Une frise ──────────────────────────────────────────
  // opts : focus (résultat de pour), choix (réponse donnée), libre (page Frise : gestes, filtres, détail)
  function creer({ focus = null, choix = null, libre = false, quand = null } = {}) {
    const bloc = document.createElement('div'); bloc.className = 'frise-bloc' + (libre ? ' libre' : '');
    const plan = document.createElement('div'); plan.className = 'frise-plan';
    const defil = document.createElement('div'); defil.className = 'frise-defil';
    const scene = document.createElement('div'); scene.className = 'frise-scene'; // reste en place (sticky) pendant le défilement
    const espace = document.createElement('div'); // donne sa hauteur à la bande
    const svg = s('svg', { 'aria-hidden': 'true' }), calque = document.createElement('div'); calque.className = 'frise-noms';
    scene.append(svg, calque); defil.append(scene, espace); plan.append(defil);
    const fonds = s('g'), axe = s('g'), traits = s('g'), points = s('g');
    svg.append(fonds, axe, traits, points);
    let vue = [...TOUT], k = 1, anim = null, cat = null, choisi = null; // k : pixels par an
    const AX = 58; // x de l'axe ; les années sont à gauche, les événements à droite

    // Années mises en avant : la bonne réponse, le choix fait, les autres choix
    const marques = [];
    if (focus) {
      marques.push({ a: focus.bon, cls: 'bon', txt: 'Bonne réponse' });
      if (choix && choix !== focus.a && focus.opts[choix]) marques.push({ a: focus.opts[choix], cls: 'faux', txt: 'Votre choix' });
      for (const [w, a] of Object.entries(focus.opts)) if (w !== choix) marques.push({ a, cls: 'autre' });
    }
    const marqueDe = an => marques.find(m => an >= m.a[0] && an <= m.a[m.a.length - 1]);

    // Étiquettes (boutons : on touche une date pour la voir en détail)
    const items = F.E.map(ev => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'ev';
      const d = document.createElement('b'); d.textContent = ev.date;
      b.append(d, ' ', ev.t);
      b.onclick = () => choisir(ev);
      calque.append(b);
      return { ev, b, pt: null, trait: null, m: marqueDe(ev.an) };
    });
    const per = F.PERIODES.map(([n, d, f], i) => {
      const r = s('rect', { class: 'per' + (i % 2 ? ' impair' : ''), x: 0 }), e = document.createElement('span'); e.className = 'per-nom'; e.textContent = n;
      fonds.append(r); calque.append(e);
      return { n, d, f, r, e };
    });
    for (const it of items) {
      it.pt = s(it.ev.fin ? 'rect' : 'circle', it.ev.fin ? { class: 'pt periode', x: AX + 5, width: 5, rx: 2.5 } : { class: 'pt', cx: AX, r: it.ev.z === 1 ? 4.5 : 3.5 });
      it.trait = s('path', { class: 'trait' });
      points.append(it.pt); traits.append(it.trait);
    }

    const W = () => defil.clientWidth || 340, H = () => defil.clientHeight || 400, PAD = 14;
    const y = an => PAD + (an - vue[0]) / (vue[1] - vue[0]) * (H() - 2 * PAD);
    // Position dans l'année d'après le mois (« 14 juillet 1789 » avant « 26 août 1789 ») ; sans mois, le milieu de l'année
    const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    for (const ev of F.E) { const m = MOIS.findIndex(n => new RegExp(`\\b${n}\\b`).test(ev.date)); ev.t0 = ev.an + (m < 0 ? .5 : (m + .5) / 12); }
    const yEv = ev => y(ev.t0);
    let tailles = null, largeurMesuree = 0;
    function mesurer() { // une fois par largeur de frise
      const w = W(); if (w === largeurMesuree && tailles) return;
      largeurMesuree = w;
      calque.classList.add('mesure');
      for (const it of items) { it.b.style.maxWidth = (w - AX - 22) + 'px'; }
      tailles = new Map([...items.map(it => [it.b, [it.b.offsetWidth, it.b.offsetHeight]]), ...per.map(p => [p.e, [p.e.offsetWidth, p.e.offsetHeight]])]);
      calque.classList.remove('mesure');
    }
    const rang = it => it === choisi ? -1 : it.m ? (it.m.cls === 'autre' ? 1 : 0) : it.ev.z + (it.ev.q ? 0 : .5);

    function dessiner() {
      if (!plan.isConnected || !defil.clientWidth) return;
      mesurer();
      dessine = defil.scrollTop;
      const w = W(), h = H(), span = vue[1] - vue[0], pris = [];
      const touche = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      const libreIci = bx => bx[1] >= 0 && bx[3] <= h && !pris.some(p => touche(bx, p));
      pris.push([w - 48, 4, w - 4, 136]); // les boutons ⤢ + −
      // Périodes : bandes de fond, nom en haut de la partie visible
      for (const p of per) {
        const y0 = Math.max(y(p.d), -2), y1 = Math.min(y(p.f), h + 2), vis = y1 > y0;
        p.r.setAttribute('y', y0); p.r.setAttribute('height', Math.max(0, y1 - y0)); p.r.setAttribute('width', w);
        const [pw, ph] = tailles.get(p.e), boite = t => [w - pw - 8, t, w - 4, t + ph];
        let bx = boite(y0 + 3); if (!libreIci(bx)) bx = [AX + 14, y0 + 3, AX + 18 + pw, y0 + 3 + ph]; // près de l'axe, si les boutons gênent
        const ok = vis && y1 - bx[1] > ph + 3 && libreIci(bx);
        p.e.hidden = !ok;
        if (ok) { p.e.style.transform = `translate(${bx[0]}px,${bx[1]}px)`; pris.push(bx); }
      }
      // Graduation : un pas qui laisse au moins 38 px entre deux années
      axe.replaceChildren(s('line', { class: 'axe', x1: AX, x2: AX, y1: 0, y2: h }));
      const pxAn = (h - 2 * PAD) / span, pas = [1, 2, 5, 10, 20, 25, 50, 100].find(p => p * pxAn >= 38) || 200;
      for (let an = Math.ceil(vue[0] / pas) * pas; an <= vue[1]; an += pas) {
        const yy = y(an);
        axe.append(s('line', { class: 'tic', x1: AX - 5, x2: AX, y1: yy, y2: yy }));
        const t = s('text', { class: 'an', x: AX - 9, y: yy + 4, 'text-anchor': 'end' }); t.textContent = an; axe.append(t);
        pris.push([0, yy - 9, AX - 4, yy + 7]);
      }
      // Années des choix de réponse : une pastille dans la marge (la graduation proche s'efface)
      for (const m of marques) {
        const y0 = y(m.a[0]), y1 = y(m.a[m.a.length - 1] + 1);
        if (m.a.length > 1) axe.append(s('rect', { class: 'plage ' + m.cls, x: AX - 3, width: 6, y: y0, height: Math.max(4, y1 - y0), rx: 3 }));
        const yc = m.a.length > 1 ? y0 : (y0 + y1) / 2;
        for (const t of [...axe.querySelectorAll('.an')]) if (Math.abs(+t.getAttribute('y') - 4 - yc) < 16) t.remove();
        const lab = m.a.length > 1 ? `${m.a[0]}–${String(m.a[m.a.length - 1]).slice(2)}` : String(m.a[0]);
        const g = s('g', { class: 'pastille ' + m.cls, transform: `translate(${AX - 6} ${yc})` });
        const t = s('text', { x: -6, y: 4, 'text-anchor': 'end' }); t.textContent = lab;
        g.append(s('rect', { x: -(lab.length * 7.6 + 12), y: -10, width: lab.length * 7.6 + 12, height: 20, rx: 10 }), t);
        axe.append(g);
      }
      // Événements : les plus importants d'abord ; un nom qui ne trouve pas de place près de sa date n'est pas affiché
      const vus = items.filter(it => !cat || it.ev.c === cat || it.m || it === choisi);
      for (const it of items) {
        const on = vus.includes(it), yy = yEv(it.ev);
        it.pt.style.display = on && yy > -20 && yy < h + 20 ? '' : 'none';
        if (it.ev.fin) { const y1 = y(it.ev.fin + 1); it.pt.setAttribute('y', y(it.ev.an)); it.pt.setAttribute('height', Math.max(5, y1 - y(it.ev.an))); }
        else it.pt.setAttribute('cy', yy);
        it.pt.classList.toggle('bon', it.m?.cls === 'bon'); it.pt.classList.toggle('faux', it.m?.cls === 'faux'); it.pt.classList.toggle('choisi', it === choisi);
        it.b.hidden = true; it.trait.setAttribute('d', '');
      }
      const ordre = vus.filter(it => { const yy = yEv(it.ev); return yy > -40 && yy < h + 40; }).sort((a, b) => rang(a) - rang(b) || a.ev.an - b.ev.an);
      const places = []; // [y du nom, date] : les noms restent dans l'ordre des dates
      for (const it of ordre) {
        const [bw, bh] = tailles.get(it.b), yy = it.ev.fin ? y(it.ev.an) + 6 : yEv(it.ev), x = AX + (it.ev.fin ? 18 : 14);
        let place = null;
        for (const d of [0, -8, 8, -16, 16, -24, 24, -34, 34, -46, 46]) {
          const yc = Math.min(Math.max(yy + d, bh / 2 + 1), h - bh / 2 - 1), bx = [x - 2, yc - bh / 2, x + bw + 2, yc + bh / 2];
          if (Math.abs(yc - yy) > 50 || places.some(([py, pt]) => pt !== it.ev.t0 && (py < yc) !== (pt < it.ev.t0))) continue;
          if (libreIci(bx)) { place = [yc, bx]; break; }
        }
        if (!place) continue;
        const [yc, bx] = place;
        pris.push(bx); places.push([yc, it.ev.t0]);
        it.b.hidden = false; it.b.style.transform = `translate(${x}px,${yc - bh / 2}px)`;
        it.b.classList.toggle('bon', it.m?.cls === 'bon'); it.b.classList.toggle('faux', it.m?.cls === 'faux'); it.b.classList.toggle('choisi', it === choisi);
        if (Math.abs(yc - yy) > 3) it.trait.setAttribute('d', `M${AX + (it.ev.fin ? 10 : 5)} ${yy}C${x - 6} ${yy} ${AX + 6} ${yc} ${x - 3} ${yc}`);
      }
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    }
    // La bande fait (MAX − MIN) × k pixels, plus les marges ; la vue [a, b] correspond à un défilement et à un k
    let dessine = -1;
    function poser(v) {
      let [a, b] = v, sp = Math.min(Math.max(b - a, 5), MAX - MIN);
      const c = Math.min(Math.max((a + b) / 2, MIN + sp / 2), MAX - sp / 2), h = H();
      k = (h - 2 * PAD) / sp;
      scene.style.height = h + 'px'; scene.style.marginBottom = -h + 'px';
      espace.style.height = (MAX - MIN) * k + 2 * PAD + 'px';
      defil.scrollTop = (c - sp / 2 - MIN) * k;
      lire(); dessiner();
    }
    const lire = () => { vue = [MIN + defil.scrollTop / k, MIN + defil.scrollTop / k + (H() - 2 * PAD) / k]; };
    defil.addEventListener('scroll', () => { if (Math.abs(defil.scrollTop - dessine) < .5) return; lire(); dessiner(); }, { passive: true });
    // De la vue a à la vue z : l'étendue suit une échelle logarithmique, le centre une ligne droite
    const etape = (a, z, f) => {
      const sp = Math.exp(Math.log(a[1] - a[0]) + (Math.log(z[1] - z[0]) - Math.log(a[1] - a[0])) * f), c = (a[0] + a[1]) / 2 + ((z[0] + z[1]) / 2 - (a[0] + a[1]) / 2) * f;
      return [c - sp / 2, c + sp / 2];
    };
    const doux = f => (1 - Math.cos(Math.PI * f)) / 2;
    function aller(cible, duree = 450) {
      cancelAnimationFrame(anim);
      if (calme() || !duree) return poser(cible);
      const de = [...vue], t0 = performance.now();
      const pas = now => { const t = Math.min(1, (now - t0) / duree); poser(etape(de, cible, doux(t))); if (t < 1) anim = requestAnimationFrame(pas); };
      anim = requestAnimationFrame(pas);
    }
    // Comme sur la carte : on dézoome jusqu'à voir le départ et l'arrivée, puis on zoome sur l'arrivée
    function voler(cible) {
      cancelAnimationFrame(anim);
      if (calme()) return poser(cible);
      const de = [...vue], m = Math.max(de[1] - de[0], cible[1] - cible[0]) * .04;
      const haut = [Math.min(de[0], cible[0]) - m, Math.max(de[1], cible[1]) + m];
      const L1 = Math.log((haut[1] - haut[0]) / (de[1] - de[0])), L2 = Math.log((haut[1] - haut[0]) / (cible[1] - cible[0]));
      const d1 = L1 > .05 ? Math.min(1000, Math.max(350, L1 * 450)) : 0, d2 = Math.min(1200, Math.max(450, L2 * 450)), pause = L1 > .3 && L2 > .3 ? 250 : 0;
      const t0 = performance.now(), fin = d1 + pause + d2;
      const pas = now => {
        const t = now - t0;
        poser(t >= fin ? cible : !d1 ? etape(de, cible, doux(t / fin)) : t < d1 ? etape(de, haut, doux(t / d1)) : t < d1 + pause ? haut : etape(haut, cible, doux((t - d1 - pause) / d2)));
        if (t < fin) anim = requestAnimationFrame(pas);
      };
      anim = requestAnimationFrame(pas);
    }
    const autour = (a0, a1, min = 24) => { const sp = Math.max(min, (a1 - a0 + 1) * 1.6), c = (a0 + a1 + 1) / 2; return [c - sp / 2, c + sp / 2]; };
    const zoomer = (f, c = (vue[0] + vue[1]) / 2) => [c - (c - vue[0]) * f, c + (vue[1] - c) * f];

    // Détail de la date touchée
    const detail = document.createElement('div'); detail.className = 'frise-detail'; detail.setAttribute('aria-live', 'polite');
    plan.append(detail);
    function choisir(ev, voir = false) {
      choisi = items.find(it => it.ev === ev) || null;
      if (!choisi) { detail.replaceChildren(); return dessiner(); }
      const p = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; e.textContent = txt; return e; };
      const x = b('✕', () => choisir(null), 'Fermer'); x.classList.add('fermer-d');
      detail.replaceChildren(x, p('p', 'quand', ev.date), p('p', 'quoi', ev.t),
        p('p', 'small soft', `${F.CATS[ev.c]} · ${ev.p ? 'Livret du citoyen, p. ' + ev.p : 'Hors livret'}${ev.q ? ' · Une question de l’examen porte sur ce sujet' : ''}`));
      const sp = vue[1] - vue[0], cache = H() - detail.offsetHeight - 16; // la date ne doit pas finir sous le détail
      if (voir) { puces.querySelectorAll('.cb[aria-pressed]').forEach(x => x.removeAttribute('aria-pressed')); voler(autour(ev.an, ev.fin || ev.an, 16)); }
      else if (yEv(ev) > cache) aller([ev.t0 - sp * .4, ev.t0 + sp * .6]); else dessiner();
    }

    // Boutons : zoom, époques ; plein écran
    const b = (txt, f, label) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'cb'; e.textContent = txt; if (label) e.setAttribute('aria-label', label); e.onclick = f; return e; };
    const puces = document.createElement('div'); puces.className = 'puces defile';
    const outils = document.createElement('div'); outils.className = 'frise-outils';
    const puce = (txt, f) => { const e = b(txt, () => { puces.querySelectorAll('.cb[aria-pressed]').forEach(x => x.removeAttribute('aria-pressed')); e.setAttribute('aria-pressed', 'true'); f(); }); return e; };
    if (focus) {
      const tous = marques.filter(m => m.cls !== 'autre').flatMap(m => m.a);
      puces.append(puce('Les réponses', () => voler(autour(Math.min(...tous), Math.max(...tous)))));
    }
    for (const [n, v] of VUES) puces.append(puce(n, () => voler(v)));
    const fermer = e => { if (e.key === 'Escape') basculer(); };
    const basculer = () => {
      const plein = bloc.classList.toggle('plein');
      grand.textContent = plein ? '✕' : '⤢'; grand.setAttribute('aria-label', plein ? 'Fermer la frise' : 'Agrandir la frise');
      document.body.classList.toggle('carte-ouverte', plein);
      plein ? addEventListener('keydown', fermer) : removeEventListener('keydown', fermer);
    };
    const grand = b('⤢', basculer, 'Agrandir la frise');
    outils.append(grand, b('+', () => aller(zoomer(.5)), 'Zoomer'), b('−', () => aller(zoomer(2)), 'Dézoomer'));
    plan.append(outils);
    bloc.append(plan, puces);

    // Gestes. Glisser : le défilement du navigateur (seulement sur la page Frise ou en plein écran ; ailleurs, la page défile).
    // Pincer : on change l'échelle en gardant l'année qui est entre les doigts. Ctrl + molette (pincer sur un pavé tactile) : pareil.
    {
      const arreter = () => cancelAnimationFrame(anim);
      defil.addEventListener('wheel', e => {
        arreter();
        if (!e.ctrlKey) return;
        e.preventDefault();
        const c = vue[0] + (e.clientY - defil.getBoundingClientRect().top - PAD) / k;
        poser(zoomer(Math.exp(e.deltaY * .01), c));
      }, { passive: false });
      let pince = null;
      const ys = e => [e.touches[0].clientY, e.touches[1].clientY];
      defil.addEventListener('touchstart', e => {
        arreter();
        if (e.touches.length !== 2) return;
        const [a, c] = ys(e), top = defil.getBoundingClientRect().top + PAD;
        pince = { d: Math.max(30, Math.abs(a - c)), an: vue[0] + ((a + c) / 2 - top) / k, sp: vue[1] - vue[0], top };
      }, { passive: true });
      defil.addEventListener('touchmove', e => {
        if (!pince || e.touches.length !== 2) return;
        if (e.cancelable) e.preventDefault();
        const [a, c] = ys(e), sp = pince.sp * pince.d / Math.max(30, Math.abs(a - c)), m = (a + c) / 2 - pince.top;
        const debut = pince.an - m * sp / (H() - 2 * PAD); poser([debut, debut + sp]);
      }, { passive: false });
      defil.addEventListener('touchend', e => { if (e.touches.length < 2) pince = null; });
    }

    // Première vue. Avec une question : on part de toute la frise et on zoome sur les réponses
    requestAnimationFrame(() => {
      poser(vue);
      if (focus) { const tous = marques.filter(m => m.cls !== 'autre').flatMap(m => m.a); const aller = () => voler(autour(Math.min(...tous), Math.max(...tous))); calme() ? aller() : setTimeout(aller, 400); }
      else if (quand) poser(quand);
    });
    new ResizeObserver(() => { tailles = null; largeurMesuree = 0; if (plan.isConnected) poser(vue); }).observe(defil);
    bloc.filtrer = c => { cat = c; if (choisi && c && choisi.ev.c !== c) choisir(null); else dessiner(); };
    bloc.montrer = ev => choisir(ev, true);
    bloc.aller = v => voler(v);
    return bloc;
  }
  return { pour, creer };
})();
