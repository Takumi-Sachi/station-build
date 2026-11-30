// Service worker : permet l'installation et l'ouverture de l'accueil hors connexion.
// Stratégie "réseau d'abord" : on prend toujours la version la plus récente du site quand
// on est en ligne, et la copie en cache seulement si le réseau est indisponible.
// Les appels à Supabase (autre domaine) ne passent jamais par ici.
const CACHE = "station-builds-v2";
const SHELL = ["./", "index.html", "style.css", "app.js", "characters.js", "images.js", "supabase-shim.js", "config.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match("index.html")))
  );
});
