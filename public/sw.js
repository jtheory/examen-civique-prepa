// Réseau d'abord (3 s au plus), sinon copie locale : à jour en ligne, utilisable hors connexion.
const CACHE = 'examen-civique-v48';
const FICHIERS = ['./', 'index.html', 'style.css', 'carte.js', 'carte-vue.js', 'frise.js', 'frise-vue.js', 'institutions.js', 'institutions-vue.js', 'fete.js', 'app.js', 'questions.js', 'scenarios.js', 'manifest.webmanifest', 'qr.svg', 'logo.svg', 'icon-maskable.png', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('examen-civique-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const reseau = fetch(e.request).then(async r => { if (r.ok) { const copie = r.clone(); (await caches.open(CACHE)).put(e.request, copie); } return r; });
  reseau.catch(() => { });
  e.waitUntil(reseau.then(() => { }, () => { }));
  e.respondWith((async () => {
    const delai = new Promise((_, non) => setTimeout(() => non(new Error('délai')), 3000));
    try { return await Promise.race([reseau, delai]); }
    catch { return (await caches.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await caches.match('index.html')) || reseau; }
  })());
});
