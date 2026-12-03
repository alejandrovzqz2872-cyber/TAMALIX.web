
const CACHE_NAME = "tamalix-offline-v1";

const ARCHIVOS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ARCHIVOS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(nombres =>
      Promise.all(
        nombres
          .filter(nombre => nombre !== CACHE_NAME)
          .map(nombre => caches.delete(nombre))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(respuesta => {
      if (respuesta) return respuesta;

      return fetch(event.request).then(respuestaRed => {
        if (
          respuestaRed &&
          respuestaRed.status === 200 &&
          respuestaRed.type === "basic"
        ) {
          const copia = respuestaRed.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copia);
          });
        }

        return respuestaRed;
      }).catch(() => {
        return caches.match("./index.html");
      });
    })
  );
});
