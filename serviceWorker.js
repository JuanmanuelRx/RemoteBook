const CACHE_NAME = "remotebook-v1.2";
const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./assets/css/styles.css",
  "./js/main.js",
  "./js/controllers/AppController.js",
  "./js/data/catalog.js",
  "./js/views/SplashView.js",
  "./js/views/HomeView.js",
  "./js/views/LibraryView.js",
  "./js/views/CollectionView.js",
  "./js/views/AddBookView.js",
  "./js/views/LoginView.js",
  "./js/views/ProfileView.js",
  "./js/views/SettingsView.js",
  "./assets/images/remotebook-logo.png",
  "./assets/images/remotebook-icono.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("remotebook-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.ok && new URL(event.request.url).origin === self.location.origin) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || new Response(
        "Recurso no disponible sin conexión",
        { status: 404, statusText: "Not Found" }
      )))
  );
});
