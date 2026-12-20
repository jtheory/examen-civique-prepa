'use strict';
// Ambiance « Ludique » : petites animations et sons synthétisés (aucun fichier audio, fonctionne hors connexion).
// En ambiance « Sobre », chaque fonction ici ne fait rien.
const FETE = (() => {
  let reglage = () => ({ on: false, son: false });
  const on = () => reglage().on;
  const calme = () => document.documentElement.classList.contains('calme'); // réglé par app.js

  // ── Sons ──────────────────────────────────────────────
  let ctx = null, sortie = null;
  function audio() {
    const r = reglage();
    if (!r.on || !r.son) return null;
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { } // iPhone : respecte le mode silencieux
      ctx = new C();
      sortie = ctx.createDynamicsCompressor();
      sortie.connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => { });
    return ctx;
  }
  addEventListener('pointerdown', audio, { capture: true, passive: true }); // le navigateur exige un geste pour lancer le son
  function note(f, t0 = 0, dur = .3, { type = 'sine', vol = .16, vers } = {}) {
    const a = ctx, t = a.currentTime + .01 + t0, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(sortie); o.start(t); o.stop(t + dur + .05);
  }
  const cloche = (f, t0, dur = .5, vol = .14) => { note(f, t0, dur, { vol }); note(f * 2, t0, dur * .6, { vol: vol * .25, type: 'triangle' }); };
  // Applaudissements : des « mains » qui frappent chacune à son rythme (bruit blanc court, filtré).
  // force de 0 (32/40 tout juste) à 1 (40/40) : plus de mains, plus fort, plus longtemps.
  let bruit = null;
  function bruitBlanc() {
    if (!bruit) {
      bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = bruit.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return bruit;
  }
  // Un souffle de bruit blanc : filtre (type, fréquence de départ → d'arrivée), volume, durée, position gauche-droite (-1 à 1).
  function souffle(t0, dur, { type = 'bandpass', f, vers, q = 1, vol, pan = 0, attaque = .005 }) {
    const a = ctx, t = a.currentTime + .01 + t0, src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(), p = a.createStereoPanner ? a.createStereoPanner() : a.createGain();
    src.buffer = bruitBlanc(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t); if (vers) fl.frequency.exponentialRampToValueAtTime(vers, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    if (p.pan) p.pan.value = pan;
    src.connect(fl).connect(g).connect(p).connect(sortie); src.start(t, Math.random() * .5, dur + .05);
  }
  function applaudir(force = 0) {
    const a = ctx, k = Math.max(0, Math.min(1, force)), bruit = bruitBlanc();
    const mains = Math.round(6 + 26 * k), dur = 2.2 + 2.6 * k, vol = .2 + .3 * k, t0 = a.currentTime + .02;
    const salle = a.createGain(); // montée rapide, tenue, puis la salle se calme
    salle.gain.setValueAtTime(.0001, t0); salle.gain.exponentialRampToValueAtTime(1, t0 + .35);
    salle.gain.setValueAtTime(1, t0 + dur * .55); salle.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    salle.connect(sortie);
    for (let m = 0; m < mains; m++) {
      const rythme = 3.5 + Math.random() * 2.5, filtre = a.createBiquadFilter();
      filtre.type = 'bandpass'; filtre.frequency.value = 900 + Math.random() * 1800; filtre.Q.value = .8 + Math.random();
      filtre.connect(salle);
      for (let t = Math.random() * .3; t < dur; t += (1 + (Math.random() - .5) * .25) / rythme) {
        const src = a.createBufferSource(), g = a.createGain(), d = .02 + Math.random() * .03, v = vol * (.6 + Math.random() * .4);
        src.buffer = bruit;
        g.gain.setValueAtTime(v, t0 + t); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + d);
        src.connect(g).connect(filtre); src.start(t0 + t, Math.random() * .9, d + .01);
      }
    }
  }
  const GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  const SONS = {
    juste: () => { cloche(784, 0, .35); cloche(1175, .09, .6); },
    serie: () => [1047, 1319, 1568, 2093].forEach((f, i) => cloche(f, i * .07, .5, .1)),
    faux: () => note(196, 0, .3, { type: 'triangle', vol: .13, vers: 165 }), // discret, pas de « buzzer »
    tic: i => note(330 * 2 ** (i / 24), 0, .07, { type: 'triangle', vol: .09 }),
    bonus: i => cloche(1047 * 2 ** (GAMME[Math.min(i, GAMME.length - 1)] / 12), 0, .45, .12),
    reussi: () => { [523, 659, 784].forEach((f, i) => cloche(f, i * .1, .35)); [523, 659, 784, 1047].forEach(f => cloche(f, .32, 1.4, .08)); },
    applaudir,
    fusee: pan => souffle(0, .75, { f: 500, vers: 2600, q: 2.5, vol: .5, pan, attaque: .3 }),
    boum: pan => {
      souffle(0, 1.3, { type: 'lowpass', f: 900, vers: 90, vol: 1, pan });
      note(90, 0, .5, { vol: .5, vers: 40 });
      for (let k = 0; k < 18; k++) souffle(.25 + Math.random() * 1, .03, { type: 'highpass', f: 2500 + Math.random() * 3000, vol: .15 + Math.random() * .2, pan: pan + (Math.random() - .5) * .4 }); // crépitement
    },
    fin: () => { cloche(523, 0, .5, .1); cloche(659, .14, .7, .1); },
  };
  const jouer = (nom, ...a) => { if (audio()) SONS[nom](...a); };

  // ── Animations ────────────────────────────────────────
  const COUL = ['#2447a8', '#8fabff', '#ffffff', '#d8343f', '#f0bb5c'];
  let calque = null;
  function couche() {
    if (!calque?.isConnected) { calque = document.createElement('div'); calque.className = 'confettis'; calque.setAttribute('aria-hidden', 'true'); document.body.append(calque); }
    return calque;
  }
  function particule(x, y) {
    const p = document.createElement('i'), t = 6 + Math.random() * 6;
    p.style.cssText = `left:${x}px;top:${y}px;width:${t}px;height:${t * (Math.random() < .5 ? 1 : .45)}px;background:${COUL[Math.floor(Math.random() * COUL.length)]};border-radius:${Math.random() < .3 ? '50%' : '2px'}`;
    couche().append(p);
    return p;
  }
  const animer = (p, images, opts) => { p.animate(images, { fill: 'both', ...opts }).finished.then(() => p.remove(), () => p.remove()); };
  function eclat(el, n = 16) { // gerbe qui part de l'élément et retombe
    if (!on() || calme() || !el) return;
    const r = el.getBoundingClientRect();
    for (let k = 0; k < n; k++) {
      const p = particule(r.left + r.width * (.2 + Math.random() * .6), r.top + r.height / 2);
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.2, v = 260 + Math.random() * 280, D = .9 + Math.random() * .4, tour = (Math.random() - .5) * 900;
      const images = [];
      for (let s = 0; s <= 8; s++) {
        const t = s / 8 * D;
        images.push({ transform: `translate(${Math.cos(a) * v * t}px,${Math.sin(a) * v * t + 700 * t * t}px) rotate(${tour * t}deg)`, opacity: s < 6 ? 1 : 1 - (s - 5) / 3 });
      }
      animer(p, images, { duration: D * 1000, easing: 'linear' });
    }
  }
  function pluie(n = 70) { // confettis qui tombent sur tout l'écran
    if (!on() || calme()) return;
    for (let k = 0; k < n; k++) {
      const p = particule(Math.random() * innerWidth, -20), d = (Math.random() - .5) * 160, tour = (Math.random() - .5) * 1440;
      animer(p, [{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${d}px,${innerHeight * .55}px) rotate(${tour / 2}deg)`, offset: .5 }, { transform: `translate(${-d / 2}px,${innerHeight + 40}px) rotate(${tour}deg)` }],
        { duration: 2200 + Math.random() * 1600, delay: Math.random() * 1200, easing: 'ease-in' });
    }
  }
  // Feu d'artifice : n fusées qui montent du bas de l'écran et éclatent, chacune avec son sifflement et sa détonation.
  // En mouvement réduit, on n'entend que le son.
  const FEUX = ['#5b7cff', '#d8343f', '#f0bb5c', '#8fabff', '#ff7a85', '#ffd76e'];
  function feux(n = 5) {
    if (!on()) return;
    if (!calme()) { // la page s'assombrit presque jusqu'au noir le temps du spectacle, puis revient
      const nuit = document.createElement('div'), total = 500 + (n - 1) * 650 + 250 + 750 + 1700 + 1000;
      nuit.className = 'nuit'; couche().prepend(nuit); // sous les étincelles
      animer(nuit, [{ opacity: 0 }, { opacity: 1, offset: 700 / total }, { opacity: 1, offset: 1 - 1200 / total }, { opacity: 0 }], { duration: total, easing: 'ease-in-out' });
    }
    for (let k = 0; k < n; k++) setTimeout(() => {
      const x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.12 + Math.random() * .3), pan = (x / innerWidth - .5) * 1.4, coul = FEUX[Math.floor(Math.random() * FEUX.length)];
      jouer('fusee', pan);
      if (!calme()) {
        const f = particule(x, innerHeight + 10);
        f.style.cssText += `;width:4px;height:12px;border-radius:2px;background:${coul};box-shadow:0 0 8px ${coul}`;
        animer(f, [{ transform: 'translateY(0)', opacity: 1 }, { transform: `translateY(${y - innerHeight - 10}px)`, opacity: .9 }], { duration: 750, easing: 'cubic-bezier(.2,.6,.4,1)' });
      }
      setTimeout(() => {
        jouer('boum', pan);
        if (calme()) return;
        const nb = 40, v0 = 170 + Math.random() * 90;
        for (let i = 0; i < nb; i++) {
          const p = particule(x, y), a = i / nb * 2 * Math.PI + Math.random() * .15, v = v0 * (.75 + Math.random() * .35), D = 1.1 + Math.random() * .5, images = [];
          p.style.cssText += `;width:7px;height:7px;border-radius:50%;background:${Math.random() < .2 ? '#fff' : coul};box-shadow:0 0 8px 1px ${coul}`;
          for (let s = 0; s <= 8; s++) {
            const t = s / 8 * D, frein = 1 - Math.exp(-2.5 * t); // l'éclat ralentit vite puis retombe
            images.push({ transform: `translate(${Math.cos(a) * v * frein}px,${Math.sin(a) * v * frein + 60 * t * t}px)`, opacity: s < 5 ? 1 : 1 - (s - 4) / 4 });
          }
          animer(p, images, { duration: D * 1000, easing: 'linear' });
        }
      }, 750);
    }, 500 + k * 650 + Math.random() * 250); // la première part quand la nuit est tombée
  }
  // Médaille sur ruban tricolore, au centre de l'écran, qui s'envole puis disparaît (ne reste pas sur la page).
  function medaille(n) {
    if (!on()) return;
    const m = document.createElement('div');
    m.className = 'medaille';
    m.innerHTML = `<svg viewBox="0 0 120 170" width="120" height="170"><defs><clipPath id="ruban"><path d="M28 0h64l-14 80h-36z"/></clipPath>`
      + `<radialGradient id="or" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffe7a0"/><stop offset=".55" stop-color="#f0bb5c"/><stop offset="1" stop-color="#b8790a"/></radialGradient></defs>`
      + `<g clip-path="url(#ruban)"><rect x="28" width="22" height="80" fill="#2447a8"/><rect x="50" width="20" height="80" fill="#fff"/><rect x="70" width="22" height="80" fill="#d8343f"/></g>`
      + `<path d="M28 0h64l-14 80h-36z" fill="none" stroke="rgba(23,38,79,.25)"/><circle cx="60" cy="118" r="46" fill="url(#or)" stroke="#9a6406" stroke-width="2"/>`
      + `<circle cx="60" cy="118" r="38" fill="none" stroke="#fff3cf" stroke-opacity=".7" stroke-width="1.5" stroke-dasharray="2 3"/>`
      + `<text x="60" y="132" text-anchor="middle" font-size="${n < 100 ? 40 : 30}" font-weight="800" fill="#5a3a00">${n}</text></svg><span>bonnes réponses d’affilée</span>`;
    couche().append(m);
    const images = calme()
      ? [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }]
      : [{ opacity: 0, transform: 'translateY(-40px) scale(.4) rotate(-12deg)' }, { opacity: 1, transform: 'translateY(0) scale(1.1) rotate(4deg)', offset: .14 },
        { opacity: 1, transform: 'scale(.97) rotate(-2deg)', offset: .22 }, { opacity: 1, transform: 'scale(1) rotate(0)', offset: .3 },
        { opacity: 1, transform: 'translateY(0) scale(1)', offset: .78 }, { opacity: 0, transform: 'translateY(-120px) scale(.8)' }];
    animer(m, images, { duration: 2000, easing: 'ease-out' });
    if (!calme()) setTimeout(() => { if (m.isConnected) eclat(m, 28); }, 280);
  }
  // Petite étiquette qui monte depuis un bouton et s'efface (« Acquise », « Notée à revoir ») ; la page peut changer dessous.
  function envol(el, ...contenu) {
    if (!on() || calme() || !el) return;
    const r = el.getBoundingClientRect(), e = document.createElement('div');
    e.className = 'envol'; e.append(...contenu); couche().append(e);
    const w = e.offsetWidth, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    e.style.left = x + 'px'; e.style.top = (r.top - e.offsetHeight - 6) + 'px';
    // apparaît vite, reste lisible environ une seconde en montant doucement, puis s'efface
    animer(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)', offset: .1 }, { opacity: 1, transform: 'translateY(-16px)', offset: .7 }, { opacity: 0, transform: 'translateY(-48px)' }],
      { duration: 1800, easing: 'linear' });
  }
  const pop = el => { if (on() && !calme() && el) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' }); };
  const secouer = el => { if (on() && !calme() && el) el.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380, easing: 'ease-out' }); };

  // Compte de 1 à n : rapide puis de plus en plus lent, pause au seuil, puis lent pour les points au-delà.
  // pas(i, saut) affiche l'étape i ; renvoie une fonction qui saute directement à la fin.
  function compter(el, n, seuil, pas, fin) {
    let i = 0, t = null, fini = false;
    const terminer = () => { fini = true; t = setTimeout(fin, 350); };
    const finir = () => { if (fini) return; clearTimeout(t); i = n; pas(n, true); terminer(); };
    const suivant = () => {
      if (fini || !el.isConnected) return;
      pas(++i, false);
      if (i >= n) return terminer();
      t = setTimeout(suivant, i === seuil ? 1000 : i > seuil ? 300 : 22 + 80 * (i / Math.min(n, seuil)) ** 4);
    };
    if (calme() || !n) finir(); else t = setTimeout(suivant, 450);
    return finir;
  }

  return { regler: f => { reglage = f; }, on, jouer, eclat, pluie, feux, medaille, envol, pop, secouer, compter };
})();
