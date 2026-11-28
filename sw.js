'use strict';

const CACHE = 'agathe-v1';
const FICHIERS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icone-192.png',
  './icone-512.png'
];

self.addEventListener('install', (evenement) => {
  evenement.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FICHIERS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((cle) => cle !== CACHE).map((cle) => caches.delete(cle))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evenement) => {
  if (evenement.request.method !== 'GET') return;
  evenement.respondWith(
    caches.match(evenement.request).then((reponse) =>
      reponse || fetch(evenement.request)
        .then((reponseReseau) => {
          const copie = reponseReseau.clone();
          caches.open(CACHE).then((cache) => cache.put(evenement.request, copie));
          return reponseReseau;
        })
        .catch(() => caches.match('./index.html'))
    )
  );
});
