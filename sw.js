/* Service worker : met toute l'appli en cache pour qu'elle marche hors ligne.
   Changer VERSION à chaque mise à jour du contenu. */
const VERSION = "rs1-v5.12.1";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "css/app.css", "js/app.js", "js/fil.js", "js/ponce.js", "js/film.js", "video/obligations.jpg",
  "data/index.json", "data/prive.enc", "data/fiches.json", "data/fin.json", "data/cdg.json", "data/msi.json",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png", "assets/fonts/geist-latin.woff2", "assets/fonts/geist-latin-ext.woff2", "assets/fonts/instrument-serif-400-latin.woff2", "assets/fonts/instrument-serif-400-latin-ext.woff2", "assets/fonts/bricolage-grotesque-700-latin.woff2", "assets/fonts/bricolage-grotesque-700-latin-ext.woff2"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: "reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== "rs1-video").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.url.includes(".mp4")) return; // vidéo : lue en direct, ou gardée par js/film.js dans « rs1-video »
  e.respondWith(
    caches.match(req, {ignoreSearch: true}).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => req.mode === "navigate" ? caches.match(new URL(req.url).pathname.includes("/classe/") ? "classe/index.html" : "index.html") : Response.error()))
  );
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type: "window"}).then(l => l.length ? l[0].focus() : self.clients.openWindow("./#chrono")));
});
