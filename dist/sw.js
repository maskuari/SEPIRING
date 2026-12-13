'use strict';
// build.mjs replaces this version with a content hash for each release.
const CACHE = 'sepiring-shell-3eb21d248ea019b6';
const FILES = [
  "./",
  "index.html",
  "styles.css",
  "features.css",
  "chat.css",
  "data.js",
  "motion.js",
  "features.js",
  "pwa.js",
  "app.js",
  "chat-demo.json",
  "chat-demo-data.js",
  "chat-demo-engine.js",
  "chat.js",
  "manifest.webmanifest",
  "assets/logo-light.svg",
  "assets/logo-dark.svg",
  "assets/salad.svg",
  "assets/mascot-happy.svg",
  "assets/mascot-sad.svg",
  "assets/menu-telur-final.webp",
  "assets/menu-pecel-final.webp",
  "assets/menu-ayam-final.webp",
  "assets/resep-telur.webp",
  "assets/resep-pecel.webp",
  "assets/resep-ayam.webp",
  "assets/open-sans-400.ttf",
  "assets/open-sans-600.ttf",
  "assets/open-sans-700.ttf",
  "assets/open-sans-800.ttf",
  "assets/OpenSans-OFL.txt",
  "assets/app-icon-192.png",
  "assets/app-icon-512.png",
  "assets/app-icon-maskable-512.png",
  "assets/apple-touch-icon.png"
];
const BASE = new URL('./', self.location.href);
const knownFiles = new Set(FILES.map(file => new URL(file, BASE).pathname));
const localDevelopment = ['localhost', '127.0.0.1', '[::1]'].includes(BASE.hostname);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(
    FILES.map(file => new Request(new URL(file, BASE), {cache: 'reload'}))
  )));
  // A new release waits for old tabs/windows to close; never reload an unsaved form.
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('sepiring-shell-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== BASE.origin || !knownFiles.has(url.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(url.pathname, {ignoreSearch: true});
    if (cached && !localDevelopment) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') {
        await cache.put(url.pathname, response.clone()).catch(() => {});
      }
      return response;
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
