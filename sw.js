// Silbenwelt Service Worker: cache-first, offline-fähig.
// Bei neuem Deploy Cache-Version erhoehen (v1 -> v6 ...).
const CACHE = "silbenwelt-v37";
const ASSETS = [
  "./",
  "./index.html",
  "./silben.html",
  "./1x1.html",
  "./1plus1.html",
  "./subtraktion.html",
  "./shared.js",
  "./spiele.js",
  "./manifest.webmanifest",
  "./words.de.json",
  "./words.en.json",
  "./icons/favicon-32.png",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    // Assets einzeln cachen: ein fehlendes/noch nicht hochgeladenes Asset darf
    // nicht das ganze Install fehlschlagen lassen (sonst bleibt der alte
    // Service Worker ewig aktiv und die App hängt auf einer Stale-Cache-Seite).
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((a) => c.add(a).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    // ignoreSearch: ?v=N-Cachebuster der Seiten darf den SW-Cache nicht sprengen.
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      // neue Dateien dynamisch cachen (nur erfolgreiche Antworten, keine 404s)
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});
